const http = require("node:http");
const { watch } = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");
const { context } = require("esbuild");

const PORT = Number(process.env.PORT) || 4173;
const WIDGET_BUILDS = [
  { urlPath: "/dist/accessibility-widget.js", minify: false },
  { urlPath: "/dist/accessibility-widget.min.js", minify: true },
];
const WIDGET = WIDGET_BUILDS[0];
const WIDGET_URLS = new Set(WIDGET_BUILDS.map((build) => build.urlPath));

// The test server builds the current sources into memory and keeps them up to
// date while it runs. It therefore neither needs an existing `dist/` build nor
// a parallel `npm run dev`, and it cannot serve a stale bundle.
const bundles = new Map();
let buildContexts = [];
let localeWatcher = null;
let stopping = false;

async function watchBundles(root) {
  const [{ createBuildOptions }, { generateLocaleRegistry }] =
    await Promise.all([
      import("./build-options.mjs"),
      import("./scripts/generate-i18n.mjs"),
    ]);

  const contexts = await Promise.all(
    WIDGET_BUILDS.map(async (variant) => {
      let initialBuildFinished;
      const firstBuild = new Promise((resolve) => {
        initialBuildFinished = resolve;
      });

      const options = createBuildOptions(root, { minify: variant.minify });
      const ctx = await context({
        ...options,
        write: false,
        logLevel: "silent",
        plugins: [
          ...(options.plugins ?? []),
          {
            name: "test-server-bundle",
            setup(build) {
              build.onEnd((result) => {
                initialBuildFinished();
                if (result.errors.length > 0) {
                  console.error(
                    `[test-server] Build failed for ${variant.urlPath}: ` +
                      result.errors.map((error) => error.text).join("; "),
                  );
                  return;
                }
                const output = result.outputFiles?.[0];
                if (!output) return;
                bundles.set(variant.urlPath, Buffer.from(output.contents));
                console.log(`[test-server] Rebuilt ${variant.urlPath}`);
              });
            },
          },
        ],
      });

      await ctx.watch();
      await firstBuild;
      if (!bundles.has(variant.urlPath)) {
        throw new Error(`Initial build of ${variant.urlPath} failed.`);
      }
      return ctx;
    }),
  );

  // New locale JSON files are not part of the esbuild graph until the
  // generated registry changes, so watch the directory explicitly.
  localeWatcher = watch(
    path.join(root, "src", "i18n"),
    { persistent: false },
    (_event, filename) => {
      if (!filename || !filename.endsWith(".json")) return;
      try {
        generateLocaleRegistry(root);
      } catch (error) {
        console.error(
          "[test-server] Could not reload locale files:",
          error.message,
        );
      }
    },
  );

  return contexts;
}

const PROXY_CONTROLS = `
(function () {
  const enabledKey = "accessibility-widget-proxy-enabled";
  const enabled = sessionStorage.getItem(enabledKey) !== "false";

  function clearWidget() {
    document.getElementById("a11y-widget-root")?.remove();
    document.getElementById("a11y-global-styles")?.remove();
    document.getElementById("a11y-reading-fonts")?.remove();
    document.body.className = Array.from(document.body.classList)
      .filter((name) => !name.startsWith("a11y-"))
      .join(" ");
    document.documentElement.classList.remove("a11y-large-cursor");
  }

  function createControls() {
    const host = document.createElement("div");
    host.id = "a11y-proxy-controls";
    host.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647;";
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "closed" });
    shadow.innerHTML = [
      "<style>",
      ":host { all: initial; }",
      "* { box-sizing: border-box; }",
      ".wrapper { position: relative; font: 14px/1.4 system-ui, sans-serif; color: #172033; }",
      "button { font: inherit; cursor: pointer; }",
      ".trigger { width: 42px; height: 42px; border: 0; border-radius: 50%; background: #172033; color: white; font-size: 20px; box-shadow: 0 3px 14px #0004; }",
      ".panel { position: absolute; right: 0; bottom: 52px; width: min(300px, calc(100vw - 32px)); padding: 16px; background: white; border: 1px solid #d5dbe5; border-radius: 12px; box-shadow: 0 8px 30px #0003; }",
      ".panel[hidden] { display: none; }",
      "h2 { margin: 0 0 12px; font-size: 16px; }",
      "label { display: block; margin-bottom: 5px; font-weight: 600; }",
      "input { width: 100%; padding: 8px; border: 1px solid #8a94a6; border-radius: 5px; font: inherit; }",
      ".actions { display: grid; gap: 8px; margin-top: 12px; }",
      ".primary, .secondary { width: 100%; padding: 8px 10px; border-radius: 5px; }",
      ".primary { border: 0; background: #165dff; color: white; }",
      ".secondary { border: 1px solid #8a94a6; background: white; color: #172033; }",
      ".toggle { display: flex; align-items: center; gap: 8px; margin-top: 14px; }",
      ".toggle input { width: auto; }",
      "</style>",
      '<div class="wrapper">',
      '<button class="trigger" type="button" aria-label="Open test server menu" aria-expanded="false">⋯</button>',
      '<section class="panel" hidden aria-label="Test server menu">',
      "<h2>Test server</h2>",
      '<form action="/proxy" method="get">',
      '<label for="proxy-address">New address</label>',
      '<input id="proxy-address" name="url" type="url" placeholder="https://example.com" required>',
      '<div class="actions"><button class="primary" type="submit">Open website</button></div>',
      "</form>",
      '<label class="toggle"><input id="proxy-widget" type="checkbox"> Show accessibility widget</label>',
      '<div class="actions"><a class="secondary" href="/reset">Reset target page</a></div>',
      "</section>",
      "</div>",
    ].join("");

    const trigger = shadow.querySelector(".trigger");
    const panel = shadow.querySelector(".panel");
    const checkbox = shadow.querySelector("#proxy-widget");
    trigger.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      trigger.setAttribute("aria-expanded", String(!panel.hidden));
    });
    checkbox.checked = enabled;
    checkbox.addEventListener("change", () => {
      sessionStorage.setItem(enabledKey, String(checkbox.checked));
      if (checkbox.checked) {
        location.reload();
      } else {
        clearWidget();
      }
    });
    if (!enabled) clearWidget();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createControls);
  } else {
    createControls();
  }
})();
`;

const TEST_PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Test the Accessibility Widget</title>
    <style>
      body { font: 16px system-ui, sans-serif; margin: 0; background: #f5f7fb; color: #172033; }
      main { box-sizing: border-box; max-width: 720px; margin: 8rem auto; padding: 2rem; background: white; border-radius: 1rem; box-shadow: 0 0.5rem 2rem #1720331a; }
      h1 { margin-top: 0; }
      label { display: block; font-weight: 700; margin-bottom: .5rem; }
      .row { display: flex; gap: .75rem; }
      input { min-width: 0; flex: 1; padding: .75rem; border: 1px solid #8a94a6; border-radius: .4rem; font: inherit; }
      button { padding: .75rem 1rem; border: 0; border-radius: .4rem; background: #165dff; color: white; font: inherit; font-weight: 700; cursor: pointer; }
      p { line-height: 1.6; }
      code { background: #eef1f7; padding: .1rem .3rem; border-radius: .25rem; }
      .hint { color: #4c5870; font-size: .95rem; }
    </style>
  </head>
  <body>
    <main>
      <h1>Test the Accessibility Widget</h1>
      <p>Enter the address of the website where you want to test the widget.</p>
      <form action="/proxy" method="get">
        <label for="url">Website address</label>
        <div class="row">
          <input id="url" name="url" type="text" inputmode="url" placeholder="example.com" required>
          <button type="submit">Open</button>
        </div>
      </form>
      <p class="hint">The page is loaded locally and the widget is injected automatically. Only use websites you are allowed to test.</p>
    </main>
  </body>
</html>`;

function send(response, status, contentType, body) {
  response.writeHead(status, {
    "content-type": `${contentType}; charset=utf-8`,
    "cache-control": "no-store",
  });
  response.end(body);
}

function parseTarget(value) {
  const input = value.trim();
  const withProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(input)
    ? input
    : `https://${input}`;
  const target = new URL(withProtocol);

  if (!["http:", "https:"].includes(target.protocol) || !target.hostname) {
    throw new Error("Only HTTP and HTTPS addresses are supported.");
  }

  return target;
}

function escapeAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function injectWidget(html, baseHref, proxyOrigin) {
  const withoutCsp = html.replace(
    /<meta\b[^>]*http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi,
    "",
  );
  const withoutBase = withoutCsp.replace(/<base\b[^>]*>/gi, "");
  const base = `<base href="${escapeAttribute(baseHref)}">`;
  const script = [
    `<script src="${escapeAttribute(proxyOrigin)}${WIDGET.urlPath}" defer></script>`,
    `<script src="${escapeAttribute(proxyOrigin)}/proxy-controls.js" defer></script>`,
  ].join("");
  const headStart = withoutBase.search(/<head\b[^>]*>/i);

  if (headStart === -1) {
    return `${base}${script}${withoutBase}`;
  }

  const headEnd = headStart + withoutBase.slice(headStart).search(/>/) + 1;
  const withBase = `${withoutBase.slice(0, headEnd)}${base}${withoutBase.slice(headEnd)}`;
  const headClose = withBase.search(/<\/head\s*>/i);

  return headClose === -1
    ? `${withBase}${script}`
    : `${withBase.slice(0, headClose)}${script}${withBase.slice(headClose)}`;
}

async function proxyPage(
  request,
  response,
  target,
  proxyOrigin,
  setTargetCookie,
) {
  try {
    const upstream = await fetch(target);
    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";
    const body = Buffer.from(await upstream.arrayBuffer());

    if (contentType.includes("text/html")) {
      const finalTarget = new URL(upstream.url);
      const html = injectWidget(
        body.toString("utf8"),
        `${proxyOrigin}/`,
        proxyOrigin,
      );
      const headers = setTargetCookie
        ? {
            "set-cookie": `proxy-target=${encodeURIComponent(finalTarget.origin)}; Path=/; SameSite=Lax`,
          }
        : {};
      response.writeHead(upstream.status, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        ...headers,
      });
      response.end(html);
      return;
    }

    response.writeHead(upstream.status, {
      "content-type": contentType,
      "cache-control": "no-store",
    });
    response.end(body);
  } catch (error) {
    send(
      response,
      502,
      "text/html",
      `<h1>Could not load website</h1><p>${error.message}</p>`,
    );
  }
}

function getCookie(request, name) {
  const cookies = request.headers.cookie
    ? request.headers.cookie.split(";")
    : [];
  const cookie = cookies.find((entry) => entry.trim().startsWith(`${name}=`));
  return cookie
    ? decodeURIComponent(cookie.trim().slice(name.length + 1))
    : null;
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  const proxyOrigin = `http://${request.headers.host}`;
  const savedTarget = getCookie(request, "proxy-target");

  if (request.method === "GET" && requestUrl.pathname === "/" && !savedTarget) {
    send(response, 200, "text/html", TEST_PAGE);
    return;
  }

  if (request.method === "GET" && WIDGET_URLS.has(requestUrl.pathname)) {
    const widget = bundles.get(requestUrl.pathname);
    if (!widget) {
      send(response, 503, "text/plain", "Widget bundle not available yet");
      return;
    }
    response.writeHead(200, {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "no-store",
    });
    response.end(widget);
    return;
  }

  if (
    request.method === "GET" &&
    requestUrl.pathname === "/proxy-controls.js"
  ) {
    response.writeHead(200, {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "no-store",
    });
    response.end(PROXY_CONTROLS);
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/reset") {
    response.writeHead(303, {
      location: "/",
      "set-cookie": "proxy-target=; Max-Age=0; Path=/; SameSite=Lax",
    });
    response.end();
    return;
  }

  if (request.method === "GET" && requestUrl.pathname === "/proxy") {
    let target;
    try {
      target = parseTarget(requestUrl.searchParams.get("url") || "");
    } catch (error) {
      send(
        response,
        400,
        "text/html",
        `<h1>Invalid address</h1><p>${error.message}</p>`,
      );
      return;
    }
    await proxyPage(request, response, target, proxyOrigin, true);
    return;
  }

  if (
    request.method === "GET" &&
    savedTarget &&
    !WIDGET_URLS.has(requestUrl.pathname)
  ) {
    try {
      const target = new URL(
        requestUrl.pathname + requestUrl.search,
        savedTarget,
      );
      await proxyPage(request, response, target, proxyOrigin, false);
    } catch (error) {
      send(
        response,
        502,
        "text/html",
        `<h1>Could not load website</h1><p>${error.message}</p>`,
      );
    }
    return;
  }

  send(response, 404, "text/plain", "Not found");
});

async function shutdown() {
  if (stopping) return;
  stopping = true;
  localeWatcher?.close();
  if (server.listening) server.close();
  await Promise.all(buildContexts.map((ctx) => ctx.dispose()));
  process.exit(0);
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

watchBundles(__dirname)
  .then((contexts) => {
    buildContexts = contexts;
    server.listen(PORT, () => {
      console.log(`Test server running at http://localhost:${PORT}`);
      console.log(
        `Widget injected: ${WIDGET.urlPath} (rebuilt automatically when files in src/ change)`,
      );
    });
  })
  .catch((error) => {
    console.error("Test server could not be started:", error);
    process.exit(1);
  });
