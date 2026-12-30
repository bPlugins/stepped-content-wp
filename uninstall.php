<?php
/**
 * Uninstall handler for Stepped Content.
 *
 * Cleans up plugin data when the plugin is deleted from the admin.
 * Only runs if the user has opted in via the "Delete data on uninstall" setting.
 *
 * @package STP
 */

// Exit if not called by WordPress.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Freemius Lite: remove the opt-in data it stored for this plugin (whatever the setting below). Nothing is sent anywhere.
if ( file_exists( __DIR__ . '/vendor/freemius-lite/inc/Uninstall.php' ) ) {
	require_once __DIR__ . '/vendor/freemius-lite/inc/Uninstall.php';
	fs_lite_uninstall( 'stepped-content' );
}

// Everything the plugin stores is in steppedContentOptions. Earlier versions had no uninstall setting, so without
// steppedContentOptions nothing is deleted.
$stp_options = get_option( 'steppedContentOptions', false );
if ( ! is_array( $stp_options ) || empty( $stp_options['deleteDataOnUninstall'] ) ) {
	return;
}

// The other edition of Stepped Content uses the same options: keep the data while it is installed.
// Both editions share the text domain.
if ( ! function_exists( 'get_plugins' ) ) {
	require_once ABSPATH . 'wp-admin/includes/plugin.php';
}
$stp_this_plugin = plugin_basename( __DIR__ . '/index.php' );
foreach ( get_plugins() as $stp_plugin_file => $stp_plugin_data ) {
	if ( $stp_plugin_file !== $stp_this_plugin && 'stepped-content' === ( $stp_plugin_data['TextDomain'] ?? '' ) ) {
		return;
	}
}

// The steps are saved as blocks in the posts that contain them: those posts are the site's content and stay.

// The plugin's options: steppedContentOptions and the one of earlier versions.
foreach ( [ 'steppedContentOptions', 'stp_options' ] as $stp_option ) {
	delete_option( $stp_option );
}

// Freemius Lite (prefix "stepped-content", includes/fs-lite.php) opens the opt-in screen once after activation.
delete_transient( 'stepped-content-activation-redirect' );
