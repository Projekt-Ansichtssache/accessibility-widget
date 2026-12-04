<?php
/** Settings registration and validation. */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function a11y_widget_default_settings() {
	return array(
		'enabled'   => 1,
		'auto_load' => 1,
	);
}

function a11y_widget_get_settings() {
	$settings = get_option( 'a11y_widget_settings', array() );
	if ( ! is_array( $settings ) ) {
		$settings = array();
	}
	return wp_parse_args( $settings, a11y_widget_default_settings() );
}

function a11y_widget_sanitize_settings( $input ) {
	$input = is_array( $input ) ? $input : array();
	return array(
		'enabled'   => empty( $input['enabled'] ) ? 0 : 1,
		'auto_load' => empty( $input['auto_load'] ) ? 0 : 1,
	);
}

add_action( 'admin_init', 'a11y_widget_register_settings' );
function a11y_widget_register_settings() {
	register_setting(
		'a11y_widget_settings_group',
		'a11y_widget_settings',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'a11y_widget_sanitize_settings',
			'default'           => a11y_widget_default_settings(),
		)
	);

	add_settings_section( 'a11y_widget_general', __( 'General', 'accessibility-widget-projekt-ansichtssache' ), '__return_false', 'a11y-widget' );
	add_settings_field( 'a11y_widget_enabled', __( 'Widget', 'accessibility-widget-projekt-ansichtssache' ), 'a11y_widget_render_enabled_field', 'a11y-widget', 'a11y_widget_general' );
	add_settings_field( 'a11y_widget_auto_load', __( 'Automatic loading', 'accessibility-widget-projekt-ansichtssache' ), 'a11y_widget_render_auto_load_field', 'a11y-widget', 'a11y_widget_general' );
}

function a11y_widget_render_enabled_field() {
	$settings = a11y_widget_get_settings();
	?>
	<label><input type="checkbox" name="a11y_widget_settings[enabled]" value="1" <?php checked( 1, (int) $settings['enabled'] ); ?> /> <?php esc_html_e( 'Enable the accessibility widget', 'accessibility-widget-projekt-ansichtssache' ); ?></label>
	<?php
}

function a11y_widget_render_auto_load_field() {
	$settings = a11y_widget_get_settings();
	?>
	<label><input type="checkbox" name="a11y_widget_settings[auto_load]" value="1" <?php checked( 1, (int) $settings['auto_load'] ); ?> /> <?php esc_html_e( 'Load on every public page (otherwise use the shortcode)', 'accessibility-widget-projekt-ansichtssache' ); ?></label>
	<p class="description"><?php esc_html_e( 'The widget itself stores each visitor’s preferences in their browser. Position and language are controlled in the widget, not by plugin parameters.', 'accessibility-widget-projekt-ansichtssache' ); ?></p>
	<?php
}
