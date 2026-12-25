import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, unreadable, PHONE, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

// emoji și semne folosite ca pictograme
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{21A9}-\u{21AA}\u{21B6}\u{21BB}\u{27F3}\u{2194}\u{FE0F}]/u;

for (const [name, device] of [['telefon', PHONE], ['calculator', DESKTOP]]) {
  test(`${name}: tot textul se poate citi, în cele trei moduri`, async () => {
    const { context, page } = await openApp(browser, server.url, device);
    assert.deepEqual(await unreadable(page), [], 'plan');
    await page.click('#toolWall');
    assert.deepEqual(await unreadable(page), [], 'plan, unealtă pornită');
    if (device === PHONE) { await page.click('#btnCatalog'); assert.deepEqual(await unreadable(page), [], 'panoul de mobilă'); await page.click('#catalogClose'); }
    await page.click('.tab[data-mode="foto"]');
    assert.deepEqual(await unreadable(page), [], 'poză');
    await page.click('.tab[data-mode="3d"]');
    await page.waitForTimeout(500);
    assert.deepEqual(await unreadable(page), [], '3D');
    await context.close();
  });
}

test('niciun emoji în pagină: butoane, siglă, texte de ajutor', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const texts = [];
  const grab = async (where) => texts.push([where, await page.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[title]')].map((e) => e.title).join(' '))]);
  await grab('plan');
  for (const tool of ['#toolScale', '#toolWall', '#toolDoor', '#toolWindow', '#toolErase']) { await page.click(tool); await grab(tool); }
  await page.click('.tab[data-mode="foto"]'); await grab('poză');
  await page.click('.tab[data-mode="3d"]'); await page.waitForTimeout(400); await grab('3D');
  for (const [where, text] of texts) assert.doesNotMatch(text, EMOJI, where);
  await context.close();
});

test('mesajele din cod nu au emoji', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const source = await page.evaluate(() => fetch('app.js').then((r) => r.text()));
  const lines = source.split('\n').filter((l) => !l.trim().startsWith('//')).map((l) => l.replace(/\/\/.*$/, ''));
  const bad = lines.filter((l) => EMOJI.test(l)).map((l) => l.trim().slice(0, 70));
  assert.deepEqual(bad, []);
  await context.close();
});

test('fiecare buton cu text are pictogramă desenată, iar pagina are descriere și pictogramă proprie', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const without = await page.evaluate(() => [...document.querySelectorAll('.toolbar .btn, #selBar .btn, #btnCatalog')]
    .filter((b) => !b.querySelector('svg')).map((b) => b.id || b.textContent.trim()));
  assert.deepEqual(without, []);
  assert.ok(await page.locator('.logo svg').count() > 0, 'sigla are pictogramă');
  assert.ok((await page.getAttribute('meta[name="description"]', 'content')).length > 40);
  assert.match(await page.getAttribute('link[rel="icon"]', 'href'), /^data:image\/svg\+xml/);
  await context.close();
});
