<?php
/**
 * Plugin Name: Stepped Content
 * Description: Seamlessly organize your information into interactive steps.
 * Version: 1.1.0
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * Plugin URI: https://bplugins.com/products/stepped-content/
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: stepped-content
 * Requires at least: 6.5
 * Requires PHP: 7.4
 *
 * @fs_free_only /vendor/freemius-lite, /includes/fs-lite.php
 */

// ABS PATH
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/*
 * Stepped Content Pro contains everything this plugin does. While Pro is active this plugin stays idle, so the
 * blocks, the STPPlugin class and the dashboard are never loaded twice. It never deactivates Pro, or itself: the
 * administrator decides which plugin to keep. Pro usually loads first and defines stp_fs(); the active-plugins
 * check covers the cases where this plugin loads first (for example when it is network-activated). The check is a
 * function without a name, so a second copy can never clash.
 */
$stp_pro_is_active = static function () {
	// The active_plugins options hold the plugin basenames, the same list WordPress loads plugins from.
	$plugins = (array) get_option( 'active_plugins', [] );
	if ( is_multisite() ) {
		$plugins = array_merge( $plugins, array_keys( (array) get_site_option( 'active_sitewide_plugins', [] ) ) );
	}

	foreach ( $plugins as $plugin ) {
		if ( is_string( $plugin ) && 0 === strpos( $plugin, 'stepped-content-pro/' ) ) {
			return true;
		}
	}

	return false;
};

if ( function_exists( 'stp_fs' ) || $stp_pro_is_active() ) {
	add_action(
		'admin_notices',
		static function () {
			global $pagenow;
			if ( 'plugins.php' !== $pagenow || ! current_user_can( 'activate_plugins' ) ) {
				return;
			}
			printf(
				'<div class="notice notice-info is-dismissible"><p>%s</p></div>',
				esc_html__( 'Stepped Content Pro is active, so the free Stepped Content plugin is paused. Pro includes everything it does, so you can deactivate the free plugin.', 'stepped-content' )
			);
		}
	);
} else {
	define( 'STP_VERSION', '1.1.0' );
	define( 'STP_DIR_URL', plugin_dir_url( __FILE__ ) );
	define( 'STP_DIR_PATH', plugin_dir_path( __FILE__ ) );

	require_once STP_DIR_PATH . 'includes/fs-lite.php';
	require_once STP_DIR_PATH . 'includes/GetCSS.php';
	require_once STP_DIR_PATH . 'includes/admin/SubMenu.php';
	require_once STP_DIR_PATH . 'includes/Options.php';

	if ( ! class_exists( 'STPPlugin' ) ) {
		/**
		 * STPPlugin Class.
		 * Main initialization class for the Stepped Content plugin.
		 *
		 * @package STP
		 */
		class STPPlugin {
			/**
			 * Constructor.
			 * Sets up hooks for initializing the plugin, registering assets, and default templates.
			 */
			public function __construct() {
				add_action( 'init', [ $this, 'onInit' ] );
				add_action( 'admin_enqueue_scripts', [ $this, 'adminEnqueueScripts' ] );
				add_action( 'enqueue_block_editor_assets', [ $this, 'enqueueBlockEditorAssets' ] );

				add_filter( 'plugin_action_links', [ $this, 'pluginActionLinks' ], 10, 2 );
				add_filter( 'default_title', [ $this, 'defaultTitle' ], 10, 2 );
				add_filter( 'default_content', [ $this, 'defaultContent' ], 10, 2 );
			}

			/**
			 * Filters the default post title to set custom title if requested via URL with nonce verification.
			 *
			 * @param string   $title The default post title.
			 * @param \WP_Post $post The post object.
			 * @return string The filtered post title.
			 */
			public function defaultTitle( $title, $post ) {
				if ( 'page' === $post->post_type && isset( $_GET['title'] ) ) {
					$nonce = isset( $_GET['nonce'] ) ? sanitize_text_field( wp_unslash( $_GET['nonce'] ) ) : '';

					if ( wp_verify_nonce( $nonce, 'stpCreatePage' ) ) {
						return sanitize_text_field( wp_unslash( $_GET['title'] ) );
					}
				}
				return $title;
			}

			/**
			 * Filters the default post content to set custom block markup if requested via URL with nonce verification.
			 *
			 * @param string   $content The default post content.
			 * @param \WP_Post $post The post object.
			 * @return string The filtered post content.
			 */
			public function defaultContent( $content, $post ) {
				if ( 'page' === $post->post_type && isset( $_GET['content'] ) ) {
					$nonce = isset( $_GET['nonce'] ) ? sanitize_text_field( wp_unslash( $_GET['nonce'] ) ) : '';

					if ( wp_verify_nonce( $nonce, 'stpCreatePage' ) ) {
						return wp_kses_post( wp_unslash( $_GET['content'] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
					}
				}
				return $content;
			}

			/**
			 * Filters the action links displayed on the plugins page for this plugin.
			 * Adds a "Help & Demos" action link.
			 *
			 * @param string[] $links An array of plugin action links.
			 * @param string   $file Path to the plugin file relative to the plugins directory.
			 * @return string[] The filtered plugin action links.
			 */
			public function pluginActionLinks( $links, $file ) {
				if ( plugin_basename( __FILE__ ) === $file ) {
					$helpDemosLink = admin_url( 'tools.php?page=stepped-content#/welcome' );

					$links['help-and-demos'] = sprintf( '<a href="%s" style="%s">%s</a>', esc_url( $helpDemosLink ), 'color:#FF7A00;font-weight:bold', esc_html__( 'Help & Demos', 'stepped-content' ) );
				}

				return $links;
			}

			/**
			 * Initializes block registrations and adjusts conflicting scripts on init hook.
			 * Registers block types from build metadata.
			 *
			 * @return void
			 */
			public function onInit() {
				register_block_type( __DIR__ . '/build/content' );
				register_block_type( __DIR__ . '/build/step' );

				wp_deregister_script( 'stp-step-editor-script' );

				// Core registers block.json scripts without a path, so local JSONs need this explicitly
				wp_set_script_translations( 'stp-content-editor-script', 'stepped-content', STP_DIR_PATH . 'languages' );
				wp_set_script_translations( 'stp-content-view-script', 'stepped-content', STP_DIR_PATH . 'languages' );
			}

			/**
			 * Enqueues styles and scripts for the admin dashboard.
			 *
			 * @param string $hook The current admin page hook.
			 * @return void
			 */
			public function adminEnqueueScripts( $hook ) {
				// Only the plugin's own page (?page=stepped-content). The prefix of its hook name depends on the parent menu
				if ( '_page_stepped-content' === substr( $hook, -21 ) ) {
					wp_enqueue_style( 'stp-admin-dashboard', STP_DIR_URL . 'build/admin/dashboard.css', [], STP_VERSION );

					$asset_file = include STP_DIR_PATH . 'build/admin/dashboard.asset.php';
					wp_enqueue_script( 'stp-admin-dashboard', STP_DIR_URL . 'build/admin/dashboard.js', array_merge( $asset_file['dependencies'], [ 'wp-util' ] ), STP_VERSION, true );
					wp_set_script_translations( 'stp-admin-dashboard', 'stepped-content', STP_DIR_PATH . 'languages' );
				}
			}

			/**
			 * Enqueues inline scripts to pass license status and pricing URL to the block editor assets.
			 *
			 * @return void
			 */
			public function enqueueBlockEditorAssets() {
				wp_add_inline_script( 'stp-content-editor-script', 'const stppricingurl = "tools.php?page=stepped-content#/pricing"', 'before' );
			}

			/**
			 * Renders the admin dashboard container with encoded plugin configurations.
			 *
			 * @return void
			 */
			public static function renderDashboard() {
				$stpInfo = wp_json_encode(
					[
						'version' => STP_VERSION,
						// The free plugin has no premium code: the dashboard always shows the free plan
						'isPremium' => false,
						'adminUrl' => admin_url(),
						'currentUser' => [
							'name' => wp_get_current_user()->display_name,
						],
						'startUrl' => admin_url( 'post-new.php?post_type=page&title=' . rawurlencode( 'Stepped Content' ) . '&content=' . rawurlencode( '<!-- wp:stp/content /-->' ) . '&nonce=' . wp_create_nonce( 'stpCreatePage' ) ),
						// Settings page: the saved value and the nonce of its AJAX save
						'deleteDataOnUninstall' => \STP\Options::deleteDataOnUninstall(),
						'uninstallNonce' => wp_create_nonce( 'steppedContentSaveUninstallOption' ),
					]
				);
				?>
				<div
					id='stpDashboard'
					data-info='<?php echo esc_attr( $stpInfo ); ?>'
				></div>
				<?php
			}
		}
		new STPPlugin();
	}
}