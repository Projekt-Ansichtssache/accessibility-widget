<?php
/** Frontend asset loading. */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function a11y_widget_enqueue_bundle() {
	$settings = a11y_widget_get_settings();
	if ( empty( $settings['enabled'] ) ) {
		return;
	}
	wp_enqueue_script(
		'a11y-widget-self-hosted',
		plugins_url( 'assets/self-hosted/accessibility-widget.min.js', A11Y_WIDGET_FILE ),
		array(),
		A11Y_WIDGET_VERSION,
		true
	);
}

add_action( 'wp_enqueue_scripts', 'a11y_widget_maybe_enqueue_bundle' );
function a11y_widget_maybe_enqueue_bundle() {
	$settings = a11y_widget_get_settings();
	if ( ! empty( $settings['auto_load'] ) ) {
		a11y_widget_enqueue_bundle();
	}
}

add_shortcode( 'accessibility_widget', 'a11y_widget_shortcode' );
function a11y_widget_shortcode() {
	$settings = a11y_widget_get_settings();
	if ( empty( $settings['enabled'] ) ) {
		return '';
	}
	a11y_widget_enqueue_bundle();
	return '';
}
