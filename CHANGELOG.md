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
