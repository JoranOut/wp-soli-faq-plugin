<?php
/**
 * E2E fixture: an admin-ajax action, open to logged-out visitors, that lists
 * FAQ titles through a secondary query. Mapped into the tests environment only.
 */

function soli_faq_e2e_titles() {
	$posts = get_posts(
		array(
			'post_type'   => 'soli_faq',
			'numberposts' => -1,
		)
	);
	wp_send_json( wp_list_pluck( $posts, 'post_title' ) );
}
add_action( 'wp_ajax_soli_faq_e2e_titles', 'soli_faq_e2e_titles' );
add_action( 'wp_ajax_nopriv_soli_faq_e2e_titles', 'soli_faq_e2e_titles' );
