const { test, expect } = require('@playwright/test');
const { seedFixtures, loginAsAdmin, getRestNonce } = require('./helpers');

const SECRET = 'Geheime FAQ voor leden';
const PUBLIC = 'Waar vind ik het Muziekcentrum?';

// Core matches REST routes case-insensitively, so every spelling must be guarded.
const SPELLINGS = [
	{ faqs: 'faqs', topics: 'faq-topics' },
	{ faqs: 'FAQS', topics: 'FAQ-TOPICS' },
	{ faqs: 'Faqs', topics: 'Faq-Topics' },
];
const FORMS = [
	{ name: '/wp-json/', url: (route) => `/wp-json${route}` },
	{ name: '?rest_route=', url: (route) => `/?rest_route=${route}` },
];

let fixtures;

test.beforeAll(() => {
	fixtures = seedFixtures();
});

const oembedUrl = (target) =>
	`/?rest_route=/oembed/1.0/embed&url=${encodeURIComponent(target)}`;
const byId = (id) => `${new URL(fixtures.faqUrl).origin}/?p=${id}`;

test.describe('logged-out visitors', () => {
	test('reach WordPress through /wp-json/', async ({ page }) => {
		// Without pretty permalinks Apache answers 404 and the /wp-json/ cases below test nothing.
		const response = await page.request.get('/wp-json/');
		expect(response.status()).toBe(200);
		expect((await response.json()).namespaces).toContain('wp/v2');
	});

	for (const form of FORMS) {
		for (const spelling of SPELLINGS) {
			test(`get a 403 from ${form.name} ${spelling.faqs} and ${spelling.topics}`, async ({ page }) => {
				const routes = [
					`/wp/v2/${spelling.faqs}`,
					`/wp/v2/${spelling.faqs}/${fixtures.faqId}`,
					`/wp/v2/${spelling.faqs}/${fixtures.publicFaqId}`,
					`/wp/v2/${spelling.topics}`,
				];
				for (const route of routes) {
					const response = await page.request.get(form.url(route));
					const body = await response.text();
					expect(response.status(), route).toBe(403);
					expect(body, route).toContain('rest_forbidden');
					expect(body, route).not.toContain(SECRET);
					expect(body, route).not.toContain('vrijwilligers');
				}
			});
		}
	}

	test('get no oEmbed data for a members-only FAQ', async ({ page }) => {
		for (const target of [fixtures.faqUrl, byId(fixtures.faqId)]) {
			const response = await page.request.get(oembedUrl(target));
			expect(response.status(), target).toBe(404);
			expect(await response.text(), target).not.toContain(SECRET);
		}
	});

	test('get oEmbed data for a public FAQ', async ({ page }) => {
		const response = await page.request.get(oembedUrl(fixtures.publicFaqUrl));
		expect(response.status()).toBe(200);
		expect((await response.json()).title).toBe(PUBLIC);
	});

	test('see only public FAQs through admin-ajax', async ({ page }) => {
		const response = await page.request.get('/wp-admin/admin-ajax.php?action=soli_faq_e2e_titles');
		expect(response.status()).toBe(200);
		const titles = await response.json();
		expect(titles).toContain(PUBLIC);
		expect(titles).not.toContain(SECRET);
	});
});

test.describe('logged-in members', () => {
	let headers;

	test.beforeEach(async ({ page }) => {
		await loginAsAdmin(page);
		headers = { 'X-WP-Nonce': await getRestNonce(page) };
	});

	for (const form of FORMS) {
		for (const spelling of SPELLINGS) {
			test(`can read ${form.name} ${spelling.faqs} and ${spelling.topics}`, async ({ page }) => {
				const single = await page.request.get(
					form.url(`/wp/v2/${spelling.faqs}/${fixtures.faqId}`),
					{ headers }
				);
				expect(single.status()).toBe(200);
				expect((await single.json()).title.rendered).toBe(SECRET);

				const topics = await page.request.get(form.url(`/wp/v2/${spelling.topics}`), { headers });
				expect(topics.status()).toBe(200);
				expect((await topics.json()).map((t) => t.slug)).toContain('vrijwilligers');
			});
		}
	}

	test('get oEmbed data for a members-only FAQ', async ({ page }) => {
		const response = await page.request.get(oembedUrl(fixtures.faqUrl), { headers });
		expect(response.status()).toBe(200);
		expect((await response.json()).title).toBe(SECRET);
	});

	test('see every FAQ through admin-ajax', async ({ page }) => {
		const response = await page.request.get('/wp-admin/admin-ajax.php?action=soli_faq_e2e_titles');
		expect(await response.json()).toEqual(expect.arrayContaining([PUBLIC, SECRET]));
	});
});
