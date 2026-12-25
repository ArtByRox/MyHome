import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, overflow, smallTargets, PHONE, SMALL, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

for (const [name, device] of [['390×844', PHONE], ['320×640', SMALL]]) {
  test(`telefon ${name}: tot ce se atinge are cel puțin 44 px și nimic nu iese din lățime, în toate modurile`, async () => {
    const { context, page } = await openApp(browser, server.url, device);
    const check = async (where) => {
      assert.deepEqual(await smallTargets(page), [], where);
      assert.equal(await overflow(page), 0, where);
    };
    await check('plan');
    await page.click('#btnCatalog');
    await check('plan, panou deschis');
    await page.click('#catalogClose');
    await page.click('#toolScale');
    await page.click('#planStage', { position: { x: 40, y: 40 } });
    await page.click('#planStage', { position: { x: 160, y: 40 } });
    await check('plan, formularul de scară');
    await page.click('#scaleCancel');
    await page.click('.tab[data-mode="foto"]');
    await check('poză');
    await page.click('.tab[data-mode="3d"]');
    await page.waitForTimeout(600);
    await check('3D');
    await context.close();
  });
}

test('calculator: butoanele au aceeași mărime ca înainte', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const heights = await page.evaluate(() => ({
    btn: Math.round(document.querySelector('#toolScale').getBoundingClientRect().height),
    tab: Math.round(document.querySelector('.tab').getBoundingClientRect().height),
    chip: Math.round(document.querySelector('.cat-tabs button').getBoundingClientRect().height),
  }));
  assert.deepEqual(heights, { btn: 35, tab: 33, chip: 27 });
  await context.close();
});
