# Changelog

All notable changes to this project are documented here.

<!-- ai-changelog:v1.1.1:start -->
## [1.1.1] - 2026-12-02

### Technical
*   Migrated AI changelog generation to use the Gemini API. [1bc60cf](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/1bc60cf85d3e725093a6a8f044b62b3c2469a8fa)
*   Configured the Gemini API for the changelog workflow. [667c87a](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/667c87a520aab0d1db136bbaddc101b4fc0fcb89)
*   Passed the Gemini API key to the changelog workflow. [8f091c5](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/8f091c507f6f40c7d26b8d24dc49bc8bdf28e86d)
*   Updated the changelog generation script to parse commit metadata correctly with Gemini. [89e1104](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/89e1104e0d4be82cf796ca1999b574228aed873a)
<!-- ai-changelog:v1.1.1:end -->

<!-- ai-changelog:v1.2.0:start -->
## [1.2.0] - 2026-12-03

## Added
- * Added self-hosted and embedded font variants for the widget bundle. ([c4d4114](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/c4d411482786873a1dd7f2d89cc090dbbf979264))
- * Added a settings search functionality and an ADHS focus mode. ([37739fa](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/37739faaea3bb0fa8c9ca7bd38dca4d802905ba2))
- * Added GitHub Actions workflows for building and deploying the widget. ([0d20ddd](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/0d20ddde5ff2cb230dfb33a6cdec704b279514fc))
- * Added automated code quality tooling. ([54cdb26](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/54cdb2669523d4f21125e0b5aee7884752df125e))
- * Added contribution and security policies to the repository. ([9363f6b](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/9363f6bacdde1f83a32cb8c4ae5e70d3f8110e43))
- * Added project instructions for AI assistants. ([0dc6c13](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/0dc6c1349a38aeda7728ef26120da1cd0eec0840))
- * Added translations and native language labels. ([94c02d4](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/94c02d479091fdef1a4acd176c1c58e63e45c64b))
- * Added a `.prettierignore` file to exclude specific files from Prettier formatting. ([fc8e378](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/fc8e378f29ffda198785aa26ceb3e64a95346ccd))
- * Added separate code and content licenses. ([9d16afa](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/9d16afab96c9857f180dad94a497dfa5dc349292))
 
 ## Improved
- * Improved magnifier styles and page filters. ([ed1ab97](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/ed1ab97a19995e04b49658548299f88b5180063a))
- * Refined high-contrast and reading backgrounds. ([e512cff](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e512cff52971344b9eaaa6dc5c8fe8632d9fae03))
- * Localized language names to display in the user's locale. ([80bb56c](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/80bb56c901c33c3549f113d202bff9c2959b499d))
- * Defaulted language detection to automatic. ([d5d6dab](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/d5d6dabfa21184a339d867fd370fc7e18cc8d6a0))
- * Updated the project documentation link in the README. ([fb27107](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/fb27107509ba34d6701ac6ec9dcb1a9ad2de06b6))
- * Updated the commit message format in the build-deploy workflow. ([2cff371](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/2cff3718b6ee44e91b1bdb98c8f4a74552ff6a0a))
- * Updated the quality-bot.yml configuration. ([6234585](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/6234585e96093dd40b87ac8e456f4404bd36234c))
- * Renamed the workflow to "Build & Sync Widget to Source Repo". ([e5d3e7c](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e5d3e7cfe947c92d8e47f8ba8684c9ffcd10b5e7))
- * Clarified bundle variants and npm contents. ([78f9b94](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/78f9b9476378452beda3fb72254244fcc3b56088))
- * Made small optimizations. ([cdf0cdd](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/cdf0cddb343bcba9bf1d35aa0340350d05bb29f1))
- * Loaded the preview widget from the build repository. ([7dfbbbc](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/7dfbbbc63a4404d7e68f85e43c2335aa74321d32))
 
 ## Fixed
- * Fixed the light mode settings searchbar when dark mode is activated. ([10c3d65](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/10c3d65d9ba9256af5c8bfe93e0d5edb60dce1cf))
- * Fixed link formatting in SECURITY.md. ([86c8370](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/86c8370ec06370dbbc0c93230e1ec0aadca3b471))
 
 ## Removed
- * Removed the Crowdin GitHub Actions workflow. ([7356109](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/735610983073b20c62e34579edb10638a2f32bc6))
- * Reverted a pull request related to Crowdin translations. ([471294f](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/471294f2e2b127713f32771540a687863cc55671))
 
 ## Technical
- * Applied automated quality fixes using ESLint and Prettier. ([22dcf55](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/22dcf5594dcebcff69ffd9ff65aad323beaa291f), [d422ec9](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/d422ec95f11b6b43b6658c555bc18e9f38536771), [640ec77](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/640ec77fd372b1226bc7e35865e5af01add63112))
- * Used a project bot for changelog updates. ([46329ce](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/46329ce1bf9df29021df1130a641af58df6068ca))
<!-- ai-changelog:v1.2.0:end -->

<!-- ai-changelog:v1.3.0:start -->
## [1.3.0] - 2026-12-04

## Added
- Added a self-hosted WordPress plugin package. [877c97a](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/877c97a4449432246df66cc8e6498f5ad4d0a2e0)
- Added `robots.txt` and `sitemap.xml` endpoints to the documentation site. [15ce4ba](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/15ce4baab59161e9e98263235e67000eb3f40ae0)
- Added Google site verification. [5bb4d70](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/5bb4d7048a9290622b394dceacbeb8efa1ce44d4)
- Added weekly Dependabot updates for npm and GitHub Actions. [f90063a](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/f90063a0a8d7579ca73e6826edf5b90b009cc2bc)
- Added a changelog page to the documentation. [00f88ef](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/00f88ef4f500f1ca3d372dea0902a042ab893696)

## Improved
- Updated the WordPress metadata to align with Plugin Check requirements. [3e2295b](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/3e2295bf4f78269bcdeef7cf11cfec72a06bab58)
- Updated the version format to match WordPress.org standards. [15eb931](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/15eb931036a0f40e7a9811c8126d588f7ffee065)
- Updated the build and deployment workflows to include the WordPress plugin package and related assets. [00cd586](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/00cd5864a30e17a23faa8d17c5ab1eebcbd656f9), [02f024d](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/02f024dd5462d15cd606c076a560e940f8db0759)
- Updated the release notes generation to include installation documentation. [6df261c](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/6df261cf87b43514923f8fca83cdb739ed18edab)
- Updated the preview widget in documentation to use the embedded fonts bundle. [b0f66ba](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/b0f66ba2374e8076c21c007cf3a10e96e4a32416)

## Removed
- Removed Crowdin translation references from the project. [a1ea488](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/a1ea488786873ea40e0abbaea397da7262461efa)
<!-- ai-changelog:v1.3.0:end -->

<!-- ai-changelog:v1.4.0:start -->
## [1.4.0] - 2026-12-09

## Added
- * Added a "Simple view" option to the settings panel, which displays core controls for profiles, text size, line height, contrast, animation stopping, and reading aloud. [f7561ea](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/f7561eadd4e65c744ae2429b67a69e4f37b62c2b)
- * Added keyboard navigation support for custom controls on web pages, providing a tab stop and activation via Enter and Spacebar for links and buttons that do not natively support keyboard interaction. [27df4d4](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/27df4d4de036020ac7064d3cf6f3170513f16b64)
- * Added larger control sizes and spacing for motor skills accessibility. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Added options to configure widget position, close behavior, cursor size, focus ring strength, target spacing, double-click protection, and dwell click settings. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Added a WordPress plugin package with a disambiguated slug to avoid conflicts. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
-
-## Improved
- * Updated the WordPress plugin package name to `accessibility-widget-projekt-ansichtssache-wordpress.zip` for clarity. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
- * Enhanced the "Reduce distractions" setting to pause autoplaying videos and reduce page animations. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Improved the page outline feature to mark the current section and update the marker as the visitor scrolls. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Updated text-to-speech functionality to read the current paragraph when no text is selected. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Updated the "Motor skills" profile to include larger controls, target spacing, reduced distractions, and a setting to disable closing the widget when clicking outside. [27df4d4](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/27df4d4de036020ac7064d3cf6f3170513f16b64)
- * Updated the "Epilepsy" profile to suppress page animations and pause autoplaying videos. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Updated the "Cognitive" profile to apply a reading font and adjust line height and letter spacing. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Updated the "Vision" profile to include a ruler for reading assistance. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Updated the styling for various controls, including buttons, tabs, and stepper buttons, to ensure a minimum height of 44px for better accessibility. [38825d3](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/38825d367548ba074d5eb08b13dae3ae7e6502fb)
- * Updated the WordPress plugin build process to output the correct zip file name. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
-
-## Fixed
- * Fixed an issue where the WordPress plugin zip file name was not correctly disambiguated. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
-
-## Removed
- * No user-facing changes were removed. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
-
-## Technical
- * Updated the changelog for v1.3.0. [412f4c7](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/412f4c77bee6c8c95426c1d120c522258503f279)
<!-- ai-changelog:v1.4.0:end -->

<!-- ai-changelog:v1.5.0:start -->
## [1.5.0] - 2026-12-17

## Added
- Added dwell click and click guard features for improved accessibility. [524a9e6](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/524a9e61e5618d06015ac439b069e2864ae2245b)
- Added motor targets feature and enhanced click guard for double-click protection. [0871c49](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/0871c490880cb71442a04ac3995238b1a472cd40)
- Added options to configure widget positioning, close behavior, cursor size, focus ring strength, target spacing, double-click protection, and dwell click settings. [fad2f73](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/fad2f73c2e78601ac137df64f37350a18f6a0ae9)
- Added a WordPress plugin package with a disambiguated slug. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)

## Improved
- Improved widget positioning and drag functionality; enhanced text adjustments and magnifier behavior. [fad2f73](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/fad2f73c2e78601ac137df64f37350a18f6a0ae9)
- Enhanced contrast adjustments and state reset functionality. [97c503d](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/97c503d8a0ee6a759af2a3f5d72c15e61ccf77d0)
- Adapted contrast colors to page backgrounds. [89fbe3d](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/89fbe3da070a9294d8a22cebfe754784e75f5718)
- Improved dark and light contrast surfaces. [cd972f1](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/cd972f160b36bbd506fe0132fa74448549e38637)
- Improved code readability in tests by formatting multiline expressions. [14c5a5f](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/14c5a5fef2f598105e228b1255138de02e708859)
- Updated the WordPress plugin package name to `accessibility-widget-projekt-ansichtssache-wordpress.zip` for clarity. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
- Updated the WordPress plugin build process to output the correct zip file name. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)
- Improved widget positioning across the viewport. [f6b29a4](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/f6b29a475aa441ab0d4e20cd40bedb9b61fd8630)
- Improved dark and light contrast surfaces. [cd972f1](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/cd972f160b36bbd506fe0132fa74448549e38637)
- Updated the changelog for v1.3.0. [412f4c7](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/412f4c77bee6c8c95426c1d120c522258503f279)

## Fixed
- Fixed an issue where the WordPress plugin zip file name was not correctly disambiguated. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)

## Removed
- No user-facing changes were removed. [e2b45f0](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/e2b45f049021d3b01df60cfe89e4a4a41f35e85f)

## Technical
- Updated package-lock.json. [a78963c](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/a78963c0448223ec38b1ab9c9134797400b9f247)
- Updated package-lock.json. [708271d](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/708271d707924f5420c1e7917686572af584e172)
- Applied automated quality fixes. [7c039e6](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/7c039e6984a4bee5b5701cb6b938895ab435e46c)
- Simplified test mock and imports. [6cd396e](https://github.com/Projekt-Ansichtssache/accessibility-widget/commit/6cd396e87b6e66e5c3065afbb04976c1c8250773)
<!-- ai-changelog:v1.5.0:end -->
