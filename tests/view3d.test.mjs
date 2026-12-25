import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, PHONE, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

const open3D = async (device, slowModels = 0) => {
  const { context, page } = await openApp(browser, server.url, device, null, { with3D: true });
  if (slowModels) await context.route('**/*.glb', async (route) => { await new Promise((r) => setTimeout(r, slowModels)); await route.continue(); });
  // ține minte tot ce a arătat eticheta de încărcare (pe un calculator lent poate apărea doar o clipă)
  await page.evaluate(() => {
    const el = document.querySelector('#load3d'); window.__loadSeen = [];
    new MutationObserver(() => { if (!el.hidden) window.__loadSeen.push(el.textContent); }).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
  });
  await page.click('.tab[data-mode="3d"]');
  await page.waitForSelector('#canvas3d canvas', { timeout: 30000 });
  return { context, page };
};
// așteaptă până când toată mobila casei e încărcată
const furnished = (page) => page.waitForFunction(() => document.querySelector('#load3d')?.hidden === true && !!document.querySelector('#srcPlan.active'), null, { timeout: 60000 });

// Cât din vedere ocupă casa: cutia pixelilor mai luminoși decât fundalul (pereții deschiși care o înconjoară;
// umbrele de pe jos sunt mai închise și nu se numără), ca fracții din lățime și înălțime.
const houseBox = (page) => page.evaluate(() => {
  const c = document.querySelector('#canvas3d canvas'), t = document.createElement('canvas');
  t.width = c.width; t.height = c.height;
  const g = t.getContext('2d'); g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, t.width, t.height).data, bg = [d[0], d[1], d[2]];
  let x0 = t.width, x1 = -1, y0 = t.height, y1 = -1;
  for (let y = 0; y < t.height; y += 2) for (let x = 0; x < t.width; x += 2) {
    const i = (y * t.width + x) * 4;
    if (d[i] + d[i + 1] + d[i + 2] > bg[0] + bg[1] + bg[2] + 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return { width: (x1 - x0) / t.width, height: (y1 - y0) / t.height, touchesEdge: x0 <= 2 || y0 <= 2 || x1 >= t.width - 4 || y1 >= t.height - 4 };
});

test('cât se încarcă mobila apare „Loading furniture…" cu numărătoare, apoi dispare', async () => {
  const { context, page } = await open3D(DESKTOP, 500);
  await furnished(page);
  const seen = await page.evaluate(() => window.__loadSeen);
  assert.ok(seen.length > 0, 'eticheta de încărcare nu a apărut deloc');
  assert.ok(seen.every((t) => /^Loading furniture… \d+ of \d+$/.test(t)), `text neașteptat: ${seen.join(' | ')}`);
  const counts = seen.map((t) => Number(t.match(/… (\d+) of/)[1]));
  assert.ok(counts.at(-1) > counts[0], `numărătoarea nu înaintează: ${counts.join(',')}`);
  await furnished(page);
  assert.equal(await page.isVisible('#load3d'), false);
  await context.close();
});

test('telefon: casa umple vederea, nu doar o fâșie din ea', async () => {
  const { context, page } = await open3D(PHONE);
  await furnished(page);
  await page.waitForTimeout(1500);
  const box = await houseBox(page);
  assert.ok(box.width >= 0.6, `lățime ${box.width.toFixed(2)}`);
  assert.ok(box.height >= 0.5, `înălțime ${box.height.toFixed(2)} (înainte: 0,36)`);
  assert.equal(box.touchesEdge, false, 'casa încape în vedere');
  await context.close();
});

test('calculator: casa rămâne încadrată', async () => {
  const { context, page } = await open3D(DESKTOP);
  await furnished(page);
  await page.waitForTimeout(1500);
  const box = await houseBox(page);
  assert.ok(box.width >= 0.6, `lățime ${box.width.toFixed(2)}`);
  assert.equal(box.touchesEdge, false, 'casa încape în vedere');
  await context.close();
});

test('3D: o piesă adăugată în casă se anulează cu Undo', async () => {
  const { context, page } = await open3D(DESKTOP);
  await furnished(page);
  const items = () => page.evaluate(() => (JSON.parse(localStorage.getItem('casamea-plan') || 'null')?.items || []).length);
  await page.click('#items .cat-item >> nth=0');
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('casamea-plan') || 'null')?.items || []).length === 19, null, { timeout: 20000 });
  assert.equal(await page.isVisible('#selBar'), true);
  assert.equal(await page.textContent('#selName'), 'Lounge sofa');
  await page.click('.view.active .undo-btn');
  assert.equal(await items(), 18);
  assert.equal(await page.$eval('.view.active .undo-btn', (b) => b.disabled), true);
  await context.close();
});

test('3D, camera simplă: are istoricul ei de anulare', async () => {
  const { context, page } = await open3D(DESKTOP);
  await furnished(page);
  await page.click('#srcRoom');
  const items = () => page.evaluate(() => (JSON.parse(localStorage.getItem('casamea-3d') || 'null')?.items || []).length);
  await page.click('#items .cat-item >> nth=0');
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem('casamea-3d') || 'null')?.items || []).length === 1, null, { timeout: 20000 });
  await page.click('.view.active .undo-btn');
  assert.equal(await items(), 0);
  await context.close();
});

test('pe un dispozitiv fără WebGL, vederea 3D spune de ce e goală', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP, null, { with3D: true });
  // dispozitiv fără grafică 3D: browserul nu dă niciun context WebGL
  await page.evaluate(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/i.test(kind) ? null : real.call(this, kind, ...rest); };
  });
  await page.click('.tab[data-mode="3d"]');
  await page.waitForSelector('#canvas3d .err', { timeout: 30000 });
  assert.match(await page.textContent('#canvas3d .err'), /can't show the 3D view/i);
  assert.equal(await page.locator('#canvas3d canvas').count(), 0);
  assert.equal(await page.locator('#canvas3d .loading').count(), 0);
  // restul aplicației merge mai departe
  await page.click('.tab[data-mode="plan"]');
  assert.ok(await page.locator('#planStage .pitem').count() > 0);
  await context.close();
});
