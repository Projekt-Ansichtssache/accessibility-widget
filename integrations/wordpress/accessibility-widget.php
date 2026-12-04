<?php
/**
 * Plugin Name: Accessibility Widget by Projekt Ansichtssache
 * Description: Self-hosted accessibility widget with locally served fonts.
 * Version: 2.0.0
 * Requires at least: 6.4
 * Requires PHP: 7.4
 * License: MIT
 * License URI: https://opensource.org/licenses/MIT
 * Text Domain: accessibility-widget-projekt-ansichtssache
 * Domain Path: /languages
 *
 * @package AccessibilityWidget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'A11Y_WIDGET_VERSION', '2.0.0' );
define( 'A11Y_WIDGET_FILE', __FILE__ );
define( 'A11Y_WIDGET_DIR', plugin_dir_path( __FILE__ ) );

require_once A11Y_WIDGET_DIR . 'includes/settings.php';
require_once A11Y_WIDGET_DIR . 'includes/admin.php';
require_once A11Y_WIDGET_DIR . 'includes/frontend.php';

register_activation_hook( __FILE__, 'a11y_widget_activate' );
function a11y_widget_activate() {
	if ( false === get_option( 'a11y_widget_settings', false ) ) {
		add_option(
			'a11y_widget_settings',
			array(
				'enabled'   => 1,
				'auto_load' => 1,
			)
		);
	}
}

add_action( 'plugins_loaded', 'a11y_widget_load_textdomain' );
function a11y_widget_load_textdomain() {
	load_plugin_textdomain( 'accessibility-widget-projekt-ansichtssache', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
}
