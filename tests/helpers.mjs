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
  return chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
}

// Deschide aplicația și așteaptă catalogul. Motorul 3D și cititorul de PDF vin de pe internet;
// în teste cererile acelea sunt oprite, ca testele să nu depindă de rețea.
// `saved` pune dinainte proiecte în localStorage (chei: casamea-plan, casamea-2d, casamea-3d).
export async function openApp(browser, url, device = PHONE, saved = null) {
  const context = await browser.newContext(device);
  await context.route(/cdn\.jsdelivr\.net/, (route) => route.abort());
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
