# WordPress integration

This integration packages the existing widget core as an installable WordPress plugin. It does not carry a second copy of widget source code.

## Font delivery

The plugin exclusively uses **Self-hosting – Option 3** from the [self-hosting guide](https://projekt-ansichtssache.vercel.app/getting-started/self-hosting/): `dist/self-hosted/accessibility-widget.min.js`, the sibling `fonts/*.woff2` files, and `THIRD-PARTY-NOTICES.txt`. The build emits font URLs relative to the script URL with `new URL(asset, scriptUrl)`. WordPress serves that URL using `plugins_url()`, so installations in subdirectories and custom plugin URLs continue to resolve locally. The standard bundle is never a fallback.

The included fonts carry their OFL terms in the generated third-party notices. The package also carries the repository's MIT and code license notices.

## Build and install

Requirements are the repository's Node.js and npm versions. From the repository root:

```sh
npm ci
npm run build:wordpress
```

The command runs the existing `build.mjs` unchanged, stages only the plugin files and generated Option 3 assets, and writes `dist/wordpress/accessibility-widget-projekt-ansichtssache-wordpress.zip`. ZIP entries have a top-level `accessibility-widget-projekt-ansichtssache/` folder and deterministic ordering/timestamps. This unique WordPress.org slug avoids the already registered `accessibility-widget` slug. Upload the ZIP through **Plugins → Add New → Upload Plugin**.

Settings are under **Settings → Accessibility Widget**. The Settings API stores the global enable switch and automatic loading switch. With automatic loading off, `[accessibility_widget]` enqueues the script only on pages that contain the shortcode. The widget core exposes no boot-time position or language parameters; visitors choose language and other preferences inside the widget, stored per site in local storage.

## Keeping it current

The WordPress build consumes `dist/self-hosted/` after running the canonical widget build. When widget source, fonts, or the build output layout changes, update the package validation test and this integration only if the generated Option 3 contract changes. Do not copy or edit generated bundles by hand. Keep each font's OFL license and `THIRD-PARTY-NOTICES.txt` in the archive.

## CI and release

The normal build workflow builds and validates the plugin archive. The existing published-release workflow attaches `dist/wordpress/accessibility-widget-projekt-ansichtssache-wordpress.zip` to the GitHub Release. No WordPress.org deployment is enabled. After plugin directory approval, a separate deployment step may use WordPress.org SVN credentials stored only as GitHub Actions secrets (typically `WORDPRESS_SVN_USERNAME` and `WORDPRESS_SVN_PASSWORD`); no credentials belong in source control.

## Checks and manual review

`npm run build:wordpress` includes the generated bundle, nine local WOFF2 assets, and font notices. `tests/wordpress-build.test.mjs` checks ZIP contents and scans the served runtime bundle for external font and script CDN URLs. A WordPress installation is not bundled with this repository, so activation, settings persistence, shortcode rendering, subdirectory URLs, and theme/cache compatibility still need a manual smoke test in supported WordPress environments before directory submission. The readme’s “Tested up to” value must match the WordPress version actually used for Plugin Check.

WordPress.org expects the `Tested up to` header in `major.minor` format; for example, a Plugin Check performed on WordPress 7.1.5 is recorded as `7.1`.
