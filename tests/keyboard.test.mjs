import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, PHONE, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

const first = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('casamea-plan')).items[0]);
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a} în loc de ${b}`);
const focusedIs = (page, selector) => page.evaluate((sel) => document.activeElement.matches(sel), selector);

test('Tab ajunge la piesele de pe plan; piesa cu focus e cea aleasă și are nume', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.focus('#btnPlan3d');
  let reached = false;
  for (let i = 0; i < 40 && !reached; i++) { await page.keyboard.press('Tab'); reached = await focusedIs(page, '#planStage .pitem'); }
  assert.ok(reached, 'Tab a ajuns la o piesă');
  assert.equal(await focusedIs(page, '.pitem.selected'), true);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Lounge sofa, 1.86 × 0.78 m');
  assert.equal(await page.isVisible('#selBar'), true);
  await context.close();
});

test('săgețile mută piesa cu 5 cm, iar cu Shift cu 25 cm', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.focus('#planStage .pitem >> nth=0');
  await page.keyboard.press('ArrowRight'); // ca să existe o salvare de la care pornim
  const start = await first(page);
  await page.waitForTimeout(450);
  await page.keyboard.press('ArrowRight');
  near((await first(page)).u, start.u + 0.05 / 12, 'dreapta 5 cm pe un plan de 12 m');
  await page.keyboard.press('Shift+ArrowDown');
  near((await first(page)).v, start.v + 0.25 / 8, 'jos 25 cm pe un plan de 8 m');
  await page.keyboard.press('ArrowLeft');
  near((await first(page)).u, start.u, 'stânga 5 cm');
  await context.close();
});

test('R rotește piesa cu focus și focusul rămâne pe ea; Delete o șterge și focusul rămâne pe plan', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.focus('#planStage .pitem >> nth=0');
  const before = await page.locator('#planStage .pitem').count();
  await page.keyboard.press('r');
  near((await first(page)).rot % (Math.PI * 2), (Math.PI + Math.PI / 2) % (Math.PI * 2), 'rotire cu 90°');
  assert.equal(await focusedIs(page, '.pitem.selected'), true);
  await page.keyboard.press('Delete');
  assert.equal(await page.locator('#planStage .pitem').count(), before - 1);
  assert.equal(await focusedIs(page, '#planStage'), true);
  await context.close();
});

test('zece mutări repezi din săgeți se anulează dintr-un singur pas', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const start = (await page.evaluate(() => JSON.parse(localStorage.getItem('casamea-plan') || 'null')))?.items?.[0]
    ?? { u: 330 / 1200 };
  await page.focus('#planStage .pitem >> nth=0');
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  near((await first(page)).u, start.u + 10 * 0.05 / 12, 'zece pași');
  await page.click('.view.active .undo-btn');
  near((await first(page)).u, start.u, 'înapoi dintr-un pas');
  assert.equal(await page.$eval('.view.active .undo-btn', (b) => b.disabled), true);
  await context.close();
});

test('modul poză: săgețile mută piesa aleasă, dar nu și când focusul e în câmpul de culoare', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.click('.tab[data-mode="foto"]');
  await page.click('#items .cat-item >> nth=0');
  const item = () => page.evaluate(() => JSON.parse(localStorage.getItem('casamea-2d')).items[0]);
  const start = await item();
  await page.focus('#stage .item');
  assert.equal(await page.getAttribute('#stage .item', 'aria-label'), 'Sofa');
  await page.keyboard.press('ArrowLeft');
  near((await item()).x, start.x - 1, 'stânga 1%');
  await page.keyboard.press('Shift+ArrowUp');
  near((await item()).y, start.y - 5, 'sus 5%');
  await page.focus('#colorPick');
  await page.keyboard.press('ArrowRight');
  near((await item()).x, start.x - 1, 'săgeata din câmpul de culoare nu mută piesa');
  await context.close();
});

test('telefon: cu panoul de mobilă deschis, Tab rămâne în panou', async () => {
  const { context, page } = await openApp(browser, server.url, PHONE);
  await page.click('#btnCatalog');
  const outside = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const where = await page.evaluate(() => { const a = document.activeElement; return a === document.body || a.closest('#catalogSheet') ? null : a.id || a.className || a.tagName; });
    if (where) outside.push(where);
  }
  assert.deepEqual(outside, []);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.querySelector('header').inert), false, 'restul paginii redevine activ');
  await context.close();
});
