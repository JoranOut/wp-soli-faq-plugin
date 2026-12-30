<?php
/**
 * Server render of the FAQ list block: the FAQs of one topic as details
 * elements. Renders nothing when the visitor may read none of them.
 *
 * @var array    $attributes
 * @var string   $content
 * @var WP_Block $block
 */

use Soli\Faq\Search;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$soli_faq_list_topic = sanitize_key( $attributes['topic'] ?? '' );
$soli_faq_list_limit = max( 0, (int) ( $attributes['limit'] ?? 0 ) );
$soli_faq_list_open  = ! empty( $attributes['openFirst'] );

$soli_faq_list_items = Search::items( true );
if ( '' !== $soli_faq_list_topic ) {
	$soli_faq_list_items = array_values(
		array_filter( $soli_faq_list_items, static fn( $item ) => in_array( $soli_faq_list_topic, $item['topics'], true ) )
	);
}
if ( $soli_faq_list_limit ) {
	$soli_faq_list_items = array_slice( $soli_faq_list_items, 0, $soli_faq_list_limit );
}

if ( ! $soli_faq_list_items ) {
	return;
}
?>
<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<?php foreach ( $soli_faq_list_items as $soli_faq_list_index => $soli_faq_list_item ) : ?>
		<details class="wp-block-details soli-faq-list__item"<?php echo ( $soli_faq_list_open && 0 === $soli_faq_list_index ) ? ' open' : ''; ?>>
			<summary><?php echo esc_html( $soli_faq_list_item['title'] ); ?></summary>
			<?php echo wp_kses_post( $soli_faq_list_item['answer'] ); ?>
		</details>
	<?php endforeach; ?>
</div>
