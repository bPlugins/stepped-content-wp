<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$stpId = wp_unique_id( 'stpContent-' );

// Only the settings go into the attribute; the JSON_HEX flags keep < > & ' " out of it, so nothing in it can turn into markup.
$stpProps = wp_json_encode( [ 'attributes' => $attributes ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT );
?>
<div
	<?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped internally by get_block_wrapper_attributes(). ?>
	id='<?php echo esc_attr( $stpId ); ?>'
	data-props='<?php echo esc_attr( $stpProps ); ?>'
>
	<div class='stpStepsSource'>
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- The rendered steps, each escaped by its own block. view.js moves these nodes into the steps area; it never re-parses them as HTML. ?>
	</div>
</div>
