import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, inViewport, PHONE, SMALL, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

const pieces = (page) => page.locator('#planStage .pitem').count();
const toastText = (page) => page.evaluate(() => { const t = document.querySelector('#toast'); return t.hidden ? null : t.textContent; });
const sheetOpen = (page) => page.isVisible('#catalogSheet');
const expanded = (page) => page.getAttribute('#btnCatalog', 'aria-expanded');

// Un plan încărcat de om, fără scară setată încă.
const PLAN_WITHOUT_SCALE = { 'casamea-plan': { img: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  natW: 1200, natH: 800, mpp: null, walls: [], openings: [], items: [], isDemo: false } };

test('telefon: la deschidere se vede planul, iar lista de mobilă stă sub butonul „Add furniture"', async () => {
  const { context, page } = await openApp(browser, server.url);
  assert.equal(await page.isVisible('#btnCatalog'), true);
  assert.equal(await expanded(page), 'false');
  assert.equal(await sheetOpen(page), false);
  const planTop = await page.$eval('#planWrap', (el) => el.getBoundingClientRect().top);
  assert.ok(planTop < 844 - 150, `planul începe la ${Math.round(planTop)}px`);
  await context.close();
});

test('telefon: butonul deschide panoul și mută focusul în el', async () => {
  const { context, page } = await openApp(browser, server.url);
  await page.click('#btnCatalog');
  assert.equal(await sheetOpen(page), true);
  assert.equal(await expanded(page), 'true');
  assert.equal(await page.evaluate(() => !!document.activeElement.closest('#catalogSheet')), true);
  assert.ok(await page.locator('#items .cat-item').count() > 10);
  await context.close();
});

for (const [name, device] of [['390×844', PHONE], ['320×640', SMALL]]) {
  test(`telefon ${name}: piesa aleasă apare pe plan, în fața ta, cu un mesaj scurt`, async () => {
    const { context, page } = await openApp(browser, server.url, device);
    const before = await pieces(page);
    await page.click('#btnCatalog');
    await page.click('#items .cat-item >> nth=0');
    await page.waitForTimeout(900); // derularea lină spre piesă
    assert.equal(await sheetOpen(page), false);
    assert.equal(await expanded(page), 'false');
    assert.equal(await pieces(page), before + 1);
    assert.equal(await toastText(page), 'Lounge sofa added');
    assert.equal(await inViewport(page, '#planStage .pitem.selected'), true, 'piesa nouă e în zona vizibilă');
    // mesajul scurt stă jos; piesa nu trebuie să ajungă sub el
    const gap = await page.evaluate(() => document.querySelector('#toast').getBoundingClientRect().top - document.querySelector('#planStage .pitem.selected').getBoundingClientRect().bottom);
    assert.ok(gap > 0, `piesa e acoperită de mesaj (${Math.round(gap)}px)`);
    await context.close();
  });
}

test('telefon: panoul se închide cu „Close", cu Esc și la apăsarea pe fundal; focusul revine pe buton', async () => {
  const { context, page } = await openApp(browser, server.url);
  const focusOnButton = () => page.evaluate(() => document.activeElement.id === 'btnCatalog');
  await page.click('#btnCatalog');
  await page.click('#catalogClose');
  assert.equal(await sheetOpen(page), false);
  assert.equal(await focusOnButton(), true);
  await page.click('#btnCatalog');
  await page.keyboard.press('Escape');
  assert.equal(await sheetOpen(page), false);
  assert.equal(await focusOnButton(), true);
  await page.click('#btnCatalog');
  await page.click('#catalogBackdrop', { position: { x: 20, y: 20 } });
  assert.equal(await sheetOpen(page), false);
  await context.close();
});

test('telefon: Esc închide panoul fără să oprească unealta de desenat pereți', async () => {
  const { context, page } = await openApp(browser, server.url);
  await page.click('#toolWall');
  await page.click('#btnCatalog');
  await page.keyboard.press('Escape');
  assert.equal(await sheetOpen(page), false);
  assert.match(await page.getAttribute('#toolWall', 'class'), /\bactive\b/);
  await context.close();
});

test('telefon, modul poză: piesa se adaugă pe poză, cu mesaj', async () => {
  const { context, page } = await openApp(browser, server.url);
  await page.click('.tab[data-mode="foto"]');
  await page.click('#btnCatalog');
  await page.click('#items .cat-item >> nth=0');
  await page.waitForTimeout(400);
  assert.equal(await sheetOpen(page), false);
  assert.equal(await page.locator('#stage .item').count(), 1);
  assert.equal(await toastText(page), 'Sofa added');
  await context.close();
});

test('telefon: schimbarea modului închide panoul', async () => {
  const { context, page } = await openApp(browser, server.url);
  await page.click('#btnCatalog');
  await page.evaluate(() => document.querySelector('.tab[data-mode="foto"]').click());
  assert.equal(await sheetOpen(page), false);
  assert.equal(await expanded(page), 'false');
  await context.close();
});

test('telefon, plan fără scară: panoul se închide și mesajul cere scara, nu spune „added"', async () => {
  const { context, page } = await openApp(browser, server.url, PHONE, PLAN_WITHOUT_SCALE);
  await page.click('#btnCatalog');
  await page.click('#items .cat-item >> nth=0');
  await page.waitForTimeout(400);
  assert.equal(await sheetOpen(page), false);
  assert.equal(await toastText(page), 'Set the floor plan scale first.');
  assert.equal(await pieces(page), 0);
  await context.close();
});

test('fereastra lărgită cu panoul deschis: catalogul revine în coloana din stânga, fără fundal întunecat', async () => {
  const { context, page } = await openApp(browser, server.url);
  await page.click('#btnCatalog');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(300);
  assert.equal(await page.isVisible('#catalogBackdrop'), false);
  assert.equal(await page.isVisible('#btnCatalog'), false);
  assert.equal(await page.isVisible('#items .cat-item >> nth=0'), true);
  assert.ok(await page.$eval('#catalog', (el) => el.getBoundingClientRect().right) < 300);
  await context.close();
});

test('textul de ajutor pomenește stânga doar acolo unde catalogul chiar e în stânga', async () => {
  const phone = await openApp(browser, server.url);
  const onPhone = await phone.page.textContent('#planHint');
  assert.doesNotMatch(onPhone, /from the left/);
  assert.match(onPhone, /Add furniture/);
  await phone.context.close();
  const desk = await openApp(browser, server.url, DESKTOP);
  assert.match(await desk.page.textContent('#planHint'), /add furniture from the left/);
  await desk.context.close();
});

test('calculator: nimic nu se schimbă — fără buton nou, catalogul în stânga, fără mesaj la adăugare', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  assert.equal(await page.isVisible('#btnCatalog'), false);
  assert.equal(await page.isVisible('#catalogClose'), false);
  const before = await pieces(page);
  await page.click('#items .cat-item >> nth=0');
  await page.waitForTimeout(300);
  assert.equal(await pieces(page), before + 1);
  assert.equal(await toastText(page), null);
  await context.close();
});
