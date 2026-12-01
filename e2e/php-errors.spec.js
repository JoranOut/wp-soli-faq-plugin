const { test, expect } = require('@playwright/test');
const { seedFixtures, loginAsAdmin, expectNoPhpErrors } = require('./helpers');

let fixtures;

test.beforeAll(() => {
	fixtures = seedFixtures();
});

test.describe('renders without PHP errors', () => {
	// Logged in throughout: logged-out visitors get a 403 on every FAQ
	// surface, which would render the error assertions meaningless.
	test.beforeEach(async ({ page }) => {
		await loginAsAdmin(page);
	});

	test('on the single FAQ page', async ({ page }) => {
		await page.goto(fixtures.faqUrl);
		await expectNoPhpErrors(page);
	});

	test('on the FAQs archive', async ({ page }) => {
		await page.goto('/?post_type=soli_faq');
		await expectNoPhpErrors(page);
	});

	test('on a page with the FAQs query loop', async ({ page }) => {
		await page.goto(fixtures.pageUrl);
		await expect(page.locator('body')).toContainText('Geheime FAQ voor leden');
		await expectNoPhpErrors(page);
	});

	test('on a page with the FAQ search block, while searching', async ({ page }) => {
		const sep = fixtures.searchPageUrl.includes('?') ? '&' : '?';
		await page.goto(`${fixtures.searchPageUrl}${sep}faq_search=feest&faq_topic=activiteiten`);
		await expect(page.locator('.soli-faq-search__result').first()).toBeVisible();
		await expectNoPhpErrors(page);
	});

	test('in the wp-admin list table', async ({ page }) => {
		await page.goto('/wp-admin/edit.php?post_type=soli_faq');
		await expectNoPhpErrors(page);
	});

	test('in the block editor for a FAQ', async ({ page }) => {
		await page.goto(`/wp-admin/post.php?post=${fixtures.faqId}&action=edit`);
		await expectNoPhpErrors(page);
	});
});
