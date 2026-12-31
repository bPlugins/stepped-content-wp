<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use STP\GetCSS;

$stpId				= wp_unique_id( 'stpStep-' );
$stpBackground		= $attributes['background'] ?? [ 'color' => '#fff' ];
$stpContentColor	= $attributes['contentColor'] ?? '#161616';
$stpIsTitle			= $attributes['isTitle'] ?? true;
$stpTitle			= $attributes['title'] ?? __( 'Step Title', 'stepped-content' );
$stpStep			= $attributes['step'] ?? 1;

// Every value is allow-listed by GetCSS (colours, gradients, lengths, keywords, esc_url_raw() image URL); an invalid value prints nothing.
$stpStepCSS = "#$stpId .stpInstructions{" . GetCSS::getBackgroundCSS( $stpBackground ) . '}'
	. "#$stpId .stpInstructions .stpInstructionTitle, #$stpId .stpInstructions .stpInstructionContent{" . GetCSS::isValidCSS( 'color', GetCSS::sanitizeColor( $stpContentColor ) ) . '}';

// Printed with wp_add_inline_style(), not inside the block: esc_html() would turn the & of an image URL's query
// string into &amp; and break the image. An empty handle without a file carries the CSS of every step on the page.
wp_register_style( 'stepped-content-step', false, [], STP_VERSION );
wp_enqueue_style( 'stepped-content-step' );
wp_add_inline_style( 'stepped-content-step', $stpStepCSS );
?>
<div
	<?php echo get_block_wrapper_attributes( [ 'class' => 'stpStep' ] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped internally by get_block_wrapper_attributes(). ?>
	id='<?php echo esc_attr( $stpId ); ?>'
>
	<div class='stpInstructions'>
		<?php if ( $stpIsTitle ) { ?>
			<h2 class='stpInstructionTitle'>
				<?php echo esc_html( $stpStep ); ?>. <?php echo esc_html( $stpTitle ); ?>
			</h2>
		<?php } ?>

		<div class='stpInstructionContent'>
			<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered inner blocks, each escaped by its own block; kses would strip inline SVG and forms. ?>
		</div>
	</div>
</div>