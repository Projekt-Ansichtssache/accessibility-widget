=== Accessibility Widget by Projekt Ansichtssache ===
Contributors: projekt-ansichtssache
Tags: accessibility, accessibility-widget, a11y, reading
Requires at least: 6.4
Requires PHP: 7.4
Stable tag: 2.0.0
License: MIT
License URI: https://opensource.org/licenses/MIT
Text Domain: accessibility-widget-projekt-ansichtssache
Domain Path: /languages

An accessibility widget served from your own WordPress installation, including its optional reading fonts.

== Description ==

This plugin packages the existing Accessibility Widget by Projekt Ansichtssache. It uses the project's self-hosted-font bundle (self-hosting Option 3), so the JavaScript and optional reading font files are served locally. It does not contact a font CDN and sends no telemetry.

The widget initializes itself and stores each visitor's preferences in their browser. Plugin settings enable or disable it and choose automatic loading or shortcode placement. The widget's position, theme, language, and accessibility settings are controlled by its own interface.

== Installation ==

1. Upload the ZIP through Plugins > Add New > Upload Plugin, or copy the plugin folder into `/wp-content/plugins/`.
2. Activate “Accessibility Widget by Projekt Ansichtssache”.
3. Configure it under Settings > Accessibility Widget.
4. To place it manually, turn off automatic loading and add `[accessibility_widget]` to a page.

== Frequently Asked Questions ==

= Are fonts loaded from Google Fonts or another CDN? =

No. The included Option 3 bundle resolves its font paths relative to its own script URL. All font files are included in this plugin package.

= Can I choose the widget position or language in plugin settings? =

The current widget core does not expose initialization parameters for those settings. Visitors can choose their language and configure the widget in its interface.

= Does uninstalling remove settings? =

No. Plugin settings are preserved on uninstall.

== Screenshots ==

No screenshots are included in this source package.

== Changelog ==

= 2.0.0 =
* Initial WordPress integration using the local-font self-hosted bundle.

== Support ==

Project: https://github.com/Projekt-Ansichtssache/accessibility-widget
Documentation: https://projekt-ansichtssache.vercel.app/getting-started/self-hosting/
