<?php
namespace STP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Options class
 * Everything the plugin stores lives in one option, steppedContentOptions, and is read and written here.
 *
 * @package STP
 */
class Options {
	/**
	 * The option that holds all the plugin's settings.
	 */
	const OPTION = 'steppedContentOptions';

	/**
	 * Options of earlier versions. They move into steppedContentOptions once and are then deleted.
	 */
	const LEGACY_OPTIONS = [ 'stp_options' ];

	/**
	 * Constructor.
	 * Registers options-related hooks.
	 */
	public function __construct() {
		add_action( 'wp_ajax_steppedContentSaveUninstallOption', [ $this, 'saveUninstallOption' ] );
	}

	/**
	 * Default values.
	 *
	 * @return array
	 */
	public static function defaults() {
		return [
			'deleteDataOnUninstall'	=> false,
		];
	}

	/**
	 * Retrieves all plugin options, merged with defaults.
	 *
	 * @return array The plugin options.
	 */
	public static function getOptions() {
		$options = get_option( self::OPTION, false );

		if ( false === $options ) {
			$options = self::migrate();
		}

		return wp_parse_args( is_array( $options ) ? $options : [], self::defaults() );
	}

	/**
	 * Updates plugin options.
	 *
	 * @param array $values The options to update.
	 * @return bool True on success, false on failure.
	 */
	public static function updateOptions( $values ) {
		$options = array_merge( self::getOptions(), $values );

		return update_option( self::OPTION, $options );
	}

	/**
	 * Moves the options of earlier versions into steppedContentOptions and deletes them. It runs once: it always saves
	 * steppedContentOptions, also when there was nothing to move.
	 *
	 * Before 1.1.0 the plugin stored only stp_options, and the only key it ever held was bfcm_2026_dismissed:
	 * the users who had dismissed the Black Friday 2026 banner. That sale and its banner are gone, so the key is
	 * dropped, not moved: nothing from stp_options is carried over.
	 *
	 * @return array The saved options.
	 */
	private static function migrate() {
		$options = self::defaults();

		update_option( self::OPTION, $options );

		foreach ( self::LEGACY_OPTIONS as $name ) {
			delete_option( $name );
		}

		return $options;
	}

	/**
	 * Saves the "Delete data on uninstall" option via AJAX.
	 *
	 * @return void
	 */
	public function saveUninstallOption() {
		check_ajax_referer( 'steppedContentSaveUninstallOption', 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( __( 'Permission denied.', 'stepped-content' ), 403 );
		}

		$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );

		self::updateOptions( [ 'deleteDataOnUninstall' => $enabled ] );

		wp_send_json_success(
			[
				'enabled' => $enabled,
				'message' => $enabled
					? __( 'All plugin data will be deleted when the plugin is uninstalled.', 'stepped-content' )
					: __( 'Plugin data will be kept when the plugin is uninstalled.', 'stepped-content' ),
			]
		);
	}

	/**
	 * Whether data is deleted when the plugin is uninstalled ("Delete data on uninstall" on the Settings page).
	 *
	 * @return bool
	 */
	public static function deleteDataOnUninstall() {
		return (bool) self::getOptions()['deleteDataOnUninstall'];
	}
}
new Options();
