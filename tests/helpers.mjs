// Ajutoare pentru teste: servește aplicația din depozit și o deschide în Chrome.
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
export const SMALL = { viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
export const DESKTOP = { viewport: { width: 1280, height: 800 } };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };

export async function startServer(root = ROOT) {
  const server = http.createServer(async (req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(root, rel.endsWith('/') ? rel + 'index.html' : rel);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    try {
      const body = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end('not found'); }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => server.close(r)) };
}

export function launchBrowser() {
  // swiftshader: vederea 3D merge și pe un calculator fără placă video
  return chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
}

// Deschide aplicația și așteaptă catalogul. Motorul 3D și cititorul de PDF vin de pe internet;
// în teste cererile acelea sunt oprite, ca testele să nu depindă de rețea.
// `saved` pune dinainte proiecte în localStorage (chei: casamea-plan, casamea-2d, casamea-3d).
// `with3D: true` servește motorul 3D din node_modules (aceeași versiune ca pe CDN), pentru testele vederii 3D.
export async function openApp(browser, url, device = PHONE, saved = null, { with3D = false } = {}) {
  const context = await browser.newContext(device);
  await context.route(/cdn\.jsdelivr\.net/, async (route) => {
    const m = /three@0\.170\.0\/([^?]+)/.exec(route.request().url());
    if (!with3D || !m) return route.abort();
    try { await route.fulfill({ body: await fs.readFile(path.join(ROOT, 'node_modules/three', m[1])), contentType: 'text/javascript' }); }
    catch { await route.fulfill({ status: 404, body: '' }); }
  });
  if (saved) await context.addInitScript((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, JSON.stringify(v)); }, saved);
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForSelector('#items .cat-item', { state: 'attached' });
  await page.waitForFunction(() => document.querySelectorAll('#planStage .pitem').length > 0 || localStorage.getItem('casamea-plan'));
  return { context, page };
}

export const overflow = (page) => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));

// E elementul (măcar în parte) în zona vizibilă a ecranului?
export const inViewport = (page, selector) => page.evaluate((sel) => {
  const el = [...document.querySelectorAll(sel)].at(-1);
  if (!el) return false;
  const b = el.getBoundingClientRect();
  return b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= window.innerHeight && b.left >= 0 && b.right <= window.innerWidth;
}, selector);

// Butoane, file, câmpuri și legături-buton vizibile, mai scunde de 44 px. Bifele se judecă după eticheta lor.
export const smallTargets = (page) => page.evaluate(() => {
  const found = [];
  for (const el of document.querySelectorAll('button, a.btn, label.btn, input:not([type=hidden]):not([type=file]), select, textarea')) {
    const target = el.type === 'checkbox' ? el.closest('label') || el : el;
    const box = target.getBoundingClientRect();
    if (box.width > 0 && box.height > 0 && box.height < 44) found.push({ what: (el.id || el.className || el.textContent.trim()).toString().slice(0, 24), height: Math.round(box.height) });
  }
  return found;
});

// Textele vizibile prea mici (sub 12 px) sau cu contrast sub 4,5:1 (3:1 pentru text mare) față de fundalul lor.
// Butoanele stinse și ce e în ele nu se numără.
export const unreadable = (page) => page.evaluate(() => {
  const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const background = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > 0) layers.push(c); if (c.a === 1) break; }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (const layer of layers.reverse()) bg = over(layer, bg);
    return bg;
  };
  const found = [];
  for (const el of document.querySelectorAll('body *')) {
    if (['SCRIPT', 'STYLE', 'OPTION', 'CANVAS'].includes(el.tagName) || el.closest(':disabled, svg, #planStage, #stage')) continue;
    const box = el.getBoundingClientRect(), style = getComputedStyle(el);
    if (!box.width || !box.height || style.visibility === 'hidden') continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    if (!own) continue;
    const size = parseFloat(style.fontSize), bg = background(el), r = ratio(over(parse(style.color), bg), bg);
    const need = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
    if (size < 12 || r < need) found.push({ text: own.slice(0, 32), size, ratio: Math.round(r * 100) / 100 });
  }
  return found;
});
