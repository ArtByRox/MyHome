import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, launchBrowser, openApp, DESKTOP } from './helpers.mjs';

let server, browser;

before(async () => { server = await startServer(); browser = await launchBrowser(); });
after(async () => { await browser?.close(); await server?.close(); });

const plan = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('casamea-plan')));
const pieces = (page) => page.locator('#planStage .pitem').count();
const canUndo = (page) => page.$eval('.view.active .undo-btn', (b) => !b.disabled);
const undo = (page) => page.click('.view.active .undo-btn');
// locul și rotirea fiecărei piese de pe plan, cum le vede omul
const layout = (page) => page.$$eval('#planStage .pitem', (list) => list.map((e) => [e.title, e.style.left, e.style.top, e.style.transform]).sort());
// apasă pe plan la o fracțiune din lățime și înălțime
async function tapPlan(page, u, v) {
  const box = await page.$eval('#planStage', (el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
  await page.mouse.click(box.x + box.w * u, box.y + box.h * v);
}

test('la început nu e nimic de anulat', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  assert.equal(await canUndo(page), false);
  await context.close();
});

test('o piesă adăugată dispare la Undo', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const start = await layout(page);
  await page.click('#items .cat-item >> nth=0');
  assert.equal((await layout(page)).length, start.length + 1);
  assert.equal(await canUndo(page), true);
  await undo(page);
  assert.deepEqual(await layout(page), start);
  assert.equal(await canUndo(page), false);
  await context.close();
});

test('o piesă ștearsă revine la locul și rotirea ei, iar pereții și ușile rămân', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.click('#planStage .pitem >> nth=0');
  await page.click('#btnRotatePlan');
  await page.waitForTimeout(450);
  const start = await layout(page);
  await page.click('#planStage .pitem >> nth=0');
  await page.click('#btnDeletePlan');
  assert.equal((await layout(page)).length, start.length - 1);
  await undo(page);
  assert.deepEqual(await layout(page), start);
  const saved = await plan(page);
  assert.equal(saved.walls.length, 8);
  assert.equal(saved.openings.length, 4);
  await context.close();
});

test('o piesă mutată cu mouse-ul se întoarce la Undo', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const start = await layout(page);
  const box = await page.$eval('#planStage .pitem >> nth=7', (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  await page.mouse.move(box.x + 60, box.y + 40, { steps: 5 });
  await page.mouse.up();
  assert.notDeepEqual(await layout(page), start);
  await undo(page);
  assert.deepEqual(await layout(page), start);
  await context.close();
});

test('perete nou, ușă și perete șters: fiecare se anulează pe rând', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.click('#toolWall');
  await tapPlan(page, 0.2, 0.3);
  await tapPlan(page, 0.4, 0.3);
  await page.keyboard.press('Escape');
  assert.equal((await plan(page)).walls.length, 9);
  await page.click('#toolDoor');
  await tapPlan(page, 0.3, 0.3);
  assert.equal((await plan(page)).openings.length, 5);
  await page.click('#toolErase');
  await tapPlan(page, 0.3, 0.3);
  let saved = await plan(page);
  assert.deepEqual([saved.walls.length, saved.openings.length], [8, 4]);
  await page.keyboard.press('Escape');
  await undo(page);
  saved = await plan(page);
  assert.deepEqual([saved.walls.length, saved.openings.length], [9, 5], 'peretele șters revine cu ușa lui');
  await undo(page);
  assert.equal((await plan(page)).openings.length, 4);
  await undo(page);
  assert.equal((await plan(page)).walls.length, 8);
  assert.equal(await canUndo(page), false);
  await context.close();
});

test('Ctrl+Z anulează ultima schimbare', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const count = await pieces(page);
  await page.click('#items .cat-item >> nth=0');
  await page.keyboard.press('Control+z');
  assert.equal(await pieces(page), count);
  await context.close();
});

test('starea anulată e cea păstrată după reîncărcarea paginii', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  const count = await pieces(page);
  await page.click('#items .cat-item >> nth=0');
  await page.click('#items .cat-item >> nth=1');
  await undo(page);
  await page.reload();
  await page.waitForSelector('#planStage .pitem');
  assert.equal(await pieces(page), count + 1);
  assert.equal(await canUndo(page), false, 'istoricul nu se păstrează după reîncărcare');
  await context.close();
});

test('modul poză: adăugare, culoare și ștergere se anulează pe rând', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.click('.tab[data-mode="foto"]');
  const items = () => page.$$eval('#stage .item img', (list) => list.map((i) => i.src.length));
  const colour = () => page.inputValue('#colorPick');
  await page.click('#items .cat-item >> nth=0');
  const original = await colour();
  await page.waitForTimeout(450);
  await page.fill('#colorPick', '#ff0000');
  await page.waitForTimeout(450);
  await page.click('#btnDelete2d');
  assert.equal((await items()).length, 0);
  await undo(page);
  assert.equal((await items()).length, 1);
  await page.click('#stage .item');
  assert.equal(await colour(), '#ff0000');
  await undo(page);
  await page.click('#stage .item');
  assert.equal(await colour(), original);
  await undo(page);
  assert.equal((await items()).length, 0);
  assert.equal(await canUndo(page), false);
  await context.close();
});

test('un plan nou încărcat golește istoricul', async () => {
  const { context, page } = await openApp(browser, server.url, DESKTOP);
  await page.click('#items .cat-item >> nth=0');
  assert.equal(await canUndo(page), true);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.setInputFiles('#planInput', { name: 'plan.png', mimeType: 'image/png', buffer: png });
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('casamea-plan') || '{}').isDemo === false);
  assert.equal(await canUndo(page), false);
  await context.close();
});
