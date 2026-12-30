const { execSync } = require('child_process');
const { expect } = require('@playwright/test');

const PLUGIN_PATH = '/var/www/html/wp-content/plugins/wp-soli-faq-plugin';

/**
 * Run a wp-cli command inside the tests instance (the one e2e runs against).
 */
function wpCli(command) {
	return execSync(`npx @wordpress/env run tests-cli -- wp ${command}`, {
		encoding: 'utf8',
	}).trim();
}

/**
 * Seed the fixture content (a published FAQ and a page with a
 * FAQs query loop) and return { faqId, faqUrl, pageUrl }.
 */
function seedFixtures() {
	// --user=admin: the plugin hides FAQs from logged-out queries,
	// which would break the seed's own idempotency lookup.
	const output = wpCli(`eval-file ${PLUGIN_PATH}/e2e/fixtures/seed.php --user=admin`);
	// wp-env may prefix docker output; the JSON is on the last line.
	const json = output.slice(output.indexOf('{'));
	return JSON.parse(json);
}

async function loginAsAdmin(page) {
	await page.goto('/wp-login.php');
	await page.fill('#user_login', 'admin');
	await page.fill('#user_pass', 'password');
	await page.click('#wp-submit');
	await page.waitForURL(/wp-admin/);
}

/**
 * Fetch a REST nonce for the logged-in browser context, so REST requests
 * authenticate the way the block editor does.
 */
async function getRestNonce(page) {
	const response = await page.request.get('/wp-admin/admin-ajax.php?action=rest-nonce');
	return (await response.text()).trim();
}

/**
 * WP_DEBUG and WP_DEBUG_DISPLAY are enabled for the tests environment in
 * .wp-env.json, so PHP diagnostics are rendered into the page body.
 *
 * Fatals and parse errors are never acceptable, wherever they come from.
 * Softer diagnostics are only asserted for this plugin's own files, so an
 * unrelated WordPress core deprecation cannot turn CI red.
 */
const FATAL = /Fatal error|Parse error/i;
const OWN_FILES =
	/(Warning|Notice|Deprecated):[^\n]*(wp-soli-faq-plugin\.php|updater\.php|class-soli-faq-(post-type|visibility|search)\.php|(search|list)\/render\.php)/i;

async function expectNoPhpErrors(page) {
	// textContent, never innerText. innerText reflects *rendered* text, so it
	// silently drops anything inside an element that ships hidden
	// (display:none until JS reveals it) — and the block editor screen is full
	// of those. A diagnostic emitted there would be invisible to innerText
	// and the assertion would pass while the page is broken. textContent
	// reads the DOM regardless of styling. Do not change this back.
	//
	// The two patterns need *different* reads, so take both in one evaluate:
	//
	// - OWN_FILES matches within a single line (`[^\n]*`), and textContent
	//   includes the source text of <script>. wp-admin prints large one-line
	//   JSON blobs into inline script, so a string containing `Warning:` near
	//   a plugin path would match and turn CI red for nothing. That pattern
	//   must NOT see script text, so it reads a body clone with
	//   script/style/template/noscript stripped.
	// - FATAL must see script text: a fatal thrown while an inline script is
	//   being printed lands inside that <script> node, and a stripped clone
	//   would lose it. `Fatal error`/`Parse error` are also far less likely
	//   than `Warning:` to appear in script text by accident.
	const { full, markup } = await page.evaluate(() => {
		const clone = document.body.cloneNode(true);
		clone
			.querySelectorAll('script, style, template, noscript')
			.forEach((node) => node.remove());

		return {
			full: document.body.textContent || '',
			markup: clone.textContent || '',
		};
	});

	expect(full).not.toMatch(FATAL);
	expect(markup).not.toMatch(OWN_FILES);
}

module.exports = { wpCli, seedFixtures, loginAsAdmin, getRestNonce, expectNoPhpErrors };
