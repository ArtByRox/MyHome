import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, PHONE, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
// Un plan al omului, cu scară, un perete și o piesă.
const OWN_PLAN = { 'casamea-plan': { img: PIXEL, natW: 1200, natH: 800, mpp: 0.01, walls: [[0.1, 0.1, 0.9, 0.1]], openings: [],
  items: [{ type: 'loungeSofa', u: 0.5, v: 0.5, rot: 0, y: 0 }], isDemo: false } };

const shown = (page, sel) => page.$$eval(sel, (list) => list.filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.id));
const pieces = (page) => page.locator('#planStage .pitem').count();

test('modul plan: butoanele stau în trei grupuri, în ordinea lucrului', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const groups = await page.$$eval('#planView .tool-group', (list) => list.map((g) => [g.getAttribute('aria-label'), [...g.querySelectorAll('.btn')].map((b) => b.id)]));
  assert.deepEqual(groups, [
    ['Plan', ['btnUploadPlan', 'btnAI', 'toolScale']],
    ['Walls', ['toolWall', 'toolDoor', 'toolWindow', 'toolErase']],
    ['Result', ['btnExportPlan', 'btnPlan3d']],
  ]);
  assert.equal(await page.isVisible('#planView .undo-btn'), true);
  assert.equal(await page.locator('#btnUndoWall').count(), 0);
  await context.close();
});

test('un singur buton principal: încărcarea planului pe exemplu, „View in 3D" când omul are planul lui', async () => {
  const demo = await openApp(browser, server.url, DESKTOP);
  assert.deepEqual(await shown(demo.page, '#planView .btn.primary'), ['btnUploadPlan']);
  await demo.context.close();
  const own = await openApp(browser, server.url, DESKTOP, OWN_PLAN);
  assert.deepEqual(await shown(own.page, '#planView .btn.primary'), ['btnPlan3d']);
  await own.context.close();
});

test('acțiunile piesei apar doar când e aleasă o piesă, fără să miște planul', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  assert.equal(await page.isVisible('#selBar'), false);
  const top = () => page.$eval('#planStage', (el) => Math.round(el.getBoundingClientRect().top));
  const before = await top();
  await page.click('#planStage .pitem >> nth=0');
  assert.equal(await page.isVisible('#selBar'), true);
  assert.equal(await page.textContent('#selName'), 'Lounge sofa');
  assert.deepEqual(await shown(page, '#selBar .btn'), ['btnRotatePlan', 'btnDeletePlan']);
  assert.equal(await top(), before);
  await page.click('#planStage', { position: { x: 12, y: 12 } });
  assert.equal(await page.isVisible('#selBar'), false);
  await context.close();
});

test('rotirea și ștergerea din bară lucrează pe piesa aleasă', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const count = await pieces(page);
  await page.click('#planStage .pitem >> nth=0');
  const turned = () => page.$eval('#planStage .pitem.selected', (el) => el.style.transform);
  const start = await turned();
  await page.click('#btnRotatePlan');
  assert.notEqual(await turned(), start);
  await page.click('#btnDeletePlan');
  assert.equal(await pieces(page), count - 1);
  assert.equal(await page.isVisible('#selBar'), false);
  await context.close();
});

test('modul poză: bara are întoarcerea, aducerea în față, ștergerea și culoarea piesei', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.click('.tab[data-mode="foto"]');
  assert.equal(await page.isVisible('#selBar'), false);
  await page.click('#items .cat-item >> nth=0');
  assert.equal(await page.textContent('#selName'), 'Sofa');
  assert.deepEqual(await shown(page, '#selBar .btn'), ['btnFlip2d', 'btnFront2d', 'btnDelete2d']);
  assert.equal(await page.isVisible('#colorPick'), true);
  await page.fill('#colorPick', '#ff0000');
  assert.match(await page.getAttribute('#stage .item.selected img', 'src'), /ff0000/i);
  assert.equal(await page.locator('#catalog .color-row').count(), 0);
  await context.close();
});

test('telefon: butoanele din modul plan ocupă mai puțin loc decât înainte', async () => {
  const { context, page } = await openApp(browser, server.url, PHONE);
  const height = await page.$eval('#planView .toolbar', (el) => Math.round(el.getBoundingClientRect().height));
  assert.ok(height <= 200, `bara are ${height}px (înainte: 252)`);
  await context.close();
});

test('telefon: mesajul scurt nu e acoperit de bara piesei alese', async () => {
  const { context, page } = await openApp(browser, server.url, PHONE);
  await page.click('#btnCatalog');
  await page.click('#items .cat-item >> nth=0');
  await page.waitForTimeout(900);
  const boxes = await page.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { toast: r('#toast'), bar: r('#selBar'), vh: innerHeight }; });
  assert.ok(boxes.bar.height > 0 && boxes.bar.bottom <= boxes.vh, 'bara se vede în ecran');
  assert.ok(boxes.toast.bottom <= boxes.bar.top, `mesajul (${Math.round(boxes.toast.bottom)}) e deasupra barei (${Math.round(boxes.bar.top)})`);
  await context.close();
});

test('la trecerea în 3D, bara piesei alese pe poză dispare imediat, nu rămâne cât se încarcă vederea', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  // motorul 3D nu răspunde deloc: vederea rămâne la „Loading 3D view…"
  await context.route(/cdn\.jsdelivr\.net/, () => {});
  await page.click('.tab[data-mode="foto"]');
  await page.click('#items .cat-item >> nth=0');
  assert.equal(await page.isVisible('#selBar'), true);
  await page.click('.tab[data-mode="3d"]');
  await page.waitForTimeout(300);
  assert.equal(await page.isVisible('#selBar'), false, 'bara piesei de pe poză a rămas pe ecran în 3D');
  await context.close();
});
