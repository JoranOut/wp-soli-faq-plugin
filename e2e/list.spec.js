const { test, expect } = require('@playwright/test');
const { seedFixtures, loginAsAdmin, expectNoPhpErrors } = require('./helpers');

const VOLUNTEER = 'Hoe kan ik mij inzetten voor de vereniging?';
const PARTY = 'Hoe organiseer ik een feestje of borrel voor mijn orkest?';

let fixtures;

test.beforeAll(() => {
	fixtures = seedFixtures();
});

test('lists only the FAQs of its topic, the first one open', async ({ page }) => {
	await loginAsAdmin(page);
	await page.goto(fixtures.listPageUrl);

	const items = page.locator('.wp-block-soli-faq-list details');
	await expect(items).toHaveCount(1);
	await expect(items.first().locator('summary')).toHaveText(VOLUNTEER);
	await expect(items.first()).toHaveAttribute('open', '');
	await expect(items.first()).toContainText('Soli draait volledig op vrijwilligers');
	await expect(page.locator('.wp-block-soli-faq-list')).not.toContainText(PARTY);
	await expectNoPhpErrors(page);
});

test('renders nothing for a logged-out visitor when the topic has only members-only FAQs', async ({ page }) => {
	await page.goto(fixtures.listPageUrl);
	await expect(page.locator('h1, .wp-block-post-title').first()).toBeVisible();
	await expect(page.locator('.wp-block-soli-faq-list')).toHaveCount(0);
	expect(await page.content()).not.toContain(VOLUNTEER);
	await expectNoPhpErrors(page);
});
