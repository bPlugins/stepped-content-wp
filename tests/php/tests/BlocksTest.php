<?php
/**
 * Block registration and server-side rendering.
 *
 * @package STP
 */

/**
 * Both blocks render through PHP, so this is where output escaping is pinned.
 */
class BlocksTest extends WP_UnitTestCase {

	const CONTENT = '<!-- wp:stp/content --><!-- wp:stp/step {"title":"First"} --><!-- wp:paragraph --><p>hello</p><!-- /wp:paragraph --><!-- /wp:stp/step --><!-- /wp:stp/content -->';

	public function test_blocks_are_registered() {
		$registry = WP_Block_Type_Registry::get_instance();

		$content = $registry->get_registered( 'stp/content' );
		$step    = $registry->get_registered( 'stp/step' );

		$this->assertInstanceOf( WP_Block_Type::class, $content );
		$this->assertInstanceOf( WP_Block_Type::class, $step );
		$this->assertTrue( $content->is_dynamic(), 'stp/content renders through render.php' );
		$this->assertTrue( $step->is_dynamic(), 'stp/step renders through render.php' );
		$this->assertSame( [ 'stp/content' ], $step->parent, 'A step only lives inside stepped content' );
	}

	public function test_editor_and_view_scripts() {
		$this->assertTrue( wp_script_is( 'stp-content-editor-script', 'registered' ) );
		$this->assertTrue( wp_script_is( 'stp-content-view-script', 'registered' ) );
		$this->assertFalse( wp_script_is( 'stp-step-editor-script', 'registered' ), 'The step editor script is deregistered: the content bundle already contains it' );
	}

	public function test_content_block_renders_wrapper_with_props() {
		$html = do_blocks( self::CONTENT );

		$this->assertStringContainsString( 'wp-block-stp-content', $html );
		$this->assertMatchesRegularExpression( "/id='stpContent-\d+'/", $html );

		$this->assertSame( 1, preg_match( "/data-props='([^']*)'/", $html, $m ), 'data-props stays a single-line attribute' );
		$props = json_decode( html_entity_decode( $m[1], ENT_QUOTES ), true );

		$this->assertIsArray( $props );
		$this->assertArrayHasKey( 'attributes', $props );
		$this->assertArrayNotHasKey( 'content', $props, 'The steps are not carried in the attribute' );
		$this->assertMatchesRegularExpression( "/<div class='stpStepsSource'>.*stpStep.*<p[^>]*>hello<\\/p>/s", $html, 'The rendered steps are printed inside the wrapper' );
	}

	// Text typed as "<img onerror>" is saved as &lt;img…&gt;. It must reach the page as text, never as a tag.
	public function test_escaped_step_text_stays_text() {
		$html = do_blocks( '<!-- wp:stp/content --><div class="wp-block-stp-content"><!-- wp:stp/step {"title":"A"} --><!-- wp:paragraph --><p>&lt;img src=x onerror=alert(1)&gt;</p><!-- /wp:paragraph --><!-- /wp:stp/step --></div><!-- /wp:stp/content -->' );

		$this->assertStringContainsString( '&lt;img src=x onerror=alert(1)&gt;', $html );
		$this->assertStringNotContainsString( '<img', $html );

		preg_match( "/data-props='([^']*)'/", $html, $m );
		$this->assertStringNotContainsString( '&lt;', $m[1], 'No markup characters inside data-props' );
		$this->assertStringNotContainsString( '<', html_entity_decode( $m[1], ENT_QUOTES ), 'The decoded attribute holds no < either' );
	}

	public function test_step_block_renders_title_and_inner_content() {
		$html = do_blocks( '<!-- wp:stp/step {"title":"Setup","step":3} --><!-- wp:paragraph --><p>inner</p><!-- /wp:paragraph --><!-- /wp:stp/step -->' );

		$this->assertStringContainsString( 'stpStep', $html );
		$this->assertMatchesRegularExpression( '/<h2 class=\'stpInstructionTitle\'>\s*3\. Setup\s*<\/h2>/', $html );
		$this->assertMatchesRegularExpression( '/<p[^>]*>inner<\/p>/', $html, 'Inner blocks render inside the step' );
	}

	public function test_step_title_is_escaped() {
		$html = do_blocks( '<!-- wp:stp/step {"title":"<b>Bold</b> & \u0022q\u0022"} --><!-- /wp:stp/step -->' );

		$this->assertStringNotContainsString( '<b>Bold</b>', $html );
		$this->assertStringContainsString( '&lt;b&gt;Bold&lt;/b&gt; &amp; &quot;q&quot;', $html );
	}

	public function test_step_title_can_be_hidden() {
		$html = do_blocks( '<!-- wp:stp/step {"isTitle":false,"title":"Hidden"} --><!-- /wp:stp/step -->' );

		$this->assertStringNotContainsString( '<h2 class=\'stpInstructionTitle\'>', $html, 'No heading; the scoped CSS may still name the class' );
		$this->assertStringNotContainsString( 'Hidden', $html );
	}

	public function test_step_colors_land_in_scoped_css() {
		$html = do_blocks( '<!-- wp:stp/step {"contentColor":"#ff0000","background":{"color":"#00ff00"}} --><!-- /wp:stp/step -->' );

		$this->assertSame( 1, preg_match( "/id='(stpStep-\d+)'/", $html, $m ) );
		$this->assertStringNotContainsString( '<style', $html, 'The CSS goes out through wp_add_inline_style(), not inside the block' );

		$css = $this->step_inline_css();
		$this->assertStringContainsString( '#' . $m[1] . ' .stpInstructions', $css, 'CSS is scoped to this instance' );
		$this->assertStringContainsString( 'background: #00ff00;', $css );
		$this->assertStringContainsString( 'color: #ff0000;', $css );
	}

	public function test_step_image_url_keeps_its_query_string() {
		// & as saved by an administrator, and &amp; as kses saves it for users without unfiltered_html.
		foreach ( [ 'https://a.test/x.jpg?w=8\u0026h=6', 'https://a.test/y.jpg?w=8\u0026amp;h=6' ] as $url ) {
			do_blocks( '<!-- wp:stp/step {"background":{"type":"image","image":{"url":"' . $url . '"}}} --><!-- /wp:stp/step -->' );
		}

		$css = $this->step_inline_css();
		$this->assertStringContainsString( 'url(https://a.test/x.jpg?w=8&h=6)', $css );
		$this->assertStringContainsString( 'url(https://a.test/y.jpg?w=8&h=6)', $css );
		$this->assertStringNotContainsString( '&amp;', $css );
	}

	/**
	 * The inline CSS added to the step style handle so far.
	 *
	 * @return string
	 */
	private function step_inline_css() {
		return implode( "\n", (array) wp_styles()->get_data( 'stepped-content-step', 'after' ) );
	}
}
