<?php
namespace STP;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * GetCSS class.
 * Helper utility to generate dynamic CSS styles from Gutenberg block attributes.
 *
 * Block attributes are user input: every value printed here is checked against an allow-list first,
 * so none of them can close its declaration (;), its rule ({ }) or the <style> element (< >), hide
 * characters behind CSS escapes (\), comment out what follows or load a resource. A value that fails
 * its check prints nothing.
 *
 * @package STP
 */
class GetCSS {
	/**
	 * Default gradient, the same one the editor's Background control starts with.
	 */
	const DEFAULT_GRADIENT = 'linear-gradient(135deg, #0040E3, #18D4FD)';

	/**
	 * Formats a CSS property-value pair, after the value has passed the generic safety check.
	 *
	 * @param string     $property The CSS property name (e.g., 'background-color').
	 * @param string|int $value The CSS property value.
	 * @return string The formatted CSS property line, or empty string if value is empty or unsafe.
	 */
	public static function isValidCSS( $property, $value ) {
		$value = self::sanitizeValue( $value );

		if ( '' === $value ) {
			return '';
		}
		return "$property: $value;";
	}

	/**
	 * Generic check for a single CSS value.
	 *
	 * @param mixed $value The raw value.
	 * @return string The trimmed value, or '' when it is empty, not a scalar or could break out of its declaration.
	 */
	public static function sanitizeValue( $value ) {
		if ( is_int( $value ) || is_float( $value ) ) {
			return is_finite( (float) $value ) ? (string) $value : '';
		}
		if ( ! is_string( $value ) ) {
			return '';
		}

		$value = trim( $value );

		if ( '' === $value ) {
			return '';
		}

		// Control characters, declaration/rule/element breakers, escapes and comments.
		if ( preg_match( '/[\x00-\x1F\x7F;{}<>\\\\"\'`]|\/\*|\*\//', $value ) ) {
			return '';
		}

		// Anything that would load a resource or run script.
		if ( preg_match( '/(?:url|image|image-set|cross-fade|element|expression|paint|attr)\s*\(|@import|javascript:|behavior\s*:|-moz-binding/i', $value ) ) {
			return '';
		}

		return $value;
	}

	/**
	 * Allow-lists a colour: hex, rgb(a), hsl(a), hwb, lab/lch/oklab/oklch, a named colour
	 * (transparent, currentColor…) or var(--name) with an optional colour fallback.
	 *
	 * @param mixed $color The raw colour.
	 * @return string The colour, or '' when it is not one of the allowed forms.
	 */
	public static function sanitizeColor( $color ) {
		$color = self::sanitizeValue( $color );

		if ( '' === $color ) {
			return '';
		}

		// #rgb, #rgba, #rrggbb, #rrggbbaa.
		if ( preg_match( '/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $color ) ) {
			return $color;
		}

		// Functional notations: only numbers, units, percentages, separators and the "none" keyword inside.
		if ( preg_match( '/^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[0-9a-z.,%\s\/+-]*\)$/i', $color ) && ! preg_match( '/[a-z]{2,}/i', preg_replace( '/^[a-z]+\(|deg|grad|rad|turn|none/i', '', $color ) ) ) {
			return $color;
		}

		// Named colours and keywords (red, transparent, currentColor, inherit…).
		if ( preg_match( '/^[a-z]{3,30}$/i', $color ) ) {
			return $color;
		}

		// CSS custom property, e.g. var(--wp--preset--color--primary) or var(--x, #fff).
		if ( preg_match( '/^var\(\s*(--[a-z0-9_-]+)\s*(?:,\s*(.+?)\s*)?\)$/i', $color, $matches ) ) {
			if ( empty( $matches[2] ) ) {
				return 'var(' . $matches[1] . ')';
			}

			$fallback = self::sanitizeColor( $matches[2] );

			return '' !== $fallback ? 'var(' . $matches[1] . ', ' . $fallback . ')' : '';
		}

		return '';
	}

	/**
	 * Allow-lists a length: a number with an optional unit, or a sizing keyword.
	 *
	 * @param mixed $length The raw length.
	 * @return string The length, or '' when it is not one.
	 */
	public static function sanitizeLength( $length ) {
		$length = self::sanitizeValue( $length );

		if ( '' === $length ) {
			return '';
		}

		if ( preg_match( '/^-?(?:\d+|\d*\.\d+)(?:px|em|rem|%|vh|vw|vmin|vmax|svh|lvh|dvh|ch|ex|pt|pc|cm|mm|in)?$/i', $length ) ) {
			return $length;
		}

		if ( in_array( strtolower( $length ), [ 'auto', 'inherit', 'initial', 'unset', 'fit-content', 'max-content', 'min-content' ], true ) ) {
			return $length;
		}

		return '';
	}

	/**
	 * Allow-lists a gradient: (repeating-)linear/radial/conic-gradient() built from colours,
	 * angles, lengths, percentages and position keywords.
	 *
	 * @param mixed $gradient The raw gradient.
	 * @return string The gradient, or '' when it is not one.
	 */
	public static function sanitizeGradient( $gradient ) {
		$gradient = self::sanitizeValue( $gradient );

		if ( '' === $gradient ) {
			return '';
		}

		if ( preg_match( '/^(?:repeating-)?(?:linear|radial|conic)-gradient\([a-z0-9#%.,()\s\/+-]+\)$/i', $gradient ) ) {
			return $gradient;
		}

		return '';
	}

	/**
	 * Allow-lists background-position: one to four keywords or lengths.
	 *
	 * @param mixed $position The raw position.
	 * @return string The position, or '' when it is not one.
	 */
	public static function sanitizePosition( $position ) {
		$position = self::sanitizeValue( $position );

		if ( '' === $position ) {
			return '';
		}

		$parts = preg_split( '/\s+/', $position );

		if ( count( $parts ) > 4 ) {
			return '';
		}

		foreach ( $parts as $part ) {
			if ( ! in_array( strtolower( $part ), [ 'center', 'top', 'right', 'bottom', 'left' ], true ) && '' === self::sanitizeLength( $part ) ) {
				return '';
			}
		}

		return implode( ' ', $parts );
	}

	/**
	 * Allow-lists background-size: cover, contain, or one or two lengths.
	 *
	 * @param mixed $size The raw size.
	 * @return string The size, or '' when it is not one.
	 */
	public static function sanitizeSize( $size ) {
		$size = self::sanitizeValue( $size );

		if ( '' === $size ) {
			return '';
		}

		if ( in_array( strtolower( $size ), [ 'cover', 'contain' ], true ) ) {
			return $size;
		}

		$parts = preg_split( '/\s+/', $size );

		if ( count( $parts ) > 2 ) {
			return '';
		}

		foreach ( $parts as $part ) {
			if ( '' === self::sanitizeLength( $part ) ) {
				return '';
			}
		}

		return implode( ' ', $parts );
	}

	/**
	 * Returns the value when it is one of the allowed keywords.
	 *
	 * @param mixed    $value The raw value.
	 * @param string[] $allowed Allowed keywords.
	 * @return string The keyword, or ''.
	 */
	public static function sanitizeKeyword( $value, $allowed ) {
		return is_string( $value ) && in_array( strtolower( trim( $value ) ), $allowed, true ) ? strtolower( trim( $value ) ) : '';
	}

	/**
	 * Builds an unquoted url() for a background image. Only http(s) and relative URLs pass esc_url_raw();
	 * characters that would end an unquoted url() are percent-encoded.
	 *
	 * @param mixed $url The raw image URL.
	 * @return string url(…), or '' when there is no safe URL.
	 */
	public static function getImageURL( $url ) {
		if ( ! is_string( $url ) || '' === trim( $url ) ) {
			return '';
		}

		// Users without unfiltered_html save block attributes through kses, which stores & as &amp;. Decode it first,
		// or the ; of &amp; is percent-encoded below and the image URL breaks.
		$url = esc_url_raw( wp_specialchars_decode( trim( $url ), ENT_QUOTES ), [ 'http', 'https' ] );

		if ( '' === $url ) {
			return '';
		}

		$url = str_replace( [ '(', ')', "'", '"', ' ', '\\', ';', '{', '}', '<', '>' ], [ '%28', '%29', '%27', '%22', '%20', '%5C', '%3B', '%7B', '%7D', '%3C', '%3E' ], $url );

		return "url($url)";
	}

	/**
	 * Generates CSS rules for background settings based on attributes.
	 *
	 * @param array $bg Background attributes containing type, color, gradient, image, etc.
	 * @param bool  $isSolid Whether solid background color is allowed. Default true.
	 * @param bool  $isGradient Whether gradient background is allowed. Default true.
	 * @param bool  $isImage Whether image background is allowed. Default true.
	 * @return string The generated background CSS styles.
	 */
	public static function getBackgroundCSS( $bg, $isSolid = true, $isGradient = true, $isImage = true ) {
		$bg				= is_array( $bg ) ? $bg : [];
		$type			= isset( $bg['type'] ) ? $bg['type'] : 'solid';
		$color			= isset( $bg['color'] ) ? $bg['color'] : '';
		$gradient		= isset( $bg['gradient'] ) ? $bg['gradient'] : self::DEFAULT_GRADIENT;
		$image			= isset( $bg['image'] ) && is_array( $bg['image'] ) ? $bg['image'] : [];
		$position		= isset( $bg['position'] ) ? $bg['position'] : 'center center';
		$attachment		= isset( $bg['attachment'] ) ? $bg['attachment'] : '';
		$repeat			= isset( $bg['repeat'] ) ? $bg['repeat'] : '';
		$size			= isset( $bg['size'] ) ? $bg['size'] : '';
		$overlayColor	= isset( $bg['overlayColor'] ) ? $bg['overlayColor'] : '';

		if ( 'gradient' === $type && $isGradient ) {
			$styles = self::isValidCSS( 'background', self::sanitizeGradient( $gradient ) );
		} elseif ( 'image' === $type && $isImage ) {
			$imgUrl = self::getImageURL( $image['url'] ?? '' );
			$styles = ( '' !== $imgUrl ? "background: $imgUrl;" : '' )
				. self::isValidCSS( 'background-color', self::sanitizeColor( $overlayColor ) )
				. self::isValidCSS( 'background-position', self::sanitizePosition( $position ) )
				. self::isValidCSS( 'background-size', self::sanitizeSize( $size ) )
				. self::isValidCSS( 'background-repeat', self::sanitizeKeyword( $repeat, [ 'no-repeat', 'repeat', 'repeat-x', 'repeat-y', 'space', 'round' ] ) )
				. self::isValidCSS( 'background-attachment', self::sanitizeKeyword( $attachment, [ 'initial', 'scroll', 'fixed', 'local' ] ) )
				. 'background-blend-mode: overlay;';
		} else {
			$styles = $isSolid ? self::isValidCSS( 'background', self::sanitizeColor( $color ) ) : '';
		}

		return $styles;
	}
}
