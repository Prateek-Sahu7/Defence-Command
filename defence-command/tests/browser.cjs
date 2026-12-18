const assert = require('node:assert/strict');
const { once } = require('node:events');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { preview } = require('../scripts/preview.cjs');

async function run() {
  const server = preview(0);
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
    page.setDefaultTimeout(6000);

    await page.goto(base);
    const menu = page.getByRole('button', { name: 'Open navigation' });
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    assert.equal(await nav.count(), 0);
    await menu.press('Enter');
    assert.equal(await nav.getByRole('link').count(), 7);
    await page.keyboard.press('Escape');
    assert.equal(await nav.count(), 0);
    assert.ok(await menu.evaluate(element => element === document.activeElement));
    console.log('PASS mobile menu visibility, keyboard operation and returned focus');

    await page.goto(base + '/forces?service=Navy');
    const selected = page.getByRole('tab', { selected: true });
    assert.equal(await selected.textContent(), 'Indian Navy');
    await selected.press('ArrowRight');
    assert.equal(await selected.textContent(), 'Indian Air Force');
    assert.ok(await selected.evaluate(element => element === document.activeElement));
    assert.equal(await page.getByRole('tabpanel').count(), 1);
    console.log('PASS service deep link, arrow-key tabs and panel visibility');

    await page.goto(base + '/equipment');
    const search = page.getByRole('searchbox', { name: 'Search platforms' });
    await search.fill('Tejas');
    assert.equal(await page.locator('.equipment-card:visible').count(), 1);
    await page.getByRole('button', { name: 'View public overview for Tejas' }).click();
    const dialog = page.getByRole('dialog', { name: 'Tejas' });
    await dialog.waitFor();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    assert.ok(await dialog.evaluate(element => element.contains(document.activeElement)));
    await page.keyboard.press('Escape');

    const globalSearch = page.getByRole('button', { name: 'Search Defence Command' });
    await globalSearch.click();
    await page.getByRole('searchbox', { name: 'Search topics' }).fill('Navy');
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.ok(await globalSearch.evaluate(element => element === document.activeElement));
    console.log('PASS equipment filter, dialog focus and Escape from a populated search field');

    const noScript = await browser.newContext({ javaScriptEnabled: false });
    const staticPage = await noScript.newPage();
    await staticPage.goto(base + '/ranks.html');
    assert.equal(await staticPage.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link').count(), 7);
    assert.equal(await staticPage.locator('.rank-card:visible').count(), 27);
    await staticPage.getByText('Open note', { exact: true }).first().click();
    assert.equal(await staticPage.locator('details[open]').count(), 1);
    console.log('PASS static navigation, rank catalogue and native disclosure');
  } finally {
    await browser?.close();
    server.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
