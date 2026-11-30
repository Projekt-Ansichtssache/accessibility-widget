# Browser extension releases

## Local development

- `npm run build` builds the readable and minified widget bundles, copies the readable `dist/accessibility-widget.js` to `extension/vendor/accessibility-widget.js`, and creates `dist/accessibility-widget-chrome.zip` plus `dist/accessibility-widget-firefox.zip`.
- `npm run dev` performs an initial build and watches widget sources. Successful readable bundle rebuilds refresh the source vendor file and both extension ZIPs.
- `dist/` and `extension/vendor/accessibility-widget.js` are generated and ignored by Git. The vendor directory and all other extension source files remain available for version control.

## Release process

Publish a GitHub Release with a `vMAJOR.MINOR.PATCH` tag, such as `v2.1.0`. A shared build job typechecks, tests, and runs `npm run build` once with the numeric extension version from the tag. It uploads those four outputs as a workflow artifact. Independent jobs then publish npm, submit Chrome and Firefox updates, and attach the four files to GitHub Releases. A publishing failure in any one of these jobs does not cancel the others; a failure in the shared build still prevents publishing. The ZIPs used for the stores and GitHub Release come from the same build. The extension manifest version in release packages must be newer than the version checked into `extension/manifest.json`.

GitHub Release CLI calls specify the repository explicitly because their jobs download artifacts without checking out the repository. The Firefox job submits the listed update to AMO and waits for upload/automated validation, but does not wait for Mozilla's manual review or approval. AMO review continues asynchronously after the workflow job finishes.

Prerelease tags retain the existing npm `next` release behavior and produce GitHub Release artifacts. Their extension ZIPs use the numeric `MAJOR.MINOR.PATCH` portion of the tag, while store uploads are skipped. Stable extension versions must be newer than the checked-in manifest version and every prior stable GitHub Release tag. A store API rejection fails the workflow.

The Chrome package is built from the full extension tree and removes the Firefox-only `background.scripts` fallback from its Manifest V3 manifest. The Firefox package keeps the Firefox configuration. Both packages contain the generated vendor bundle and required locales, icons, popup, options, content, and background files; documentation and development files are excluded.

## GitHub Actions secrets

Add these repository secrets before publishing a stable release:

| Secret | Meaning |
| --- | --- |
| `CWS_EXTENSION_ID` | ID of the already published Chrome Web Store item |
| `CWS_PUBLISHER_ID` | Publisher account ID used by the Chrome Web Store API v2 |
| `CWS_CLIENT_ID` | Google OAuth client ID authorized for the Chrome Web Store API |
| `CWS_CLIENT_SECRET` | Google OAuth client secret |
| `CWS_REFRESH_TOKEN` | OAuth refresh token for the Chrome Web Store publisher account |
| `AMO_API_KEY` | Mozilla Add-ons API JWT issuer/key, exposed to `web-ext` as `WEB_EXT_API_KEY` |
| `AMO_API_SECRET` | Mozilla Add-ons API JWT secret, exposed to `web-ext` as `WEB_EXT_API_SECRET` |

These credentials must belong to the accounts that own the existing store listings. No credentials are stored in the repository. npm publishing continues to use the current trusted-publishing configuration and release workflow commands.
