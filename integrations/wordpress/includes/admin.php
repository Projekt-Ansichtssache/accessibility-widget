<?php
/** WordPress admin page. */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'admin_menu', 'a11y_widget_add_admin_page' );
function a11y_widget_add_admin_page() {
	add_options_page(
		__( 'Accessibility Widget', 'accessibility-widget-projekt-ansichtssache' ),
		__( 'Accessibility Widget', 'accessibility-widget-projekt-ansichtssache' ),
		'manage_options',
		'a11y-widget',
		'a11y_widget_render_admin_page'
	);
}

function a11y_widget_render_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Accessibility Widget', 'accessibility-widget-projekt-ansichtssache' ); ?></h1>
		<form action="options.php" method="post">
			<?php
			settings_fields( 'a11y_widget_settings_group' );
			do_settings_sections( 'a11y-widget' );
			submit_button();
			?>
		</form>
		<hr />
		<h2><?php esc_html_e( 'Manual placement', 'accessibility-widget-projekt-ansichtssache' ); ?></h2>
		<p><?php esc_html_e( 'When automatic loading is off, add this shortcode to a page or template that processes shortcodes:', 'accessibility-widget-projekt-ansichtssache' ); ?></p>
		<code>[accessibility_widget]</code>
		<p><?php esc_html_e( 'Plugin version:', 'accessibility-widget-projekt-ansichtssache' ); ?> <?php echo esc_html( A11Y_WIDGET_VERSION ); ?></p>
	</div>
	<?php
}
