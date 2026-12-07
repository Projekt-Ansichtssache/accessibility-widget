import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";

const root = fileURLToPath(new URL("..", import.meta.url));

async function bundleModule(entryPoint) {
  const bundled = await build({
    entryPoints: [path.join(root, ...entryPoint.split("/"))],
    bundle: true,
    format: "esm",
    platform: "neutral",
    write: false,
    logLevel: "silent",
  });
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].contents).toString("base64")}`;
  return import(moduleUrl);
}

const [{ buildPanelMarkup, syncProfileButtons, syncViewMode }, { DEFAULTS }] =
  await Promise.all([
    bundleModule("src/ui/panel.ts"),
    bundleModule("src/core/config.ts"),
  ]);

test("profile tab is removed while profile settings remain in reading aids", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");
  assert.ok(
    markup.indexOf('id="tab-reading"') <
      markup.indexOf('data-profile-settings="kognitiv"'),
  );
  assert.doesNotMatch(markup, /id="btn-profiles"|id="tab-profiles"/);
  assert.match(markup, /id="simple-profile-options"/);
  assert.match(markup, /data-profile="kognitiv"/);
});

test("profile buttons expose their initial pressed state", () => {
  const markup = buildPanelMarkup(
    { ...DEFAULTS, profile: "kognitiv" },
    (key) => key,
    "en-US",
  );

  assert.match(markup, /data-profile="kognitiv" aria-pressed="true"/);
  assert.match(
    markup,
    /data-profile="kognitiv" aria-pressed="true" data-i18n-label="cognitive" aria-label="cognitive"/,
  );
  assert.match(markup, /data-profile="vision" aria-pressed="false"/);
});

test("profile synchronization updates visual and accessible states", () => {
  const buttons = ["vision", "kognitiv"].map((profile) => {
    const button = {
      dataset: { profile },
      pressed: null,
      active: false,
      setAttribute(name, value) {
        if (name === "aria-pressed") button.pressed = value;
      },
    };
    button.classList = {
      toggle(name, value) {
        if (name === "active") button.active = value;
      },
    };
    return button;
  });

  syncProfileButtons({ querySelectorAll: () => buttons }, "kognitiv");

  assert.equal(buttons[0].active, false);
  assert.equal(buttons[0].pressed, "false");
  assert.equal(buttons[1].active, true);
  assert.equal(buttons[1].pressed, "true");
});

test("simple view markup contains the requested core controls", () => {
  const markup = buildPanelMarkup(
    { ...DEFAULTS, simpleView: true, profile: "kognitiv" },
    (key) => key,
    "en-US",
  );

  assert.match(markup, /id="a11y-panel"[^>]*data-simple-view="true"/);
  assert.match(markup, /data-view-mode="simple" aria-pressed="true"/);
  assert.match(markup, /data-view-mode="all" aria-pressed="false"/);
  assert.match(markup, /id="simple-profile-options"/);
  assert.match(markup, /id="simple-text-size"[^>]*data-setting="textSize"/);
  assert.match(markup, /id="simple-line-height"[^>]*data-setting="lineHeight"/);
  assert.match(markup, /data-toggle="reduceDistractions"/);
  assert.match(markup, /data-toggle="largeTargets"/);
  assert.match(markup, /data-toggle="keyboardNavigation"/);
  assert.match(markup, /aria-describedby="keyboardNavigation-description"/);
  assert.match(markup, /data-speech="play"/);
  assert.equal((markup.match(/id="speech-status"/g) ?? []).length, 1);
});

test("view mode synchronization updates the panel and selected option", () => {
  const panel = { dataset: {} };
  const buttons = ["simple", "all"].map((viewMode) => {
    const button = {
      dataset: { viewMode },
      pressed: null,
      active: false,
      setAttribute(name, value) {
        if (name === "aria-pressed") button.pressed = value;
      },
    };
    button.classList = {
      toggle(name, value) {
        if (name === "active") button.active = value;
      },
    };
    return button;
  });

  syncViewMode(
    {
      querySelector: () => panel,
      querySelectorAll: () => buttons,
    },
    true,
  );

  assert.equal(panel.dataset.simpleView, "true");
  assert.equal(buttons[0].active, true);
  assert.equal(buttons[0].pressed, "true");
  assert.equal(buttons[1].active, false);
  assert.equal(buttons[1].pressed, "false");
});

test("search and profile notices use polite status regions", () => {
  const markup = buildPanelMarkup(DEFAULTS, (key) => key, "en-US");

  assert.match(
    markup,
    /id="settings-search-empty"[^>]*role="status"[^>]*aria-live="polite"/,
  );
  assert.match(
    markup,
    /id="profile-status"[^>]*role="status"[^>]*aria-live="polite"/,
  );
});
