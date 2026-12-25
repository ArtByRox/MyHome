// =====================================================================
//  CasaMea – aplicație gratuită de design interior (MVP)
//  Totul rulează în browser: nu ai nevoie de server, cont sau plată.
//  Proiectul se salvează automat în browserul vizitatorului (localStorage).
// =====================================================================

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// Face o culoare mai închisă (amt < 0) sau mai deschisă (amt > 0)
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => clamp(v + amt, 0, 255);
  return '#' + ((1 << 24) + (c(n >> 16) << 16) + (c((n >> 8) & 255) << 8) + c(n & 255)).toString(16).slice(1);
}

// ---------------------------------------------------------------------
// 1. CATALOGUL DE MOBILIER
//    vb   = dimensiunea desenului 2D (lățime, înălțime)
//    w2d  = lățimea implicită pe poză, în % din lățimea pozei
//    svg  = desenul 2D (vedere din față), colorat cu culoarea aleasă
//    Ca să adaugi o piesă nouă: copiază un bloc și modifică-l.
// ---------------------------------------------------------------------
const DARK = '#3b2f2a';
const CATALOG = {
  canapea: { name: 'Sofa', color: '#5b7c99', vb: [200, 110], w2d: 34, svg: (c) => `
    <rect x="0" y="38" width="30" height="56" rx="10" fill="${shade(c, -25)}"/>
    <rect x="170" y="38" width="30" height="56" rx="10" fill="${shade(c, -25)}"/>
    <rect x="18" y="8" width="164" height="52" rx="14" fill="${c}"/>
    <rect x="22" y="56" width="156" height="36" rx="8" fill="${shade(c, 18)}"/>
    <rect x="22" y="92" width="8" height="16" fill="${DARK}"/><rect x="170" y="92" width="8" height="16" fill="${DARK}"/>` },
  fotoliu: { name: 'Armchair', color: '#c08a5b', vb: [120, 110], w2d: 16, svg: (c) => `
    <rect x="0" y="38" width="26" height="56" rx="10" fill="${shade(c, -25)}"/>
    <rect x="94" y="38" width="26" height="56" rx="10" fill="${shade(c, -25)}"/>
    <rect x="12" y="6" width="96" height="54" rx="14" fill="${c}"/>
    <rect x="18" y="56" width="84" height="36" rx="8" fill="${shade(c, 18)}"/>
    <rect x="18" y="92" width="7" height="16" fill="${DARK}"/><rect x="95" y="92" width="7" height="16" fill="${DARK}"/>` },
  masa: { name: 'Table', color: '#8a6142', vb: [200, 100], w2d: 26, svg: (c) => `
    <rect x="34" y="22" width="7" height="66" fill="${shade(c, -45)}"/><rect x="159" y="22" width="7" height="66" fill="${shade(c, -45)}"/>
    <rect x="0" y="10" width="200" height="13" rx="3" fill="${c}"/>
    <rect x="10" y="23" width="180" height="8" fill="${shade(c, -20)}"/>
    <rect x="12" y="23" width="10" height="76" fill="${shade(c, -30)}"/><rect x="178" y="23" width="10" height="76" fill="${shade(c, -30)}"/>` },
  scaun: { name: 'Chair', color: '#8a6142', vb: [80, 140], w2d: 7, svg: (c) => `
    <rect x="12" y="0" width="56" height="60" rx="6" fill="${c}"/>
    <rect x="16" y="60" width="6" height="16" fill="${shade(c, -30)}"/><rect x="58" y="60" width="6" height="16" fill="${shade(c, -30)}"/>
    <rect x="4" y="74" width="72" height="12" rx="3" fill="${shade(c, 15)}"/>
    <rect x="8" y="86" width="7" height="54" fill="${shade(c, -30)}"/><rect x="65" y="86" width="7" height="54" fill="${shade(c, -30)}"/>` },
  pat: { name: 'Bed', color: '#7b8f6a', vb: [220, 120], w2d: 38, svg: (c) => `
    <rect x="10" y="0" width="200" height="64" rx="8" fill="${shade(c, -30)}"/>
    <rect x="6" y="44" width="208" height="40" rx="6" fill="#f3efe8"/>
    <ellipse cx="62" cy="50" rx="34" ry="10" fill="#ffffff"/><ellipse cx="158" cy="50" rx="34" ry="10" fill="#ffffff"/>
    <rect x="6" y="62" width="208" height="34" rx="6" fill="${c}"/>
    <rect x="6" y="94" width="208" height="16" rx="3" fill="${shade(c, -45)}"/>
    <rect x="12" y="110" width="8" height="10" fill="${DARK}"/><rect x="200" y="110" width="8" height="10" fill="${DARK}"/>` },
  dulap: { name: 'Wardrobe', color: '#d9cbb5', vb: [120, 200], w2d: 16, svg: (c) => `
    <rect x="0" y="0" width="120" height="192" rx="3" fill="${shade(c, -20)}"/>
    <rect x="6" y="6" width="52" height="180" rx="2" fill="${c}"/><rect x="62" y="6" width="52" height="180" rx="2" fill="${c}"/>
    <rect x="50" y="80" width="4" height="30" rx="2" fill="#8d8d8d"/><rect x="66" y="80" width="4" height="30" rx="2" fill="#8d8d8d"/>
    <rect x="6" y="192" width="10" height="8" fill="${DARK}"/><rect x="104" y="192" width="10" height="8" fill="${DARK}"/>` },
  planta: { name: 'Plant', color: '#c9b8a6', vb: [100, 160], w2d: 8, svg: (c) => `
    <ellipse cx="50" cy="55" rx="22" ry="50" fill="#4f7d3a"/>
    <ellipse cx="28" cy="70" rx="16" ry="40" fill="#5f9145" transform="rotate(-25 28 70)"/>
    <ellipse cx="72" cy="70" rx="16" ry="40" fill="#5f9145" transform="rotate(25 72 70)"/>
    <path d="M24 108 L76 108 L68 158 L32 158 Z" fill="${c}"/>
    <rect x="20" y="104" width="60" height="8" rx="2" fill="${shade(c, -20)}"/>` },
  lampa: { name: 'Floor lamp', color: '#e8d9b0', vb: [80, 200], w2d: 6, svg: (c) => `
    <rect x="38" y="58" width="4" height="132" fill="#444"/>
    <ellipse cx="40" cy="193" rx="22" ry="6" fill="#333"/>
    <path d="M20 8 L60 8 L74 62 L6 62 Z" fill="${c}"/>` },
  covor: { name: 'Rug', color: '#b5643c', vb: [240, 70], w2d: 36, svg: (c) => `
    <ellipse cx="120" cy="35" rx="118" ry="33" fill="${c}"/>
    <ellipse cx="120" cy="35" rx="100" ry="25" fill="none" stroke="${shade(c, 40)}" stroke-width="4"/>` },
  tv: { name: 'TV stand', color: '#f0ebe3', vb: [200, 160], w2d: 26, svg: (c) => `
    <rect x="30" y="0" width="140" height="82" rx="4" fill="#1d1f24"/>
    <rect x="36" y="6" width="128" height="70" fill="#34495e"/>
    <rect x="94" y="82" width="12" height="10" fill="#1d1f24"/>
    <rect x="0" y="92" width="200" height="58" rx="4" fill="${c}"/>
    <line x1="67" y1="98" x2="67" y2="144" stroke="${shade(c, -35)}" stroke-width="2"/>
    <line x1="133" y1="98" x2="133" y2="144" stroke="${shade(c, -35)}" stroke-width="2"/>
    <rect x="8" y="150" width="8" height="10" fill="${DARK}"/><rect x="184" y="150" width="8" height="10" fill="${DARK}"/>` },
};

// Dimensiunile reale (lățime × adâncime, în metri) și desenul văzut de sus, pentru plan.
// Spătarul / tăblia sunt mereu sus, ca în modul 3D.
const TOP = {
  canapea: { size: [2.1, 0.9], svg: (c) => `
    <rect width="210" height="90" rx="8" fill="${shade(c, -25)}"/>
    <rect x="18" y="20" width="86" height="66" rx="5" fill="${shade(c, 18)}"/><rect x="106" y="20" width="86" height="66" rx="5" fill="${shade(c, 18)}"/>` },
  fotoliu: { size: [0.85, 0.85], svg: (c) => `
    <rect width="85" height="85" rx="10" fill="${shade(c, -25)}"/>
    <rect x="17" y="18" width="51" height="63" rx="5" fill="${shade(c, 18)}"/>` },
  masa: { size: [1.6, 0.9], svg: (c) => `
    <rect width="160" height="90" rx="4" fill="${c}"/><rect x="6" y="6" width="148" height="78" rx="3" fill="none" stroke="${shade(c, 30)}" stroke-width="2"/>` },
  scaun: { size: [0.45, 0.45], svg: (c) => `
    <rect y="4" width="45" height="41" rx="5" fill="${shade(c, 15)}"/><rect width="45" height="7" rx="2" fill="${c}"/>` },
  pat: { size: [1.6, 2.0], svg: (c) => `
    <rect width="160" height="200" rx="4" fill="${shade(c, -30)}"/><rect x="4" y="8" width="152" height="188" rx="4" fill="#f3efe8"/>
    <rect x="14" y="16" width="58" height="30" rx="8" fill="#fff" stroke="#ddd"/><rect x="88" y="16" width="58" height="30" rx="8" fill="#fff" stroke="#ddd"/>
    <rect x="4" y="70" width="152" height="126" rx="4" fill="${c}"/>` },
  dulap: { size: [1.2, 0.6], svg: (c) => `
    <rect width="120" height="60" fill="${c}" stroke="${shade(c, -40)}" stroke-width="3"/><line x1="60" y1="0" x2="60" y2="60" stroke="${shade(c, -40)}" stroke-width="2"/>` },
  planta: { size: [0.6, 0.6], svg: () => `
    <circle cx="30" cy="30" r="29" fill="#4f7d3a"/><circle cx="22" cy="24" r="12" fill="#5f9145"/><circle cx="38" cy="36" r="10" fill="#5f9145"/>` },
  lampa: { size: [0.5, 0.5], svg: (c) => `
    <circle cx="25" cy="25" r="24" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/><circle cx="25" cy="25" r="5" fill="#444"/>` },
  covor: { size: [2.0, 1.4], svg: (c) => `
    <rect width="200" height="140" rx="8" fill="${c}" opacity=".85"/><rect x="12" y="12" width="176" height="116" rx="6" fill="none" stroke="${shade(c, 40)}" stroke-width="4"/>` },
  tv: { size: [1.6, 0.4], svg: (c) => `
    <rect width="160" height="40" rx="3" fill="${c}" stroke="${shade(c, -40)}" stroke-width="2"/><rect x="25" y="8" width="110" height="6" fill="#1d1f24"/>` },
};

// Catalogul 3D (Kenney Furniture Kit, CC0): dimensiuni reale, iconițe văzute de sus și miniaturi.
// Se încarcă din assets/kenney-furniture/catalog.json la pornire.
const KIT = 'assets/kenney-furniture/';
let KC = null;                                   // { scale, categories: [[nume, [tipuri]]], items: { tip: { name, size:[l,a,h], wallY?, onTop?, flat? } } }
const kSize = (type) => KC.items[type]?.size || [0.5, 0.5, 0.5];
const kName = (type) => KC.items[type]?.name || type;
const kTop = (type) => KIT + 'top/' + type + '.png';
// tipurile vechi (desenate în SVG) devin piese Kenney
const OLD_TYPES = { canapea: 'loungeSofa', fotoliu: 'loungeChair', masa: 'table', scaun: 'chairCushion', pat: 'bedDouble',
  dulap: 'bookcaseClosedDoors', planta: 'pottedPlant', lampa: 'lampRoundFloor', covor: 'rugRectangle', tv: 'cabinetTelevision' };
function migrateItems(list) {
  return (list || []).map((it) => ({ ...it, type: OLD_TYPES[it.type] || it.type })).filter((it) => KC.items[it.type]);
}

function topURL(type, color) {
  const [w, d] = TOP[type].size;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * 100} ${d * 100}">${TOP[type].svg(color)}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function svgURL(type, color) {
  const d = CATALOG[type];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.vb[0]} ${d.vb[1]}">${d.svg(color)}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function loadImg(src) {
  return new Promise((ok, fail) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = fail;
    im.src = src;
  });
}

// Mesaje scurte în partea de jos a ecranului
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

// Salvare sigură în browser (unele browsere o blochează)
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
function recall(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

// Pune pe un buton pictograma (simbol din index.html) și textul
function setBtn(button, icon, text) {
  button.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-${icon}"/></svg><span class="lbl">${text}</span>`;
}

let mode = 'plan';

// =====================================================================
//  ANULARE (Undo)
//  Trei „documente”: planul (și casa 3D făcută din el), poza și camera simplă 3D.
//  Orice schimbare se termină cu o salvare; la fiecare salvare, starea dinainte
//  intră în stiva documentului. Undo scoate ultima stare din stivă și o repune.
// =====================================================================
const HIST = { plan: { last: null, stack: [], at: 0, shape: '' }, foto: { last: null, stack: [], at: 0, shape: '' }, room: { last: null, stack: [], at: 0, shape: '' } };
const UNDO_STEPS = 30;
const snapshot = {
  plan: () => JSON.stringify({ mpp: P.mpp, isDemo: P.isDemo, walls: P.walls, openings: P.openings, items: P.items }),
  foto: () => JSON.stringify(S2.items),
  room: () => JSON.stringify(S3.items),
};
// câte lucruri are documentul: mutările repezi (săgeți, alegerea culorii) nu schimbă forma și se adună într-un singur pas
const shapeOf = {
  plan: () => `${P.walls.length}/${P.openings.length}/${P.items.length}/${P.mpp}`,
  foto: () => String(S2.items.length),
  room: () => String(S3.items.length),
};
const currentDoc = () => (mode === 'foto' ? 'foto' : mode === 'plan' || S3.source === 'plan' ? 'plan' : 'room');

// Chemată la fiecare salvare a unui document
function remember(doc) {
  const h = HIST[doc], now = snapshot[doc]();
  if (h.last === null) { h.last = now; h.shape = shapeOf[doc](); return; }
  if (now === h.last) return;
  const t = Date.now(), shape = shapeOf[doc]();
  const sameGesture = h.stack.length && t - h.at < 400 && shape === h.shape;
  if (!sameGesture) { h.stack.push(h.last); if (h.stack.length > UNDO_STEPS) h.stack.shift(); }
  h.at = t; h.shape = shape; h.last = now;
  updateUndo();
}
// Pornește istoricul de la starea de acum (la deschidere și la încărcarea unui plan nou)
function resetHistory(doc) {
  const h = HIST[doc];
  h.last = snapshot[doc](); h.shape = shapeOf[doc](); h.stack = [];
  updateUndo();
}
function updateUndo() {
  const empty = !HIST[currentDoc()].stack.length;
  document.querySelectorAll('.undo-btn').forEach((b) => (b.disabled = empty));
}
function undo() {
  const doc = currentDoc(), h = HIST[doc];
  if (!h.stack.length) return;
  h.last = h.stack.pop(); h.shape = '';
  const state = JSON.parse(h.last);
  if (doc === 'plan') {
    Object.assign(P, { mpp: state.mpp, isDemo: state.isDemo, walls: state.walls, openings: state.openings, items: state.items, sel: null, chain: null, hover: null, calib: [] });
    $('#scaleForm').hidden = true;
    renderPlan(); savePlan();
    if (S3.ready && mode === '3d') rebuild3D();
  } else if (doc === 'foto') {
    S2.items = state; S2.sel = null;
    render2D(); save2D();
  } else {
    S3.items = state;
    if (S3.ready) rebuild3D();
    save3D();
  }
  h.shape = shapeOf[doc]();
  updateUndo();
  toast('Last change undone.');
}
document.querySelectorAll('.undo-btn').forEach((b) => (b.onclick = undo));

// Pe telefon (ecran îngust) catalogul e un panou deschis de butonul „Add furniture”.
const phoneQuery = matchMedia('(max-width: 760px)');
const isPhone = () => phoneQuery.matches;
// De unde se adaugă mobila, cum o vede omul pe ecranul lui.
const fromCatalog = () => (isPhone() ? 'with “+ Add furniture”' : 'from the left');

// =====================================================================
// 2. MODUL „PE POZA TA” (2D)
// =====================================================================
const stage = $('#stage');
stage.tabIndex = -1;
const S2 = { photo: null, isDemo: true, items: [], sel: null };

// Desenează o cameră demonstrativă, ca aplicația să meargă și fără poză
function demoRoom() {
  const cv = document.createElement('canvas');
  cv.width = 1600; cv.height = 1000;
  const g = cv.getContext('2d');
  const wall = g.createLinearGradient(0, 0, 0, 640);
  wall.addColorStop(0, '#efeae2'); wall.addColorStop(1, '#e2dacd');
  g.fillStyle = wall; g.fillRect(0, 0, 1600, 640);
  g.fillStyle = '#d8cdbd'; g.fillRect(0, 620, 1600, 20);          // plintă
  g.fillStyle = '#c9a27e'; g.fillRect(0, 640, 1600, 360);         // podea
  g.strokeStyle = 'rgba(90,60,40,.18)'; g.lineWidth = 3;
  for (let x = -800; x < 2400; x += 140) {                         // parchet în perspectivă
    g.beginPath(); g.moveTo(800 + (x - 800) * 0.55, 640); g.lineTo(x, 1000); g.stroke();
  }
  g.fillStyle = '#cfe3ee'; g.fillRect(1020, 120, 340, 380);        // fereastră
  g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.strokeRect(1020, 120, 340, 380);
  g.beginPath(); g.moveTo(1190, 120); g.lineTo(1190, 500); g.stroke();
  return cv.toDataURL('image/jpeg', 0.85);
}

async function setPhoto(url, isDemo) {
  S2.photo = url;
  S2.isDemo = isDemo;
  const im = await loadImg(url);
  stage.style.setProperty('--ratio', (im.naturalWidth / im.naturalHeight).toFixed(4));
  stage.style.backgroundImage = `url(${url})`;
  $('#demoHint').hidden = !isDemo;
}

function save2D() {
  remember('foto');
  const ok = store('casamea-2d', {
    photo: S2.isDemo ? null : S2.photo,
    items: S2.items,
  });
  if (!ok) toast('This photo is too large to save automatically. Your furniture will stay only until you close the page.');
}

function styleItem(el, it) {
  el.style.left = it.x + '%';
  el.style.top = it.y + '%';
  el.style.width = it.w + '%';
  el.style.transform = `translate(-50%, -50%) rotate(${it.rot}deg)`;
}

function render2D() {
  const hadFocus = document.activeElement?.classList.contains('item');
  stage.querySelectorAll('.item').forEach((e) => e.remove());
  for (const it of S2.items) {
    const d = CATALOG[it.type];
    const el = document.createElement('div');
    el.className = 'item';
    el._item = it;
    el.style.aspectRatio = `${d.vb[0]} / ${d.vb[1]}`;
    el.innerHTML = `<img src="${svgURL(it.type, it.color)}" alt="${d.name}" draggable="false"
      style="transform:scaleX(${it.flip ? -1 : 1})"><span class="h-resize"></span><span class="h-rotate"></span>`;
    styleItem(el, it);
    el.addEventListener('pointerdown', (e) => startDrag2D(e, it, el));
    // tastatură: piesa se alege cu Tab și are nume pentru cititoarele de ecran
    el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', d.name);
    el.addEventListener('focus', () => { if (S2.sel !== it) { S2.sel = it; markSelected2D(); } });
    stage.appendChild(el);
  }
  markSelected2D();
  if (hadFocus) (stage.querySelector('.item.selected') || stage).focus({ preventScroll: true });
}

function markSelected2D() {
  stage.querySelectorAll('.item').forEach((el) => el.classList.toggle('selected', el._item === S2.sel));
  updateControls();
}

function startDrag2D(e, it, el) {
  e.stopPropagation();
  e.preventDefault();
  S2.sel = it;
  markSelected2D();
  const r = stage.getBoundingClientRect();
  const cls = e.target.classList;
  const action = cls.contains('h-resize') ? 'resize' : cls.contains('h-rotate') ? 'rotate' : 'move';
  const start = { x: e.clientX, y: e.clientY, ix: it.x, iy: it.y, iw: it.w };
  const cx = r.left + (it.x / 100) * r.width;
  const cy = r.top + (it.y / 100) * r.height;
  el.setPointerCapture(e.pointerId);

  const move = (ev) => {
    if (action === 'move') {
      it.x = clamp(start.ix + ((ev.clientX - start.x) / r.width) * 100, 0, 100);
      it.y = clamp(start.iy + ((ev.clientY - start.y) / r.height) * 100, 0, 100);
    } else if (action === 'resize') {
      const d0 = Math.hypot(start.x - cx, start.y - cy) || 1;
      const d1 = Math.hypot(ev.clientX - cx, ev.clientY - cy);
      it.w = clamp(start.iw * (d1 / d0), 3, 150);
    } else {
      let deg = Math.round((Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90);
      if (Math.abs(deg % 90) < 5) deg = Math.round(deg / 90) * 90; // se „lipește” de 0/90/180°
      it.rot = deg;
    }
    styleItem(el, it);
  };
  const up = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    save2D();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

stage.addEventListener('pointerdown', (e) => {
  if (e.target === stage) { S2.sel = null; markSelected2D(); }
});

function add2D(type) {
  const d = CATALOG[type];
  const it = { type, color: d.color, x: clamp(50 + rand(-8, 8), 5, 95), y: 68, w: d.w2d, rot: 0, flip: false };
  S2.items.push(it);
  S2.sel = it;
  render2D();
  save2D();
  return true;
}

function delete2D() {
  if (!S2.sel) return;
  S2.items = S2.items.filter((i) => i !== S2.sel);
  S2.sel = null;
  render2D();
  save2D();
}

// Încărcarea pozei: o micșorăm la max. 1600 px ca să meargă și pe calculatoare slabe
$('#photoInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImg(url);
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.round(im.naturalWidth * k);
    cv.height = Math.round(im.naturalHeight * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    await setPhoto(cv.toDataURL('image/jpeg', 0.85), false);
    save2D();
    toast('Photo uploaded. Now add furniture ' + fromCatalog() + '.');
  } catch {
    toast("Couldn't read the photo. Try a JPG or PNG file.");
  } finally {
    URL.revokeObjectURL(url);
  }
});

$('#btnDelete2d').onclick = delete2D;
$('#btnFlip2d').onclick = () => { if (S2.sel) { S2.sel.flip = !S2.sel.flip; render2D(); save2D(); } };
$('#btnFront2d').onclick = () => {
  if (!S2.sel) return;
  S2.items = S2.items.filter((i) => i !== S2.sel).concat(S2.sel);
  render2D(); save2D();
};

// Exportă poza cu mobilierul la rezoluția originală
$('#btnExport2d').onclick = async () => {
  const bg = await loadImg(S2.photo);
  const W = bg.naturalWidth, H = bg.naturalHeight;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.drawImage(bg, 0, 0, W, H);
  for (const it of S2.items) {
    const d = CATALOG[it.type];
    const im = await loadImg(svgURL(it.type, it.color));
    const w = (it.w / 100) * W;
    const h = (w * d.vb[1]) / d.vb[0];
    g.save();
    g.translate((it.x / 100) * W, (it.y / 100) * H);
    g.rotate((it.rot * Math.PI) / 180);
    g.scale(it.flip ? -1 : 1, 1);
    g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = w * 0.04; g.shadowOffsetY = w * 0.03;
    g.drawImage(im, -w / 2, -h / 2, w, h);
    g.restore();
  }
  showModal(cv.toDataURL('image/jpeg', 0.9));
};

// =====================================================================
// 3. MODUL „PLANUL CASEI” (vedere de sus, la scară reală)
//    Pozițiile sunt păstrate ca fracții din plan (u, v între 0 și 1),
//    iar mărimile mobilei în metri. Așa, dacă refaci scara, nimic nu „fuge”.
// =====================================================================
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
const planStage = $('#planStage');
planStage.tabIndex = -1;
const planSvg = $('#planSvg');
const P = {
  img: null, natW: 0, natH: 0, mpp: null,   // mpp = metri per pixel din plan
  isDemo: true, walls: [], openings: [], items: [], sel: null,
  tool: 'select', calib: [], chain: null, hover: null,
};
const planW = () => P.natW * P.mpp;  // lățimea planului, în metri
const planH = () => P.natH * P.mpp;

// Un plan demonstrativ (12 × 8 m), ca aplicația să poată fi încercată imediat
function demoPlan() {
  const cv = document.createElement('canvas');
  cv.width = 1200; cv.height = 800;               // 1 pixel = 1 cm
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1200, 800);
  g.strokeStyle = '#2b2622'; g.lineWidth = 14; g.lineCap = 'square';
  const line = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  g.strokeRect(40, 40, 1120, 720);
  line(620, 40, 620, 380); line(620, 470, 620, 760);
  line(620, 420, 800, 420); line(890, 420, 1160, 420);
  g.lineWidth = 2; g.strokeStyle = '#999';
  g.beginPath(); g.arc(620, 380, 90, 0, Math.PI / 2); g.stroke();
  g.beginPath(); g.arc(800, 420, 90, -Math.PI / 2, 0); g.stroke();
  g.fillStyle = '#7a7068'; g.font = '600 28px system-ui, sans-serif'; g.textAlign = 'center';
  g.fillText('LIVING ROOM', 330, 300); g.fillText('BEDROOM', 890, 230); g.fillText('KITCHEN', 890, 600);
  g.font = '22px system-ui, sans-serif';
  line(47, 20, 1153, 20);
  g.fillText('11.20 m', 600, 16);
  return cv.toDataURL('image/png');
}
const DEMO_WALLS = [
  [40, 40, 1160, 40], [1160, 40, 1160, 760], [1160, 760, 40, 760], [40, 760, 40, 40],
  [620, 40, 620, 380], [620, 470, 620, 760], [620, 420, 800, 420], [890, 420, 1160, 420],
].map(([a, b, c, d]) => [a / 1200, b / 800, c / 1200, d / 800]);
const DEMO_ITEMS = [
  { type: 'loungeSofa', u: 330 / 1200, v: 660 / 800, rot: Math.PI },
  { type: 'rugRectangle', u: 330 / 1200, v: 520 / 800, rot: 0 },
  { type: 'tableCoffee', u: 330 / 1200, v: 520 / 800, rot: 0 },
  { type: 'cabinetTelevision', u: 330 / 1200, v: 71 / 800, rot: 0 },
  { type: 'televisionModern', u: 330 / 1200, v: 76 / 800, rot: 0, y: 0.59 },
  { type: 'lampRoundFloor', u: 110 / 1200, v: 690 / 800, rot: 0 },
  { type: 'pottedPlant', u: 560 / 1200, v: 100 / 800, rot: 0 },
  { type: 'bedDouble', u: 890 / 1200, v: 165 / 800, rot: 0 },
  { type: 'cabinetBedDrawerTable', u: 745 / 1200, v: 75 / 800, rot: 0 },
  { type: 'cabinetBedDrawerTable', u: 1035 / 1200, v: 75 / 800, rot: 0 },
  { type: 'lampRoundTable', u: 745 / 1200, v: 75 / 800, rot: 0, y: 0.5 },
  { type: 'bookcaseClosedDoors', u: 1135 / 1200, v: 300 / 800, rot: -Math.PI / 2 },
  { type: 'table', u: 890 / 1200, v: 610 / 800, rot: 0 },
  { type: 'chairCushion', u: 850 / 1200, v: 545 / 800, rot: 0 },
  { type: 'chairCushion', u: 930 / 1200, v: 545 / 800, rot: 0 },
  { type: 'chairCushion', u: 850 / 1200, v: 675 / 800, rot: Math.PI },
  { type: 'chairCushion', u: 930 / 1200, v: 675 / 800, rot: Math.PI },
  { type: 'kitchenFridgeLarge', u: 1110 / 1200, v: 700 / 800, rot: -Math.PI / 2 },
];
// ușile și ferestrele demo: perete (index), poziție de-a lungul peretelui (0–1), lățime în metri
const DEMO_OPENINGS = [
  { w: 0, t: 0.2, len: 1.6, kind: 'window' }, { w: 0, t: 0.78, len: 1.4, kind: 'window' },
  { w: 2, t: 0.78, len: 2.0, kind: 'window' }, { w: 3, t: 0.5, len: 1.0, kind: 'door' },
];

async function setPlanImage(url, natW, natH) {
  P.img = url; P.natW = natW; P.natH = natH;
  planStage.style.setProperty('--ratio', (natW / natH).toFixed(4));
  planStage.style.backgroundImage = `url(${url})`;
}

function savePlan() {
  remember('plan');
  const ok = store('casamea-plan', {
    img: P.isDemo ? null : P.img, natW: P.natW, natH: P.natH, mpp: P.mpp,
    walls: P.walls, openings: P.openings, items: P.items, isDemo: P.isDemo,
  });
  if (!ok) toast('This plan is too large to save automatically. Your work will stay only until you close the page.');
}

// Transformă un fișier (imagine sau PDF) într-o imagine de max. 2000 px
async function planFileToImage(file) {
  let source;
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    const pdfjs = await import(PDFJS + 'pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const page = await doc.getPage(1);                       // prima pagină din PDF
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: 2000 / Math.max(base.width, base.height) });
    source = document.createElement('canvas');
    source.width = Math.round(vp.width); source.height = Math.round(vp.height);
    const ctx = source.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, source.width, source.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  } else {
    const url = URL.createObjectURL(file);
    try { source = await loadImg(url); } finally { URL.revokeObjectURL(url); }
  }
  const sw = source.naturalWidth || source.width, sh = source.naturalHeight || source.height;
  const k = Math.min(1, 2000 / Math.max(sw, sh));
  const cv = document.createElement('canvas');
  cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(source, 0, 0, cv.width, cv.height);
  return { url: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
}

$('#planInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  toast('Loading the floor plan…');
  try {
    const im = await planFileToImage(file);
    await setPlanImage(im.url, im.w, im.h);
    Object.assign(P, { mpp: null, isDemo: false, walls: [], openings: [], items: [], sel: null, chain: null, calib: [] });
    setTool('select');
    renderPlan();
    savePlan();
    resetHistory('plan'); // un plan nou: nu se poate anula înapoi spre planul vechi
    toast('Floor plan loaded. Press “Read plan with AI”, or set the scale and draw the walls.');
  } catch (err) {
    console.error(err);
    toast("Couldn't read the file. Try JPG, PNG or PDF.");
  }
});

// ---- Instrumente: selectare, scară, pereți ----
function setTool(t) {
  P.tool = P.tool === t && t !== 'select' ? 'select' : t;  // al doilea click oprește instrumentul
  P.calib = []; P.chain = null; P.hover = null;
  $('#scaleForm').hidden = true;
  $('#toolScale').classList.toggle('active', P.tool === 'scale');
  $('#toolWall').classList.toggle('active', P.tool === 'wall');
  $('#toolDoor').classList.toggle('active', P.tool === 'door');
  $('#toolWindow').classList.toggle('active', P.tool === 'window');
  $('#toolErase').classList.toggle('active', P.tool === 'erase');
  planStage.classList.toggle('drawing', P.tool !== 'select');
  if (P.tool !== 'select') { P.sel = null; markPlanSel(); }
  renderWalls();
  updatePlanHint();
}
$('#toolScale').onclick = () => setTool('scale');
$('#toolWall').onclick = () => {
  if (!P.mpp) { toast('Set the scale first.'); setTool('scale'); return; }
  setTool('wall');
};
$('#toolErase').onclick = () => { if (!P.walls.length) { toast('There are no walls to remove.'); return; } setTool('erase'); };
for (const kind of ['door', 'window']) {
  $(kind === 'door' ? '#toolDoor' : '#toolWindow').onclick = () => {
    if (!P.mpp) { toast('Set the scale first.'); setTool('scale'); return; }
    if (!P.walls.length) { toast('Draw the walls first, then add doors and windows on them.'); return; }
    setTool(kind);
  };
}

function updatePlanHint() {
  let h;
  if (P.tool === 'scale') {
    h = P.calib.length === 0 ? 'Click one end of a wall (or dimension line) whose length you know.'
      : P.calib.length === 1 ? 'Now click the other end.'
      : 'Type the real length and press OK.';
  } else if (P.tool === 'wall') {
    h = 'Click at every corner. Nearly straight lines straighten themselves. Double-click or Esc = done.';
  } else if (P.tool === 'erase') {
    h = 'Click a wall to remove it (its doors and windows go too).';
  } else if (P.tool === 'door') {
    h = 'Click on a wall to put a 0.9 m door there. Click a door again to remove it.';
  } else if (P.tool === 'window') {
    h = 'Click on a wall to put a 1.2 m window there. Click a window again to remove it.';
  } else if (!P.mpp) {
    h = 'Step 1: press “Read plan with AI”, or “Set scale” to draw the walls yourself.';
  } else if (P.isDemo) {
    h = 'Sample floor plan (scale already set). Upload your own plan or add furniture ' + fromCatalog() + '.';
  } else if (!P.walls.length) {
    h = 'Step 2: “Draw walls” so the house appears in 3D. Then add doors, windows and furniture.';
  } else if (!P.openings.length) {
    h = 'Step 3: add doors and windows on the walls, so you can walk through the house in 3D.';
  } else {
    h = 'Add furniture ' + fromCatalog() + '. Every piece is shown at its real size.';
  }
  $('#planHint').textContent = h;
  const own = !P.isDemo && !!P.mpp;
  $('#btnUploadPlan').classList.toggle('primary', !own);
  $('#btnPlan3d').classList.toggle('primary', own);
  $('#btnPlan3d').classList.toggle('outline', !own);
  $('#scaleInfo').textContent = P.mpp ? `Plan size ≈ ${planW().toFixed(1)} × ${planH().toFixed(1)} m` : 'Scale not set';
}

function planPoint(e) {
  const r = planStage.getBoundingClientRect();
  return { u: clamp((e.clientX - r.left) / r.width, 0, 1), v: clamp((e.clientY - r.top) / r.height, 0, 1) };
}

// Îndreaptă peretele (orizontal/vertical) și îl lipește de capetele existente
function snapWall(p) {
  let { u, v } = p;
  const ends = P.walls.flatMap((w) => [[w[0], w[1]], [w[2], w[3]]]);
  const near = ends.find(([a, b]) => Math.hypot((a - u) * P.natW, (b - v) * P.natH) < P.natW * 0.012);
  if (near) return { u: near[0], v: near[1] };
  if (P.chain) {
    const dx = (u - P.chain[0]) * P.natW, dy = (v - P.chain[1]) * P.natH;
    const ang = Math.abs((Math.atan2(dy, dx) * 180) / Math.PI);
    if (ang < 8 || ang > 172) v = P.chain[1];
    else if (Math.abs(ang - 90) < 8) u = P.chain[0];
  }
  return { u, v };
}

// ---- Uși și ferestre: fiecare stă pe un perete (index), la poziția t (0–1), cu lățimea len în metri ----
const wallLenM = (w) => Math.hypot((w[2] - w[0]) * planW(), (w[3] - w[1]) * planH());
function openingEnds(o) {
  const w = P.walls[o.w], L = wallLenM(w), h = o.len / 2 / L;
  const a = clamp(o.t - h, 0, 1), b = clamp(o.t + h, 0, 1);
  return [w[0] + (w[2] - w[0]) * a, w[1] + (w[3] - w[1]) * a, w[0] + (w[2] - w[0]) * b, w[1] + (w[3] - w[1]) * b];
}
// peretele cel mai apropiat de punct (în metri), cu poziția t pe el
function nearestWall(p) {
  let best = null;
  P.walls.forEach((w, i) => {
    const ax = w[0] * planW(), ay = w[1] * planH(), bx = w[2] * planW(), by = w[3] * planH();
    const px = p.u * planW(), py = p.v * planH(), dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1);
    const d = Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
    if (!best || d < best.d) best = { i, t, d };
  });
  return best;
}
function toggleOpening(p, kind) {
  const near = nearestWall(p);
  if (!near || near.d > 0.6) { toast('Click closer to a wall.'); return; }
  const L = wallLenM(P.walls[near.i]);
  const hit = P.openings.findIndex((o) => o.w === near.i && Math.abs(o.t - near.t) * L < o.len / 2 + 0.1);
  if (hit >= 0) { P.openings.splice(hit, 1); }
  else {
    const len = kind === 'door' ? 0.9 : 1.2;
    if (L < len + 0.2) { toast('This wall is too short for a ' + kind + '.'); return; }
    const h = (len / 2 + 0.05) / L;
    P.openings.push({ w: near.i, t: clamp(near.t, h, 1 - h), len, kind });
  }
  renderWalls(); savePlan(); updatePlanHint();
}

function renderWalls() {
  const ns = (u, v) => `${u * 100},${v * 100}`;
  let s = P.walls.map((w) =>
    `<line x1="${w[0] * 100}" y1="${w[1] * 100}" x2="${w[2] * 100}" y2="${w[3] * 100}" stroke="#b5643c" stroke-width="6" stroke-linecap="round" opacity=".75" vector-effect="non-scaling-stroke"/>`).join('');
  if (P.mpp) for (const o of P.openings) {
    if (!P.walls[o.w]) continue;
    const [a, b, c, d] = openingEnds(o);
    const col = o.kind === 'door' ? '#2e7d32' : '#1f6feb';
    s += `<line x1="${a * 100}" y1="${b * 100}" x2="${c * 100}" y2="${d * 100}" stroke="#fff" stroke-width="9" vector-effect="non-scaling-stroke"/>`
      + `<line x1="${a * 100}" y1="${b * 100}" x2="${c * 100}" y2="${d * 100}" stroke="${col}" stroke-width="${o.kind === 'door' ? 5 : 3}" vector-effect="non-scaling-stroke"/>`;
  }
  if (P.chain && P.hover) {
    s += `<polyline points="${ns(P.chain[0], P.chain[1])} ${ns(P.hover.u, P.hover.v)}" stroke="#b5643c" stroke-width="3" stroke-dasharray="6 4" fill="none" vector-effect="non-scaling-stroke"/>`;
  }
  const pts = [...P.calib];
  if (P.tool === 'scale' && P.calib.length === 1 && P.hover) pts.push(P.hover);
  if (pts.length === 2) {
    s += `<line x1="${pts[0].u * 100}" y1="${pts[0].v * 100}" x2="${pts[1].u * 100}" y2="${pts[1].v * 100}" stroke="#1f6feb" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
  }
  planSvg.innerHTML = s;
  // punctele de calibrare: cercuri desenate ca elemente HTML, ca să rămână rotunde
  planStage.querySelectorAll('.cal-dot').forEach((d) => d.remove());
  for (const p of P.calib) {
    const d = document.createElement('div');
    d.className = 'cal-dot';
    d.style.cssText = `position:absolute;left:${p.u * 100}%;top:${p.v * 100}%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#1f6feb;border:2px solid #fff;pointer-events:none`;
    planStage.appendChild(d);
  }
}

planStage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.pitem') && P.tool === 'select') return;
  const p = planPoint(e);
  if (P.tool === 'scale') {
    if (P.calib.length >= 2) P.calib = [];
    P.calib.push(p);
    if (P.calib.length === 2) {
      $('#scaleForm').hidden = false;
      setTimeout(() => $('#scaleLen').focus(), 0);
    }
    renderWalls(); updatePlanHint();
  } else if (P.tool === 'door' || P.tool === 'window') {
    toggleOpening(p, P.tool);
  } else if (P.tool === 'erase') {
    eraseWall(p);
  } else if (P.tool === 'wall') {
    const q = snapWall(p);
    if (P.chain) {
      const len = Math.hypot((q.u - P.chain[0]) * P.natW, (q.v - P.chain[1]) * P.natH);
      if (len > 4) { P.walls.push([P.chain[0], P.chain[1], q.u, q.v]); savePlan(); }
    }
    P.chain = [q.u, q.v];
    renderWalls();
  } else {
    P.sel = null; markPlanSel();
  }
});
planStage.addEventListener('pointermove', (e) => {
  if (P.tool === 'wall' && P.chain) { P.hover = snapWall(planPoint(e)); renderWalls(); }
  if (P.tool === 'scale' && P.calib.length === 1) { P.hover = planPoint(e); renderWalls(); }
});
planStage.addEventListener('dblclick', () => { if (P.tool === 'wall') { P.chain = null; P.hover = null; renderWalls(); } });

function applyScale() {
  const len = parseFloat(String($('#scaleLen').value).replace(',', '.'));
  if (!(len > 0) || P.calib.length < 2) { toast('Enter a length in metres, for example 4.20'); return; }
  const [a, b] = P.calib;
  const px = Math.hypot((b.u - a.u) * P.natW, (b.v - a.v) * P.natH);
  if (px < 5) { toast('The points are too close together. Pick a longer wall.'); return; }
  P.mpp = len / px;
  P.isDemo = false;
  $('#scaleLen').value = '';
  setTool('select');
  renderPlan();
  savePlan();
  toast(`Done! The plan is ≈ ${planW().toFixed(1)} × ${planH().toFixed(1)} m.`);
}
$('#scaleOk').onclick = applyScale;
$('#scaleLen').addEventListener('keydown', (e) => { if (e.key === 'Enter') applyScale(); });
$('#scaleCancel').onclick = () => setTool('select');

// ---- Citirea automată a planului cu AI ----
// Adresa serverului care citește planurile (Cloudflare Worker, vezi worker/README.md).
// Se poate schimba și din aplicație; atunci se ține minte doar în browserul respectiv.
const AI_ENDPOINT = 'https://casamea-plan-reader.hjk8rh9k62.workers.dev/';
const aiEndpoint = () => recall('casamea-ai') || AI_ENDPOINT;

// pixelii închiși la culoare din plan (liniile groase ale pereților), la cel mult 1000 px
function inkMask(img, maxSize = 1000) {
  const k = Math.min(1, maxSize / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const W = Math.round((img.naturalWidth || img.width) * k), H = Math.round((img.naturalHeight || img.height) * k);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data, ink = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) ink[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) < 110 ? 1 : 0;
  return { W, H, ink, at: (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? ink[y * W + x] : 0) };
}

// ---- Găsirea pereților direct în desen: liniile groase, drepte, orizontale și verticale ----
// Întoarce pereții (u, v între 0 și 1) și golurile din ei (uși sau ferestre), fără niciun AI.
// închidere morfologică: liniile paralele apropiate (pereți desenați cu 2–3 contururi) devin o bandă plină,
// apoi deschidere: liniile subțiri singure (cote, mobilă, hașuri) dispar
function boxPass(src, W, H, r, dilate) {
  const tmp = new Uint8Array(W * H), out = new Uint8Array(W * H);
  const pass = (from, to, len, count, idx) => {
    for (let line = 0; line < count; line++) {
      let sum = 0;
      const get = (i) => (i >= 0 && i < len ? from[idx(line, i)] : dilate ? 0 : 1);
      for (let i = -r; i <= r; i++) sum += get(i);
      for (let i = 0; i < len; i++) {
        to[idx(line, i)] = dilate ? (sum > 0 ? 1 : 0) : (sum === 2 * r + 1 ? 1 : 0);
        sum += get(i + r + 1) - get(i - r);
      }
    }
  };
  pass(src, tmp, W, H, (y, x) => y * W + x);
  pass(tmp, out, H, W, (x, y) => y * W + x);
  return out;
}
function wallMask(m) {
  const maxDim = Math.max(m.W, m.H), r = Math.max(2, Math.round(maxDim * 0.006)), q = 2;
  let k = boxPass(m.ink, m.W, m.H, r, true);
  k = boxPass(k, m.W, m.H, r, false);
  k = boxPass(k, m.W, m.H, q, false);
  k = boxPass(k, m.W, m.H, q, true);
  return { ...m, ink: k, at: (x, y) => (x >= 0 && y >= 0 && x < m.W && y < m.H ? k[y * m.W + x] : 0) };
}

function detectWalls(raw) {
  const m = wallMask(raw);
  const maxDim = Math.max(m.W, m.H);
  const tMin = Math.max(4, Math.round(maxDim * 0.004)), tMax = Math.round(maxDim * 0.035);
  const pairGap = Math.round(maxDim * 0.03);             // două linii paralele atât de apropiate = același perete
  const found = { h: [], v: [] };
  for (const horiz of [true, false]) {
    const A = horiz ? m.W : m.H, B = horiz ? m.H : m.W;
    const at = horiz ? (a, b) => m.ink[b * m.W + a] : (a, b) => m.ink[a * m.W + b];
    const minLen = Math.max(12, Math.round(A * 0.03));
    let open = [];
    const bands = [];
    for (let b = 0; b <= B; b++) {
      const runs = [];
      if (b < B) {
        let s = -1;
        for (let a = 0; a <= A; a++) {
          const v = a < A && at(a, b);
          if (v && s < 0) s = a;
          if (!v && s >= 0) { if (a - s >= minLen) runs.push([s, a - 1]); s = -1; }
        }
      }
      const next = [];
      for (const r of runs) {
        // doar bucăți de lungime asemănătoare continuă aceeași bandă (un text lângă perete nu o scurtează)
        const o = open.find((o) => !o.used && Math.min(o.a1, r[1]) - Math.max(o.a0, r[0]) > 0.6 * Math.max(o.a1 - o.a0, r[1] - r[0]));
        if (o) { o.used = true; next.push({ a0: Math.max(o.a0, r[0]), a1: Math.min(o.a1, r[1]), b0: o.b0, b1: b }); }
        else next.push({ a0: r[0], a1: r[1], b0: b, b1: b });
      }
      for (const o of open) if (!o.used) bands.push(o);
      open = next;
    }
    // benzile cu grosime de perete devin pereți (linia de mijloc)
    let segs = bands.filter((o) => { const t = o.b1 - o.b0 + 1; return t >= tMin && t <= tMax && o.a1 - o.a0 >= Math.max(minLen, 2.5 * t); })
      .map((o) => ({ a0: o.a0, a1: o.a1, b: (o.b0 + o.b1) / 2, t: o.b1 - o.b0 + 1 }));
    // pereții desenați cu două contururi paralele devin un singur perete
    segs.sort((x, y) => x.b - y.b);
    const merged = [];
    for (const s of segs) {
      const p = merged.find((p) => Math.abs(p.b - s.b) <= pairGap && Math.min(p.a1, s.a1) - Math.max(p.a0, s.a0) > 0.5 * Math.min(p.a1 - p.a0, s.a1 - s.a0));
      if (p) { p.b = (p.b * p.n + s.b) / (p.n + 1); p.n++; p.a0 = Math.min(p.a0, s.a0); p.a1 = Math.max(p.a1, s.a1); p.t = Math.max(p.t, Math.abs(p.b - s.b) + s.t); }
      else merged.push({ ...s, n: 1 });
    }
    // bucățile de pe aceeași linie, separate de un gol de ușă sau fereastră, devin un perete cu o deschidere
    merged.sort((x, y) => x.b - y.b || x.a0 - y.a0);
    const lines = [];
    for (const s of merged) {
      const l = lines.find((l) => Math.abs(l.b - s.b) <= Math.max(3, l.t / 2));
      if (l) l.parts.push(s); else lines.push({ b: s.b, t: s.t, parts: [s] });
    }
    for (const l of lines) {
      l.parts.sort((x, y) => x.a0 - y.a0);
      let cur = { a0: l.parts[0].a0, a1: l.parts[0].a1, gaps: [] };
      const out = [cur];
      for (const s of l.parts.slice(1)) {
        const gap = s.a0 - cur.a1;
        if (gap <= l.t * 1.5) cur.a1 = Math.max(cur.a1, s.a1);
        else if (gap >= maxDim * 0.025 && gap <= maxDim * 0.2) {
          // geam: linii subțiri în gol; ușă: golul e aproape gol
          let ink = 0, tot = 0;
          const rawAt = horiz ? (a, b) => raw.ink[b * raw.W + a] : (a, b) => raw.ink[a * raw.W + b];
          for (let a = cur.a1 + 2; a < s.a0 - 1; a++) for (let d = -Math.ceil(l.t / 2); d <= Math.ceil(l.t / 2); d++) { tot++; ink += rawAt(a, Math.round(l.b) + d) || 0; }
          cur.gaps.push({ a0: cur.a1, a1: s.a0, kind: tot && ink / tot > 0.12 ? 'window' : 'door' });
          cur.a1 = Math.max(cur.a1, s.a1);
        } else { cur = { a0: s.a0, a1: s.a1, gaps: [] }; out.push(cur); }
      }
      for (const o of out) {
        // o linie întreruptă des (axe, linii de secțiune, punctate) nu e perete
        const gapLen = o.gaps.reduce((n, g) => n + g.a1 - g.a0, 0);
        if (o.gaps.length >= 3 || gapLen > 0.35 * (o.a1 - o.a0)) continue;
        found[horiz ? 'h' : 'v'].push({ ...o, b: l.b });
      }
    }
  }
  const walls = [], gaps = [];
  for (const [key, horiz] of [['h', true], ['v', false]]) for (const s of found[key]) {
    const A = horiz ? m.W : m.H, B = horiz ? m.H : m.W;
    const w = horiz ? [s.a0 / A, s.b / B, s.a1 / A, s.b / B] : [s.b / B, s.a0 / A, s.b / B, s.a1 / A];
    walls.push(w);
    for (const g of s.gaps) gaps.push({ w: walls.length - 1, t: ((g.a0 + g.a1) / 2 - s.a0) / (s.a1 - s.a0 || 1), lenPx: (g.a1 - g.a0) / A * (horiz ? P.natW : P.natH), kind: g.kind });
  }
  return { walls, gaps };
}

// mută un perete drept pe linia groasă cea mai apropiată din desen și îi potrivește capetele
function snapToInk(w, m) {
  const horiz = w[1] === w[3], vert = w[0] === w[2];
  if (!horiz && !vert) return w;
  // lucrăm în coordonatele măștii: „a” de-a lungul peretelui, „b” perpendicular
  const A = horiz ? m.W : m.H, B = horiz ? m.H : m.W;
  const at = (a, b) => (horiz ? m.at(a, b) : m.at(b, a));
  let a0 = Math.round(Math.min(horiz ? w[0] : w[1], horiz ? w[2] : w[3]) * A);
  let a1 = Math.round(Math.max(horiz ? w[0] : w[1], horiz ? w[2] : w[3]) * A);
  const b = Math.round((horiz ? w[1] : w[0]) * B);
  const R = Math.max(4, Math.round(B * 0.025)), inset = Math.round((a1 - a0) * 0.12);
  const cover = (bb) => {
    let n = 0, t = 0;
    for (let a = a0 + inset; a <= a1 - inset; a += 1) { t++; n += at(a, bb); }
    return t ? n / t : 0;
  };
  const scores = [];
  for (let d = -R; d <= R; d++) scores.push([b + d, cover(b + d)]);
  const best = Math.max(...scores.map((s) => s[1]));
  if (best < 0.3) return w;                               // nu găsim o linie clară: lăsăm peretele cum l-a dat AI-ul
  // mijlocul benzii groase = axa peretelui
  const band = scores.filter((s) => s[1] >= best * 0.6).map((s) => s[0]);
  const near = band.reduce((p, c) => (Math.abs(c - b) < Math.abs(p - b) ? c : p));
  let lo = near, hi = near;
  while (band.includes(lo - 1)) lo--;
  while (band.includes(hi + 1)) hi++;
  const nb = (lo + hi) / 2, thick = hi - lo + 1;
  // capetele: mergem pe linie până unde se termină cerneala
  const inkAt = (a) => { for (let t = -Math.ceil(thick / 2); t <= Math.ceil(thick / 2); t++) if (at(a, Math.round(nb) + t)) return 1; return 0; };
  const lim = Math.round(A * 0.03);
  const fixEnd = (a, dir) => {
    if (inkAt(a)) { let k = 0; while (k < lim && inkAt(a + dir)) { a += dir; k++; } return a; }
    let k = 0; while (k < lim && !inkAt(a - dir)) { a -= dir; k++; } return k < lim ? a - dir : a;
  };
  a0 = fixEnd(a0, -1); a1 = fixEnd(a1, 1);
  const B_ = nb / B;
  return horiz ? [a0 / A, B_, a1 / A, B_] : [B_, a0 / A, B_, a1 / A];
}

// lipește capetele pereților de pereții perpendiculari din apropiere, ca să se închidă colțurile
function joinCorners(walls) {
  const tolPx = 0.02 * Math.max(P.natW, P.natH), tolU = tolPx / P.natW, tolV = tolPx / P.natH;
  const H = walls.filter((w) => w[1] === w[3]), V = walls.filter((w) => w[0] === w[2]);
  for (const h of H) for (const e of [0, 2]) {
    const x = h[e], y = h[1];
    for (const v of V) {
      const y0 = Math.min(v[1], v[3]), y1 = Math.max(v[1], v[3]);
      if (Math.abs(v[0] - x) < tolU && y >= y0 - tolV && y <= y1 + tolV) {
        h[e] = v[0];
        if (y < y0) { if (v[1] < v[3]) v[1] = y; else v[3] = y; }
        if (y > y1) { if (v[1] > v[3]) v[1] = y; else v[3] = y; }
        break;
      }
    }
  }
  return walls;
}

// Pereții vin din desen (detectWalls); AI-ul dă cota pentru scară, numele camerelor și ce fel de goluri sunt.
// Fără AI sau dacă desenul nu are linii groase clare, folosim ce s-a putut afla.
function applyAIPlan(plan, img) {
  const f = (v) => clamp(v / 1000, 0, 1);
  const W = P.natW, H = P.natH;
  const det = detectWalls(inkMask(img, 1600));
  let walls, openings = [];
  if (det.walls.length >= 4) {
    walls = joinCorners(det.walls.map((w) => [...w]));
    openings = det.gaps.map((g) => ({ w: g.w, t: g.t, lenPx: g.lenPx, kind: g.kind }));
  } else if (plan?.walls?.length) {
    // desenul nu are pereți groși clari: luăm pereții AI-ului și îi lipim de liniile din desen
    const mask = inkMask(img);
    walls = plan.walls.map(([a, b, c, d]) => [f(a), f(b), f(c), f(d)]).map((w) => {
      const ang = Math.abs((Math.atan2((w[3] - w[1]) * H, (w[2] - w[0]) * W) * 180) / Math.PI);
      if (ang < 10 || ang > 170) { const v = (w[1] + w[3]) / 2; return [w[0], v, w[2], v]; }
      if (Math.abs(ang - 90) < 10) { const u = (w[0] + w[2]) / 2; return [u, w[1], u, w[3]]; }
      return w;
    }).filter((w) => Math.hypot((w[2] - w[0]) * W, (w[3] - w[1]) * H) > 8);
    walls = joinCorners(walls.map((w) => snapToInk(w, mask)));
    for (const o of plan.openings || []) {
      const pu = f(o.x) * W, pv = f(o.y) * H;
      let best = null;
      walls.forEach((w, i) => {
        const ax = w[0] * W, ay = w[1] * H, dx = (w[2] - w[0]) * W, dy = (w[3] - w[1]) * H, L2 = dx * dx + dy * dy || 1;
        const t = clamp(((pu - ax) * dx + (pv - ay) * dy) / L2, 0, 1);
        const d = Math.hypot(pu - (ax + dx * t), pv - (ay + dy * t));
        if (!best || d < best.d) best = { i, t, d };
      });
      if (best && best.d < 0.04 * Math.max(W, H)) openings.push({ w: best.i, t: best.t, len: o.width_m, kind: o.type === 'door' ? 'door' : 'window' });
    }
  } else {
    return { ok: false };
  }

  // scara: cota citită de AI, raportată la lățimea sau înălțimea casei găsite în desen
  let mpp = null;
  const s = plan?.scale;
  if (s) {
    const us = walls.flatMap((w) => [w[0], w[2]]), vs = walls.flatMap((w) => [w[1], w[3]]);
    const bw = (Math.max(...us) - Math.min(...us)) * W, bh = (Math.max(...vs) - Math.min(...vs)) * H;
    const horiz = Math.abs(s.x2 - s.x1) / 1000 * W >= Math.abs(s.y2 - s.y1) / 1000 * H;
    const lenAI = Math.hypot((s.x2 - s.x1) / 1000 * W, (s.y2 - s.y1) / 1000 * H);
    const span = horiz ? bw : bh;
    // cota totală e de obicei chiar lățimea casei: o cotă mult mai lungă decât casa înseamnă că AI-ul a greșit capetele;
    // una mult mai scurtă e o cotă parțială, și atunci îl credem pe AI
    const px = span > 0 && (lenAI <= 0 || lenAI > span * 0.7) ? span : lenAI;
    if (px > 20) mpp = s.meters / px;
  }
  if (mpp) P.mpp = mpp;
  if (P.mpp) openings = openings.map((o) => ({ ...o, len: clamp(o.len || o.lenPx * P.mpp || (o.kind === 'door' ? 0.9 : 1.2), 0.5, 4) }));
  else openings = openings.map((o) => ({ ...o, len: o.len || (o.kind === 'door' ? 0.9 : 1.2) }));
  openings = openings.map(({ w, t, len, kind }) => ({ w, t, len, kind }));
  // AI-ul spune uneori mai bine ce e ușă și ce e fereastră
  if (plan?.openings?.length) for (const o of openings) {
    const w = walls[o.w], cu = w[0] + (w[2] - w[0]) * o.t, cv = w[1] + (w[3] - w[1]) * o.t;
    const near = plan.openings.map((p) => ({ p, d: Math.hypot((f(p.x) - cu) * W, (f(p.y) - cv) * H) })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 0.03 * Math.max(W, H)) o.kind = near.p.type === 'door' ? 'door' : 'window';
  }
  Object.assign(P, { walls, openings, isDemo: false, sel: null, chain: null, calib: [], rooms: plan?.rooms || [] });
  if (P.mpp) for (const o of P.openings) {
    const L = wallLenM(P.walls[o.w]), h = Math.min(0.5, (o.len / 2 + 0.05) / (L || 1));
    o.t = clamp(o.t, h, 1 - h);
  }
  setTool('select');
  renderPlan();
  savePlan();
  const doors = openings.filter((o) => o.kind === 'door').length;
  toast(`Found ${walls.length} walls, ${doors} doors and ${openings.length - doors} windows`
    + (P.mpp ? '' : '. Press “Set scale” so sizes are right') + '. Check them and fix what is wrong.');
  return { ok: true };
}

let aiArmed = false;
async function readPlanWithAI() {
  if (P.isDemo || !P.img) { toast('Upload your own floor plan first.'); return; }
  if (P.walls.length && !aiArmed) {
    aiArmed = true;
    toast('This replaces the walls, doors and windows on the plan. Press again within 4 seconds to continue.');
    setTimeout(() => (aiArmed = false), 4000);
    return;
  }
  aiArmed = false;
  const btn = $('#btnAI');
  btn.disabled = true; setBtn(btn, 'ai', 'Reading the plan…');
  try {
    const img = await loadImg(P.img);
    let plan = null, aiError = '';
    const url = aiEndpoint();
    if (url) {
      const k = Math.min(1, 1280 / Math.max(P.natW, P.natH));
      const cv = document.createElement('canvas');
      cv.width = Math.round(P.natW * k); cv.height = Math.round(P.natH * k);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      try {
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: cv.toDataURL('image/jpeg', 0.85) }) });
        const out = await res.json().catch(() => ({}));
        if (res.ok && out.plan) plan = out.plan; else aiError = out.error || 'The plan reader answered with an error (' + res.status + ').';
      } catch { aiError = "Couldn't reach the plan reader."; }
    }
    const r = applyAIPlan(plan, img);
    if (!r.ok) throw new Error(aiError || 'No clear walls were found on this plan. Draw them with “Draw walls”, or try a sharper image.');
    if (aiError) setTimeout(() => toast(aiError + ' The walls come from the drawing; press “Set scale” next.'), 2700);
  } catch (e) {
    toast(e.message || "Couldn't read the plan.");
  } finally {
    btn.disabled = false; setBtn(btn, 'ai', 'Read plan with AI');
  }
}
$('#btnAI').onclick = readPlanWithAI;
$('#aiOk').onclick = () => {
  const v = $('#aiUrl').value.trim();
  if (!/^https:\/\/[^\s]+$/.test(v)) { toast('Paste the full address, starting with https://'); return; }
  store('casamea-ai', v);
  $('#aiForm').hidden = true;
  readPlanWithAI();
};
$('#aiCancel').onclick = () => ($('#aiForm').hidden = true);

// ---- Ștergerea unui perete (pentru corecturi) ----
function eraseWall(p) {
  let best = null;
  P.walls.forEach((w, i) => {
    const ax = w[0] * P.natW, ay = w[1] * P.natH, dx = (w[2] - w[0]) * P.natW, dy = (w[3] - w[1]) * P.natH, L2 = dx * dx + dy * dy || 1;
    const t = clamp(((p.u * P.natW - ax) * dx + (p.v * P.natH - ay) * dy) / L2, 0, 1);
    const d = Math.hypot(p.u * P.natW - (ax + dx * t), p.v * P.natH - (ay + dy * t));
    if (!best || d < best.d) best = { i, d };
  });
  if (!best || best.d > 0.02 * Math.max(P.natW, P.natH)) { toast('Click right on the wall you want to remove.'); return; }
  P.walls.splice(best.i, 1);
  P.openings = P.openings.filter((o) => o.w !== best.i).map((o) => (o.w > best.i ? { ...o, w: o.w - 1 } : o));
  renderWalls(); savePlan(); updatePlanHint();
}

// ---- Mobilierul pe plan ----
function stylePItem(el, it) {
  el.style.left = it.u * 100 + '%';
  el.style.top = it.v * 100 + '%';
  el.style.width = (kSize(it.type)[0] / planW()) * 100 + '%';
  el.style.transform = `translate(-50%, -50%) rotate(${-it.rot}rad)`;
}

function renderPlan() {
  const hadFocus = document.activeElement?.classList.contains('pitem');
  planStage.querySelectorAll('.pitem').forEach((e) => e.remove());
  if (P.mpp) {
    for (const it of P.items) {
      const [w, d] = kSize(it.type);
      const el = document.createElement('div');
      el.className = 'pitem' + (it.y > 0.3 ? ' raised' : '');
      el._item = it;
      el.style.aspectRatio = `${w} / ${d}`;
      el.title = `${kName(it.type)} – ${w.toFixed(2)} × ${d.toFixed(2)} m`;
      el.innerHTML = `<img src="${kTop(it.type)}" alt="" draggable="false"><span class="h-rotate"></span>`;
      stylePItem(el, it);
      el.addEventListener('pointerdown', (e) => dragPlan(e, it, el));
      // tastatură: piesa se alege cu Tab și are nume pentru cititoarele de ecran
      el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `${kName(it.type)}, ${w.toFixed(2)} × ${d.toFixed(2)} m`);
      el.addEventListener('focus', () => { if (P.tool === 'select' && P.sel !== it) { P.sel = it; markPlanSel(); } });
      planStage.appendChild(el);
    }
  }
  renderWalls();
  markPlanSel();
  updatePlanHint();
  if (hadFocus) (planStage.querySelector('.pitem.selected') || planStage).focus({ preventScroll: true });
}

function markPlanSel() {
  planStage.querySelectorAll('.pitem').forEach((el) => el.classList.toggle('selected', el._item === P.sel));
  updateControls();
}

function dragPlan(e, it, el) {
  if (P.tool !== 'select') return;
  e.stopPropagation();
  e.preventDefault();
  P.sel = it;
  markPlanSel();
  const r = planStage.getBoundingClientRect();
  const rotating = e.target.classList.contains('h-rotate');
  const start = { x: e.clientX, y: e.clientY, u: it.u, v: it.v };
  const cx = r.left + it.u * r.width, cy = r.top + it.v * r.height;
  el.setPointerCapture(e.pointerId);
  const move = (ev) => {
    if (rotating) {
      const deg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
      it.rot = -(Math.round(deg / 15) * 15 * Math.PI) / 180;   // pași de 15°
    } else {
      it.u = clamp(start.u + (ev.clientX - start.x) / r.width, 0, 1);
      it.v = clamp(start.v + (ev.clientY - start.y) / r.height, 0, 1);
    }
    stylePItem(el, it);
  };
  const up = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    savePlan();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

function addPlan(type) {
  if (!P.mpp) { toast('Set the floor plan scale first.'); setTool('scale'); return false; }
  const it = { type, u: clamp(0.5 + rand(-0.05, 0.05), 0, 1), v: clamp(0.5 + rand(-0.05, 0.05), 0, 1), rot: 0, y: KC.items[type].wallY || 0 };
  P.items.push(it);
  P.sel = it;
  renderPlan();
  savePlan();
  return true;
}

function deletePlan() {
  if (!P.sel) return;
  P.items = P.items.filter((i) => i !== P.sel);
  P.sel = null;
  renderPlan();
  savePlan();
}
$('#btnDeletePlan').onclick = deletePlan;
$('#btnRotatePlan').onclick = () => {
  if (!P.sel) return;
  P.sel.rot = (P.sel.rot + Math.PI / 2) % (Math.PI * 2);
  renderPlan(); savePlan();
};
$('#btnPlan3d').onclick = () => {
  if (!P.mpp) { toast('Set the floor plan scale first.'); return; }
  S3.source = 'plan';
  $('.tab[data-mode="3d"]').click();
};

$('#btnExportPlan').onclick = async () => {
  const bg = await loadImg(P.img);
  const W = P.natW, H = P.natH;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.drawImage(bg, 0, 0, W, H);
  g.strokeStyle = 'rgba(181,100,60,.75)'; g.lineCap = 'round'; g.lineWidth = Math.max(3, W * 0.005);
  for (const w of P.walls) { g.beginPath(); g.moveTo(w[0] * W, w[1] * H); g.lineTo(w[2] * W, w[3] * H); g.stroke(); }
  g.lineCap = 'butt';
  if (P.mpp) for (const o of P.openings) {
    if (!P.walls[o.w]) continue;
    const [a, b, c, d] = openingEnds(o);
    g.strokeStyle = o.kind === 'door' ? '#2e7d32' : '#1f6feb';
    g.beginPath(); g.moveTo(a * W, b * H); g.lineTo(c * W, d * H); g.stroke();
  }
  if (P.mpp) {
    for (const it of P.items) {
      const [mw, md] = kSize(it.type);
      const im = await loadImg(kTop(it.type));
      const w = mw / P.mpp, h = md / P.mpp;
      g.save();
      g.translate(it.u * W, it.v * H);
      g.rotate(-it.rot);
      g.drawImage(im, -w / 2, -h / 2, w, h);
      g.restore();
    }
  }
  showModal(cv.toDataURL('image/jpeg', 0.92));
};

// =====================================================================
// 4. MODUL „VEDERE 3D” (Three.js, încărcat doar la nevoie)
//    Sursa poate fi planul casei sau o cameră simplă cu dimensiuni date.
//    Mobila: modelele Kenney (CC0) din assets/kenney-furniture, la mărime reală.
//    Pereții se construiesc din plan, cu golurile pentru uși și ferestre.
// =====================================================================
const S3 = {
  ready: false, loading: null, source: 'plan', room: { w: 4, l: 5 }, items: [], sel: null, built: null, gen: 0,
  style: 'scandi', eveTarget: 0, eve: 0, fade: null, walk: null,
};
let T, scene, camera, renderer, controls, envGroup, raycaster, pointer, floorPlane, gltf, sun, hemi, selBox, ceiling;
const spawned = new Set();
const models = {};
let wallCols = [];                    // segmente de perete pentru coliziuni în modul „Plimbă-te”
let lampLights = [];
const WALL_T = 0.15, WALL_H = 2.6, EYE = 1.6, BODY_R = 0.2;

const list3D = () => (S3.source === 'plan' ? P.items : S3.items);
const bounds3D = () => (S3.source === 'plan' ? { w: planW(), l: planH() } : S3.room);
function getXZ(it) {
  return S3.source === 'plan' ? { x: (it.u - 0.5) * planW(), z: (it.v - 0.5) * planH() } : { x: it.x, z: it.z };
}
function setXZ(it, x, z) {
  const b = bounds3D();
  x = clamp(x, -b.w / 2, b.w / 2); z = clamp(z, -b.l / 2, b.l / 2);
  if (S3.source === 'plan') { it.u = x / b.w + 0.5; it.v = z / b.l + 0.5; } else { it.x = x; it.z = z; }
}
const saveActive = () => (S3.source === 'plan' ? savePlan() : save3D());
// „obj” e ascuns, ca să nu fie salvat odată cu proiectul
const setObj = (it, g) => Object.defineProperty(it, 'obj', { value: g, writable: true, configurable: true, enumerable: false });

// ---- Stiluri: culorile materialelor Kenney, podeaua și pereții ----
const PAL = {
  scandi: { wood: '#d8b48a', woodDark: '#b98f66', carpet: '#cfc8bc', carpetDarker: '#a79f93', carpetBlue: '#93a9a3', carpetWhite: '#f3efe7',
    metal: '#c9cfd1', metalLight: '#eef1f1', metalMedium: '#8e999b', metalDark: '#3f4648', _defaultMat: '#f2f0eb', plant: '#5f9e6e', lamp: '#ffe7b0', fur: '#b08a62',
    wall: '#f4f1eb', floor: '#e6cda6', ground: '#c9d0c1', frame: '#ffffff', bg: '#e9ece6', floorTex: 'planks', metalness: 0.25 },
  lux: { wood: '#5a3b2a', woodDark: '#38241a', carpet: '#3b4049', carpetDarker: '#262a31', carpetBlue: '#1f4b57', carpetWhite: '#e9e1d2',
    metal: '#cbb68a', metalLight: '#e9e4da', metalMedium: '#b08d4a', metalDark: '#222222', _defaultMat: '#ece7df', plant: '#3f7a55', lamp: '#ffd98a', fur: '#6b4a35',
    wall: '#e6dfd4', floor: '#f3f0eb', ground: '#b9bcb2', frame: '#2b2b2b', bg: '#d9d6cf', floorTex: 'marble', metalness: 0.8 },
  family: { wood: '#e6c597', woodDark: '#c99a68', carpet: '#f4a259', carpetDarker: '#e07a5f', carpetBlue: '#5fa8d3', carpetWhite: '#fff7e6',
    metal: '#cfd8dc', metalLight: '#f4f7f7', metalMedium: '#9aa9ad', metalDark: '#4b5a5e', _defaultMat: '#fffaf0', plant: '#58b368', lamp: '#ffe9a8', fur: '#b5835a',
    wall: '#fdf3df', floor: '#dcb684', ground: '#cbd8b8', frame: '#ffffff', bg: '#eef2e4', floorTex: 'planks', metalness: 0.2 },
};
const STYLE_NAMES = { scandi: 'Scandinavian', lux: 'Modern luxury', family: 'Family friendly' };
const METALS = ['metal', 'metalLight', 'metalMedium', 'metalDark'];
const M = {};                                   // materiale comune, după nume
let glassMat, TEX, bgDay;
const mat = (name, src) => {
  if (!M[name]) {
    const m = M[name] = new T.MeshStandardMaterial({ color: src?.color?.clone() ?? new T.Color('#ffffff'), roughness: 0.75, metalness: 0 });
    const p = PAL[S3.style], c = p[name];
    if (typeof c === 'string' && c[0] === '#') m.color.set(c);       // materialele noi primesc culorile stilului curent
    if (METALS.includes(name)) { m.metalness = p.metalness; m.roughness = 0.75 - 0.4 * p.metalness; }
  }
  return M[name];
};

// texturi desenate în cod: parchet, marmură
function makeTextures() {
  let seed = 7;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tex = (draw) => {
    const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d'));
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };
  return {
    planks: tex((g) => {
      for (let r = 0; r < 8; r++) {
        let x = -rnd() * 300;
        while (x < 512) {
          const len = 180 + rnd() * 220, v = 222 + rnd() * 33;
          g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, r * 64, len, 64);
          for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(0,0,0,${0.02 + rnd() * 0.03})`; g.fillRect(x, r * 64 + rnd() * 60, len, 1 + rnd() * 2); }
          g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, r * 64, 2, 64);
          x += len;
        }
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, r * 64, 512, 2);
      }
    }),
    marble: tex((g) => {
      g.fillStyle = '#fafafa'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = `rgba(110,110,115,${0.08 + rnd() * 0.2})`; g.lineWidth = 0.5 + rnd() * 2.5;
        g.beginPath(); let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y);
        for (let k = 0; k < 5; k++) { x += (rnd() - 0.3) * 160; y += (rnd() - 0.5) * 120; g.quadraticCurveTo(x - 40, y + 30, x, y); }
        g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, 512, 2); g.fillRect(0, 256, 512, 2); g.fillRect(0, 0, 2, 512); g.fillRect(256, 0, 2, 512);
    }),
  };
}

function init3D() {
  if (!S3.loading) S3.loading = setup3D();
  return S3.loading;
}

async function setup3D() {
  const box = $('#canvas3d');
  let OrbitControls, GLTFLoader;
  try {
    T = await import('three');
    ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
    ({ GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'));
  } catch {
    box.innerHTML = '<p class="err">Couldn\'t load the 3D engine (Three.js). Check your internet connection and reload the page.</p>';
    return false;
  }
  // un dispozitiv fără WebGL (sau cu el oprit) nu poate desena 3D: spunem asta, nu lăsăm vederea goală
  try {
    renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  } catch {
    box.innerHTML = '<p class="err">This device or browser can\'t show the 3D view (WebGL is off or missing). The floor plan and photo modes still work. Try another browser or device for 3D.</p>';
    return false;
  }
  box.querySelector('.loading')?.remove();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // limitat, pentru calculatoare slabe
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.outputColorSpace = T.SRGBColorSpace;
  box.prepend(renderer.domElement);

  scene = new T.Scene();
  bgDay = new T.Color(PAL.scandi.bg);
  scene.background = bgDay.clone();
  camera = new T.PerspectiveCamera(50, 1, 0.05, 300);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.05; // nu lasă camera să intre sub podea

  hemi = new T.HemisphereLight(0xffffff, 0xd9d1c1, 1.6);
  sun = new T.DirectionalLight(0xfff1dc, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(hemi, sun, sun.target);

  TEX = makeTextures();
  ['wall', 'floor', 'ground', 'frame', 'ceil', 'lamp'].forEach((n) => mat(n));
  M.ceil.color.set('#fbfaf7');
  glassMat = new T.MeshStandardMaterial({ color: '#cfe3ea', transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false });
  selBox = new T.Box3Helper(new T.Box3(), 0xb5643c);
  selBox.visible = false;
  scene.add(selBox);

  gltf = new GLTFLoader();
  raycaster = new T.Raycaster();
  pointer = new T.Vector2();
  floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);

  const saved = recall('casamea-3d');
  if (saved) { S3.room = saved.room || S3.room; S3.items = migrateItems(saved.items); S3.style = PAL[saved.style] ? saved.style : 'scandi'; }
  resetHistory('room');
  $('#roomW').value = S3.room.w;
  $('#roomL').value = S3.room.l;
  applyStyle(S3.style, true);

  new ResizeObserver(resize3D).observe(box);
  resize3D();
  // „capture: true” = noi decidem primii dacă atingerea mută mobila sau rotește camera
  box.addEventListener('pointerdown', onDown3D, true);
  setupWalkControls();
  const clock = new T.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (mode !== '3d') return; // nu consumăm procesor când modul 3D e ascuns
    stepFade(dt); stepEvening(dt);
    if (S3.walk) stepWalk(dt); else controls.update();
    if (S3.sel?.obj) selBox.box.setFromObject(S3.sel.obj);
    renderer.render(scene, camera);
  });
  S3.ready = true;
  return true;
}

function resize3D() {
  const box = $('#canvas3d');
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h || !renderer) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

// ---- Pereți cu goluri pentru uși și ferestre ----
// Peretele merge de la (x1,z1) la (x2,z2); „ops” sunt golurile, în metri de la capătul de început.
function buildWall(x1, z1, x2, z2, ops, H, lift) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  if (len < 0.05) return;
  const dx = (x2 - x1) / len, dz = (z2 - z1) / len;
  const g = new T.Group();
  g.position.set(x1, 0, z1);
  g.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
  const piece = (s0, s1, y0, y1, material = M.wall, collide = true, th = WALL_T, shadow = true) => {
    if (s1 - s0 < 0.005 || y1 - y0 < 0.005) return;
    const m = new T.Mesh(new T.BoxGeometry(s1 - s0, y1 - y0, th), material);
    m.position.set((s0 + s1) / 2, (y0 + y1) / 2, 0);
    m.castShadow = shadow; m.receiveShadow = true;
    g.add(m);
    if (collide) wallCols.push({ ax: x1 + dx * s0, az: z1 + dz * s0, bx: x1 + dx * s1, bz: z1 + dz * s1, y0, y1, half: th / 2 });
  };
  const top = H + lift;                         // mici diferențe de înălțime evită pâlpâirea la colțuri
  let cur = -WALL_T / 2;
  for (const o of ops.sort((a, b) => a.from - b.from)) {
    const from = Math.max(o.from, cur), to = Math.min(o.to, len + WALL_T / 2);
    if (to - from < 0.1) continue;
    const bottom = Math.min(o.bottom, top), otop = Math.min(o.top, top);
    piece(cur, from, 0, top);
    if (bottom > 0) piece(from, to, 0, bottom);
    if (otop < top) piece(from, to, otop, top, M.wall, false);
    if (bottom < top) {
      const F = 0.05, FT = WALL_T + 0.03;
      piece(from, from + F, bottom, otop, M.frame, false, FT);
      piece(to - F, to, bottom, otop, M.frame, false, FT);
      if (otop < top) piece(from, to, otop - F, otop, M.frame, false, FT);
      if (o.win) {
        piece(from, to, bottom, bottom + F, M.frame, false, FT);
        if (to - from > 1.2) piece((from + to) / 2 - 0.025, (from + to) / 2 + 0.025, bottom, otop, M.frame, false, FT * 0.6);
        piece(from + F, to - F, bottom + F, otop - F, glassMat, false, 0.015, false);
      }
    }
    cur = to;
  }
  piece(cur, len + WALL_T / 2, 0, top);
  envGroup.add(g);
}

function floorMesh(x0, x1, z0, z1, material, y = 0.002) {
  const w = x1 - x0, d = z1 - z0;
  const geo = new T.PlaneGeometry(w, d), uv = geo.attributes.uv;
  if (material === M.floor) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 1.6, uv.getY(i) * d / 1.6);
  const f = new T.Mesh(geo, material);
  f.rotation.x = -Math.PI / 2; f.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  f.receiveShadow = true;
  envGroup.add(f);
  return f;
}

// Reconstruiește scena: podeaua, pereții și mobila sursei active
function rebuild3D() {
  if (S3.source === 'plan' && !P.mpp) S3.source = 'room';
  const sameSource = S3.built === S3.source;
  if (S3.walk) exitWalk();
  S3.gen++;
  spawned.forEach((g) => scene.remove(g)); // scoate toată mobila veche, inclusiv din planuri anterioare
  spawned.clear();
  for (const list of [P.items, S3.items]) for (const it of list) if (it.obj) it.obj = null;
  if (envGroup) {
    scene.remove(envGroup);
    envGroup.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map && o.material.userData.own) { o.material.map.dispose(); o.material.dispose(); } } });
  }
  envGroup = new T.Group();
  wallCols = [];
  const H = $('#lowWalls').checked ? 1.0 : WALL_H;
  const { w, l } = bounds3D();
  let fx0 = -w / 2, fx1 = w / 2, fz0 = -l / 2, fz1 = l / 2;

  if (S3.source === 'plan') {
    const segs = P.walls.map((s) => [(s[0] - 0.5) * w, (s[1] - 0.5) * l, (s[2] - 0.5) * w, (s[3] - 0.5) * l]);
    if (segs.length) {
      const xs = segs.flatMap((s) => [s[0], s[2]]), zs = segs.flatMap((s) => [s[1], s[3]]);
      fx0 = Math.min(...xs) - WALL_T / 2; fx1 = Math.max(...xs) + WALL_T / 2;
      fz0 = Math.min(...zs) - WALL_T / 2; fz1 = Math.max(...zs) + WALL_T / 2;
    }
    if ($('#planFloor').checked) {
      const tex = new T.TextureLoader().load(P.img);
      tex.colorSpace = T.SRGBColorSpace;
      const m = new T.MeshStandardMaterial({ map: tex, roughness: 1 });
      m.userData.own = true;
      floorMesh(-w / 2, w / 2, -l / 2, l / 2, m);
    } else floorMesh(fx0, fx1, fz0, fz1, M.floor);
    segs.forEach((s, i) => {
      const L = Math.hypot(s[2] - s[0], s[3] - s[1]);
      const ops = P.openings.filter((o) => o.w === i).map((o) => {
        const c = o.t * L, door = o.kind === 'door';
        return { from: c - o.len / 2, to: c + o.len / 2, bottom: door ? 0 : 0.9, top: door ? 2.1 : 2.1, win: !door };
      });
      buildWall(s[0], s[1], s[2], s[3], ops, H, (i % 9) * 0.0007);
    });
  } else {
    floorMesh(fx0, fx1, fz0, fz1, M.floor);
    buildWall(-w / 2, -l / 2, w / 2, -l / 2, [], H, 0);
    buildWall(-w / 2, l / 2, -w / 2, -l / 2, [], H, 0.0007);
  }
  const span = Math.max(fx1 - fx0, fz1 - fz0);
  const ground = new T.Mesh(new T.PlaneGeometry(span + 60, span + 60), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.receiveShadow = true;
  envGroup.add(ground);
  ceiling = new T.Mesh(new T.PlaneGeometry(fx1 - fx0, fz1 - fz0), M.ceil);
  ceiling.rotation.x = Math.PI / 2; ceiling.position.set((fx0 + fx1) / 2, H, (fz0 + fz1) / 2);
  ceiling.castShadow = true; ceiling.visible = false;
  envGroup.add(ceiling);
  S3.floorBox = { x0: fx0, x1: fx1, z0: fz0, z1: fz1 };
  scene.add(envGroup);

  // soarele și umbrele acoperă toată casa
  const cx = (fx0 + fx1) / 2, cz = (fz0 + fz1) / 2, half = span / 2 + 2;
  sun.position.set(cx - half * 0.6, half * 1.3 + 6, cz + half * 0.9);
  sun.target.position.set(cx, 0, cz);
  Object.assign(sun.shadow.camera, { left: -half * 1.3, right: half * 1.3, top: half * 1.3, bottom: -half * 1.3, near: 0.5, far: half * 6 + 20 });
  sun.shadow.camera.updateProjectionMatrix();

  // mobila se încarcă piesă cu piesă; numărătoarea de sus spune cât a mai rămas
  const gen = S3.gen, list = list3D();
  load3D = { total: list.length, done: 0, failed: 0 };
  showLoad3D();
  list.forEach((it) => spawn3D(it).then((ok) => {
    if (gen !== S3.gen) return;
    load3D.done++; if (ok === false) load3D.failed++;
    showLoad3D();
  }));
  select3D(null);

  if (!sameSource) frameCamera(cx, cz, fx1 - fx0, fz1 - fz0);
  S3.built = S3.source;

  $('#srcPlan').classList.toggle('active', S3.source === 'plan');
  $('#srcRoom').classList.toggle('active', S3.source === 'room');
  $('#srcPlan').disabled = !P.mpp;
  $('#srcPlan').title = P.mpp ? '' : 'Set the floor plan scale first';
  $('#roomFields').hidden = S3.source === 'plan';
  $('#planFloorField').hidden = S3.source !== 'plan';
  $('#catalogHint').textContent = S3.source === 'plan'
    ? 'Click a piece to place it in your 3D home.'
    : 'Click a piece to place it in the 3D room.';
  updateControls();
}

// Așază camera astfel încât toată casa (lățime w pe x, lungime l pe z) să încapă în vedere, cât mai mare,
// pe orice formă de ecran. Pe un ecran înalt, o casă lată e privită dinspre latura scurtă, ca să nu rămână o fâșie îngustă.
function frameCamera(cx, cz, w, l) {
  const ELEV = 0.92, FILL = 0.9; // unghiul de privire de sus (rad); cât din vedere poate ocupa casa
  const side = (camera.aspect || 1.5) < 1 && w > l;
  const dir = new T.Vector3(side ? Math.cos(ELEV) : 0, Math.sin(ELEV), side ? 0 : Math.cos(ELEV));
  const target = new T.Vector3(cx, 0.4, cz), p = new T.Vector3();
  const corners = [];
  for (const x of [cx - w / 2, cx + w / 2]) for (const z of [cz - l / 2, cz + l / 2]) for (const y of [0, WALL_H]) corners.push([x, y, z]);
  // pornim de aproape și ne depărtăm până când toate colțurile casei intră în vedere
  let dist = Math.max(w, l) * 0.5;
  for (let i = 0; i < 80; i++) {
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const fits = corners.every(([x, y, z]) => { p.set(x, y, z).project(camera); return Math.abs(p.x) <= FILL && Math.abs(p.y) <= FILL; });
    if (fits) break;
    dist *= 1.05;
  }
  controls.target.copy(target);
}

// Numărătoarea de încărcare a mobilei, peste vederea 3D
let load3D = { total: 0, done: 0, failed: 0 };
function showLoad3D() {
  const el = $('#load3d'), busy = load3D.done < load3D.total;
  el.hidden = !busy;
  if (busy) { el.textContent = `Loading furniture… ${load3D.done} of ${load3D.total}`; return; }
  if (load3D.failed) {
    toast(`${load3D.failed} ${load3D.failed === 1 ? 'piece' : 'pieces'} couldn't be loaded. Check your connection and reload.`);
    load3D.failed = 0;
  }
}

// ---- Mobila ----
function getModel(type) {
  return models[type] ??= gltf.loadAsync(KIT + type + '.glb').then((g) => {
    const root = g.scene;
    root.traverse((o) => {
      if (!o.isMesh) return;
      const swap = (m) => (m.name === 'glass' ? glassMat : mat(m.name || '_defaultMat', m));
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
      o.castShadow = true; o.receiveShadow = true;
    });
    const b = new T.Box3().setFromObject(root), c = b.getCenter(new T.Vector3());
    root.position.set(-c.x, -b.min.y, -c.z);
    return root;
  });
}

async function spawn3D(it) {
  const gen = S3.gen;
  let root;
  try { root = await getModel(it.type); } catch { return false; } // false: piesa nu s-a putut încărca
  if (gen !== S3.gen || it.obj || !list3D().includes(it)) return;
  const g = new T.Group();
  g.add(root.clone());
  g.scale.setScalar(KC.scale);
  const { x, z } = getXZ(it);
  g.position.set(x, it.y || 0, z);
  g.rotation.y = it.rot;
  g.traverse((o) => { if (o.isMesh) o.userData.root = g; });
  g.userData.item = it;
  setObj(it, g);
  spawned.add(g);
  scene.add(g);
  queueLamps();
}

function select3D(it) {
  S3.sel = it;
  selBox.visible = !!it?.obj;
  updateControls();
}

function save3D() { remember('room'); store('casamea-3d', { room: S3.room, items: S3.items, style: S3.style }); }

function setPointer(e) {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
}

// suprafețele pe care se pot pune lucruri mici (mese, blaturi, noptiere): [x0, x1, z0, z1, înălțime]
function supportTops(skip) {
  const tops = [];
  for (const i of list3D()) {
    if (i === skip || !i.obj) continue;
    const d = KC.items[i.type];
    if (!d || d.onTop || d.flat || d.wallY) continue;
    const b = new T.Box3().setFromObject(i.obj);
    if (b.max.y > 0.15 && b.max.y < 1.3) tops.push([b.min.x, b.max.x, b.min.z, b.max.z, b.max.y]);
  }
  return tops;
}
const topAt = (tops, x, z) => tops.reduce((h, t) => (x >= t[0] && x <= t[1] && z >= t[2] && z <= t[3] && t[4] > h ? t[4] : h), 0);

function onDown3D(e) {
  if (!S3.ready) return;
  if (S3.walk) { startLook(e); return; }
  if (e.target.closest('.joy')) return;
  setPointer(e);
  const hits = raycaster.intersectObjects(list3D().map((i) => i.obj).filter(Boolean), true);
  if (!hits.length) { select3D(null); return; } // lăsăm OrbitControls să rotească scena
  e.stopPropagation();
  const g = hits[0].object.userData.root;
  const it = g.userData.item;
  select3D(it);
  controls.enabled = false;
  const p = new T.Vector3();
  floorPlane.constant = 0;
  if (!raycaster.ray.intersectPlane(floorPlane, p)) p.set(g.position.x, 0, g.position.z);
  const off = { x: g.position.x - p.x, z: g.position.z - p.z };
  const onTop = KC.items[it.type]?.onTop;
  const tops = onTop ? supportTops(it) : null;
  const el = renderer.domElement;
  el.setPointerCapture(e.pointerId);
  const move = (ev) => {
    setPointer(ev);
    if (raycaster.ray.intersectPlane(floorPlane, p)) {
      setXZ(it, p.x + off.x, p.z + off.z);
      const q = getXZ(it);
      if (onTop) it.y = topAt(tops, q.x, q.z);
      g.position.set(q.x, it.y || 0, q.z);
    }
  };
  const up = () => {
    controls.enabled = true;
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    saveActive();
    queueLamps();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

async function add3D(type) {
  if (!(await init3D())) return false;
  const d = KC.items[type];
  const it = { type, rot: 0, y: d.wallY || 0 };
  const t = controls.target;
  setXZ(it, t.x + rand(-0.4, 0.4), t.z + rand(-0.4, 0.4));
  list3D().push(it);
  await spawn3D(it);
  if (d.onTop && it.obj) {
    const q = getXZ(it);
    it.y = topAt(supportTops(it), q.x, q.z);
    it.obj.position.y = it.y;
  }
  select3D(it);
  saveActive();
  return true;
}

function delete3D() {
  if (!S3.sel) return;
  if (S3.sel.obj) { scene.remove(S3.sel.obj); spawned.delete(S3.sel.obj); }
  if (S3.source === 'plan') P.items = P.items.filter((i) => i !== S3.sel);
  else S3.items = S3.items.filter((i) => i !== S3.sel);
  select3D(null);
  saveActive();
  queueLamps();
}

// ---- Stil cu tranziție lină ----
function applyStyle(s, instant) {
  const p = PAL[s];
  if (instant || !S3.ready) {
    for (const k in p) if (M[k] && typeof p[k] === 'string' && p[k][0] === '#') M[k].color.set(p[k]);
    bgDay.set(p.bg);
    for (const n of METALS) if (M[n]) { M[n].metalness = p.metalness; M[n].roughness = 0.75 - 0.4 * p.metalness; }
    M.floor.map = TEX[p.floorTex]; M.floor.needsUpdate = true;
    if (!S3.eve) scene.background.copy(bgDay);
    return;
  }
  const from = {};
  for (const k in p) if (M[k]) from[k] = M[k].color.clone();
  S3.fade = { t: 0, from, bg: bgDay.clone(), metal: M.metal?.metalness ?? 0.25, swapped: false };
}
function setStyle3D(s) {
  if (!PAL[s] || s === S3.style) return;
  S3.style = s;
  document.querySelectorAll('#styleSeg button').forEach((b) => b.classList.toggle('active', b.dataset.style === s));
  applyStyle(s, false);
  toast(STYLE_NAMES[s]);
  save3D();
}
function stepFade(dt) {
  const f = S3.fade;
  if (!f) return;
  f.t = Math.min(1, f.t + dt / 0.8);
  const e = f.t * f.t * (3 - 2 * f.t), p = PAL[S3.style];
  for (const k in f.from) M[k].color.copy(f.from[k]).lerp(new T.Color(p[k]), e);
  bgDay.copy(f.bg).lerp(new T.Color(p.bg), e);
  for (const n of METALS) if (M[n]) { M[n].metalness = f.metal + (p.metalness - f.metal) * e; M[n].roughness = 0.75 - 0.4 * M[n].metalness; }
  if (!f.swapped && f.t >= 0.5) { M.floor.map = TEX[p.floorTex]; M.floor.needsUpdate = true; f.swapped = true; }
  if (f.t >= 1) S3.fade = null;
}

// ---- Seara: lămpile din casă se aprind ----
let lampTimer;
function queueLamps() { clearTimeout(lampTimer); lampTimer = setTimeout(refreshLamps, 50); }
function refreshLamps() {
  lampLights.forEach((l) => scene.remove(l));
  lampLights = [];
  const lamps = list3D().filter((i) => i.obj && /^lamp/.test(i.type)).slice(0, 8);
  for (const it of lamps) {
    const b = new T.Box3().setFromObject(it.obj), c = b.getCenter(new T.Vector3());
    const l = new T.PointLight(0xffc983, 0, 6.5, 1.6);
    l.position.set(c.x, /Ceiling/.test(it.type) ? b.min.y - 0.1 : b.max.y - 0.1, c.z);
    scene.add(l);
    lampLights.push(l);
  }
}
const NIGHT = '#141a24';
function stepEvening(dt) {
  S3.eve += Math.sign(S3.eveTarget - S3.eve) * Math.min(Math.abs(S3.eveTarget - S3.eve), dt / 0.8);
  const e = S3.eve;
  sun.intensity = 2.4 + (0.04 - 2.4) * e;
  hemi.intensity = 1.6 + (0.18 - 1.6) * e;
  renderer.toneMappingExposure = S3.walk ? 1.25 - 0.2 * e : 1;
  for (const l of lampLights) l.intensity = 3.2 * e;
  M.lamp.emissive.copy(M.lamp.color); M.lamp.emissiveIntensity = 1.6 * e;
  scene.background.copy(bgDay).lerp(new T.Color(NIGHT), e);
  // o casă fără lămpi primește o lumină caldă slabă, ca să nu fie complet întuneric
  if (e > 0 && !lampLights.length) hemi.intensity = Math.max(hemi.intensity, 0.45);
}

// ---- Plimbă-te prin casă (la înălțimea ochilor, cu pereți și mobilă solide) ----
const keys = new Set();
const stick = { x: 0, y: 0, id: null };
let look = null;
function setupWalkControls() {
  addEventListener('keydown', (e) => {
    if (!S3.walk || ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
    if (e.key === 'Escape') exitWalk();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const joy = $('#joy'), knob = joy.querySelector('.k');
  const moveStick = (e) => {
    const r = joy.getBoundingClientRect(), max = 38;
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    stick.x = dx / max; stick.y = dy / max;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  };
  joy.addEventListener('pointerdown', (e) => { e.stopPropagation(); stick.id = e.pointerId; joy.setPointerCapture(e.pointerId); moveStick(e); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) moveStick(e); });
  const end = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
  const el = renderer.domElement;
  el.addEventListener('pointermove', (e) => {
    if (!look || e.pointerId !== look.id) return;
    S3.walk.yaw -= (e.clientX - look.x) * 0.0045;
    S3.walk.pitch = clamp(S3.walk.pitch - (e.clientY - look.y) * 0.0035, -1.1, 1.1);
    look.x = e.clientX; look.y = e.clientY;
  });
  const endLook = (e) => { if (look && e.pointerId === look.id) look = null; };
  el.addEventListener('pointerup', endLook); el.addEventListener('pointercancel', endLook);
}
function startLook(e) {
  if (e.target.closest('.joy')) return;
  e.stopPropagation();
  look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  renderer.domElement.setPointerCapture(e.pointerId);
}
function furnitureCols() {
  const out = [];
  for (const i of list3D()) {
    if (!i.obj) continue;
    const d = KC.items[i.type];
    if (!d || d.flat) continue;
    const b = new T.Box3().setFromObject(i.obj);
    if (b.max.y - b.min.y < 0.05 || b.min.y > 1.75) continue;
    out.push([b.min.x + 0.04, b.max.x - 0.04, b.min.z + 0.04, b.max.z - 0.04]);
  }
  return out;
}
function blocked(x, z) {
  const fb = S3.floorBox;
  if (x < fb.x0 - 6 || x > fb.x1 + 6 || z < fb.z0 - 6 || z > fb.z1 + 6) return true;
  for (const c of wallCols) {
    if (c.y0 > 1.75 || c.y1 < 0.1) continue;
    const vx = c.bx - c.ax, vz = c.bz - c.az, L2 = vx * vx + vz * vz || 1;
    const t = clamp(((x - c.ax) * vx + (z - c.az) * vz) / L2, 0, 1);
    if (Math.hypot(x - (c.ax + vx * t), z - (c.az + vz * t)) < BODY_R + c.half) return true;
  }
  for (const [x0, x1, z0, z1] of S3.walk.cols) {
    const dx = x - clamp(x, x0, x1), dz = z - clamp(z, z0, z1);
    if (dx * dx + dz * dz < BODY_R * BODY_R) return true;
  }
  return false;
}
// intrăm pe ușa cea mai depărtată de centru (de obicei cea de la intrare), cu fața spre interior
function doorStart() {
  if (S3.source !== 'plan') return null;
  const { w, l } = bounds3D(), fb = S3.floorBox, cx = (fb.x0 + fb.x1) / 2, cz = (fb.z0 + fb.z1) / 2;
  let best = null;
  for (const o of P.openings) {
    const s = P.walls[o.w];
    if (o.kind !== 'door' || !s) continue;
    const x1 = (s[0] - 0.5) * w, z1 = (s[1] - 0.5) * l, x2 = (s[2] - 0.5) * w, z2 = (s[3] - 0.5) * l;
    const L = Math.hypot(x2 - x1, z2 - z1) || 1, px = x1 + (x2 - x1) * o.t, pz = z1 + (z2 - z1) * o.t;
    let nx = -(z2 - z1) / L, nz = (x2 - x1) / L;
    if ((cx - px) * nx + (cz - pz) * nz < 0) { nx = -nx; nz = -nz; }
    const d = Math.hypot(px - cx, pz - cz);
    if (!best || d > best.d) best = { d, x: px + nx * 0.7, z: pz + nz * 0.7, yaw: Math.atan2(-nx, -nz) };
  }
  return best;
}
function enterWalk() {
  if (!S3.ready || S3.walk) return;
  select3D(null);
  const fb = S3.floorBox, door = doorStart();
  let x = door ? door.x : clamp(controls.target.x, fb.x0 + 0.3, fb.x1 - 0.3), z = door ? door.z : clamp(controls.target.z, fb.z0 + 0.3, fb.z1 - 0.3);
  const dir = new T.Vector3(); camera.getWorldDirection(dir);
  S3.walk = { yaw: door ? door.yaw : Math.atan2(-dir.x, -dir.z), pitch: -0.05, back: { pos: camera.position.clone(), target: controls.target.clone() }, cols: furnitureCols() };
  // dacă punctul de start e în perete sau în mobilă, căutăm un loc liber în apropiere
  if (blocked(x, z)) {
    outer: for (let r = 0.3; r < 4; r += 0.3) for (let a = 0; a < 6.28; a += 0.5) {
      const nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r;
      if (!blocked(nx, nz)) { x = nx; z = nz; break outer; }
    }
  }
  Object.assign(S3.walk, { x, z });
  controls.enabled = false;
  ceiling.visible = !$('#lowWalls').checked;
  $('#btnWalk').classList.add('active');
  setBtn($('#btnWalk'), 'stop', 'Stop walking');
  $('#joy').hidden = !matchMedia('(pointer:coarse)').matches;
  toast(matchMedia('(pointer:coarse)').matches ? 'Move with the stick · drag to look around' : 'Arrow keys or WASD to move · drag to look · Esc to stop');
  updateControls();
}
function exitWalk() {
  const w = S3.walk;
  if (!w) return;
  S3.walk = null;
  look = null; keys.clear();
  camera.position.copy(w.back.pos);
  controls.target.copy(w.back.target);
  camera.lookAt(controls.target);
  controls.enabled = true;
  if (ceiling) ceiling.visible = false;
  $('#btnWalk').classList.remove('active');
  setBtn($('#btnWalk'), 'walk', 'Walk inside');
  $('#joy').hidden = true;
  updateControls();
}
function stepWalk(dt) {
  const w = S3.walk;
  let f = stick.y ? -stick.y : 0, s = stick.x;
  if (keys.has('ArrowUp') || keys.has('KeyW')) f += 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) f -= 1;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) s -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) s += 1;
  const len = Math.hypot(f, s);
  if (len > 1) { f /= len; s /= len; }
  const sp = (keys.has('ShiftLeft') ? 2.6 : 1.5) * dt;
  const sy = Math.sin(w.yaw), cy = Math.cos(w.yaw);
  const mx = (-sy * f + cy * s) * sp, mz = (-cy * f - sy * s) * sp;
  if (!blocked(w.x + mx, w.z)) w.x += mx;
  if (!blocked(w.x, w.z + mz)) w.z += mz;
  camera.position.set(w.x, EYE, w.z);
  camera.quaternion.setFromEuler(new T.Euler(w.pitch, w.yaw, 0, 'YXZ'));
}

function onRoomSize() {
  const w = clamp(parseFloat($('#roomW').value) || 4, 2, 12);
  const l = clamp(parseFloat($('#roomL').value) || 5, 2, 12);
  S3.room = { w, l };
  for (const it of S3.items) setXZ(it, it.x, it.z); // mobila rămâne în interiorul camerei
  S3.built = null;
  rebuild3D();
  save3D();
}
$('#roomW').addEventListener('change', onRoomSize);
$('#roomL').addEventListener('change', onRoomSize);
const keepView = () => { if (S3.ready) { const s = S3.built; rebuild3D(); S3.built = s; } };
$('#lowWalls').addEventListener('change', keepView);
$('#planFloor').addEventListener('change', keepView);
document.querySelectorAll('[data-src]').forEach((b) => {
  b.onclick = () => { S3.source = b.dataset.src; rebuild3D(); };
});
document.querySelectorAll('#styleSeg button').forEach((b) => { b.onclick = () => setStyle3D(b.dataset.style); });
$('#btnWalk').onclick = () => (S3.walk ? exitWalk() : enterWalk());
$('#btnEvening').onclick = () => {
  S3.eveTarget = S3.eveTarget ? 0 : 1;
  $('#btnEvening').classList.toggle('active', !!S3.eveTarget);
  setBtn($('#btnEvening'), S3.eveTarget ? 'sun' : 'moon', S3.eveTarget ? 'Day' : 'Evening');
  refreshLamps();
};

$('#btnRotate3d').onclick = () => {
  if (!S3.sel) return;
  S3.sel.rot = (S3.sel.rot + Math.PI / 4) % (Math.PI * 2);
  if (S3.sel.obj) S3.sel.obj.rotation.y = S3.sel.rot;
  saveActive();
};
$('#btnDelete3d').onclick = delete3D;
$('#btnExport3d').onclick = () => {
  if (!S3.ready) return;
  select3D(null);
  renderer.render(scene, camera);
  showModal(renderer.domElement.toDataURL('image/jpeg', 0.92));
};
let clearArmed = false;
$('#btnClear3d').onclick = () => {
  if (!S3.ready) return;
  if (!clearArmed) {
    clearArmed = true;
    toast('Press again within 3 seconds to remove all furniture.');
    setTimeout(() => (clearArmed = false), 3000);
    return;
  }
  clearArmed = false;
  list3D().forEach((i) => i.obj && scene.remove(i.obj));
  if (S3.source === 'plan') P.items = []; else S3.items = [];
  select3D(null);
  saveActive();
  queueLamps();
};

// =====================================================================
// 5. ELEMENTE COMUNE: catalog, culoare, file, taste, fereastra de salvare
// =====================================================================
function selected() { return mode === 'plan' ? P.sel : mode === 'foto' ? S2.sel : S3.sel; }

function updateControls() {
  ['#btnDelete2d', '#btnFlip2d', '#btnFront2d'].forEach((s) => ($(s).disabled = !S2.sel));
  ['#btnDelete3d', '#btnRotate3d'].forEach((s) => ($(s).disabled = !S3.sel || !!S3.walk));
  ['#btnDeletePlan', '#btnRotatePlan'].forEach((s) => ($(s).disabled = !P.sel));
  // culoarea se alege doar pe poză; în plan și în 3D culorile vin din stilul ales
  $('#colorPick').disabled = !S2.sel;
  if (S2.sel) $('#colorPick').value = S2.sel.color;
  // bara piesei alese: numele piesei și acțiunile modului curent
  const sel = mode === 'plan' ? P.sel : mode === 'foto' ? S2.sel : S3.walk ? null : S3.sel;
  const bar = $('#selBar');
  bar.hidden = !sel;
  if (sel) {
    $('#selName').textContent = mode === 'foto' ? CATALOG[sel.type].name : kName(sel.type);
    bar.querySelectorAll('.sel-group').forEach((g) => (g.hidden = g.dataset.mode !== mode));
  }
  document.body.classList.toggle('has-sel', !!sel);
  // mesajul scurt și capătul paginii se ridică deasupra barei
  document.documentElement.style.setProperty('--sel-h', sel ? bar.offsetHeight + 12 + 'px' : '0px');
  updateUndo();
}

$('#colorPick').addEventListener('input', (e) => {
  const sel = S2.sel;
  if (mode !== 'foto' || !sel) return;
  sel.color = e.target.value;
  const el = [...stage.querySelectorAll('.item')].find((x) => x._item === sel);
  if (el) el.querySelector('img').src = svgURL(sel.type, sel.color);
  save2D();
});

// Catalogul din stânga: pe poză piesele desenate, în plan și în 3D modelele Kenney, pe categorii
const itemsBox = $('#items');
// ---- Catalogul ca panou, pe telefon ----
const catalogEl = $('#catalog');
// cât e deschis panoul, restul paginii nu primește focus (Tab rămâne în panou)
const behindSheet = () => document.querySelectorAll('header, .view, #selBar, #btnCatalog');
function openCatalog() {
  catalogEl.classList.add('open');
  $('#btnCatalog').setAttribute('aria-expanded', 'true');
  behindSheet().forEach((el) => (el.inert = true));
  $('#catalogClose').focus();
}
function closeCatalog(returnFocus = true) {
  if (!catalogEl.classList.contains('open')) return;
  catalogEl.classList.remove('open');
  $('#btnCatalog').setAttribute('aria-expanded', 'false');
  behindSheet().forEach((el) => (el.inert = false));
  if (returnFocus && isPhone()) $('#btnCatalog').focus({ preventScroll: true });
}
$('#btnCatalog').onclick = () => (catalogEl.classList.contains('open') ? closeCatalog() : openCatalog());
$('#catalogClose').onclick = () => closeCatalog();
$('#catalogBackdrop').onclick = () => closeCatalog();
// ecranul s-a lărgit sau s-a îngustat: catalogul revine la locul lui, iar textele de ajutor se potrivesc
phoneQuery.addEventListener('change', () => { closeCatalog(false); updatePlanHint(); });

// Aduce piesa aleasă la mijlocul ecranului (pe telefon planul poate fi mai jos, iar mesajul scurt stă jos)
function showSelected() {
  const el = mode === 'plan' ? planStage.querySelector('.pitem.selected') : mode === 'foto' ? stage.querySelector('.item.selected') : $('#canvas3d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
}

// Alegerea unei piese din catalog. Pe telefon panoul se închide, piesa e adusă în față și un mesaj scurt o confirmă.
async function pick(add, name) {
  const phone = isPhone();
  if (phone) closeCatalog();
  const added = await add();
  if (phone && added) { toast(name + ' added'); showSelected(); }
}

let catTab = 0;
function renderCatalog() {
  itemsBox.textContent = '';
  const tabs = $('#catTabs');
  tabs.textContent = '';
  if (mode === 'foto' || !KC) {
    tabs.hidden = true;
    for (const [type, d] of Object.entries(CATALOG)) {
      const b = document.createElement('button');
      b.className = 'cat-item';
      b.title = `${TOP[type].size[0]} × ${TOP[type].size[1]} m`;
      b.innerHTML = `<img src="${svgURL(type, d.color)}" alt=""><span>${d.name}</span>`;
      b.onclick = () => pick(() => add2D(type), d.name);
      itemsBox.appendChild(b);
    }
    return;
  }
  tabs.hidden = false;
  KC.categories.forEach(([name], i) => {
    const t = document.createElement('button');
    t.textContent = name;
    t.classList.toggle('active', i === catTab);
    t.onclick = () => { catTab = i; renderCatalog(); };
    tabs.appendChild(t);
  });
  for (const type of KC.categories[catTab][1]) {
    const d = KC.items[type];
    const b = document.createElement('button');
    b.className = 'cat-item';
    b.title = `${d.size[0].toFixed(2)} × ${d.size[1].toFixed(2)} m`;
    const img = document.createElement('img');
    img.src = KIT + 'thumbs/' + type + '.webp'; img.alt = ''; img.loading = 'lazy';
    const span = document.createElement('span');
    span.textContent = d.name;
    b.append(img, span);
    b.onclick = () => pick(() => (mode === 'plan' ? addPlan(type) : add3D(type)), d.name);
    itemsBox.appendChild(b);
  }
}

// Comutarea între moduri
const HINTS = {
  plan: 'Click a piece to place it on the plan at real size.',
  foto: 'Click a piece to add it to the photo.',
};
document.querySelectorAll('.tab').forEach((tab) => {
  tab.onclick = async () => {
    mode = tab.dataset.mode;
    closeCatalog(false);
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === tab));
    $('#planView').classList.toggle('active', mode === 'plan');
    $('#fotoView').classList.toggle('active', mode === 'foto');
    $('#view3d').classList.toggle('active', mode === '3d');
    if (HINTS[mode]) $('#catalogHint').textContent = HINTS[mode];
    if (mode !== '3d' && S3.walk) exitWalk();
    renderCatalog();
    if (mode === 'plan') renderPlan();
    updateControls(); // imediat: bara piesei alese în alt mod nu rămâne pe ecran cât se încarcă vederea 3D
    if (mode === '3d' && (await init3D())) { resize3D(); rebuild3D(); }
    updateControls();
  };
});

// Taste rapide: Delete/Backspace = șterge, R = rotește, Esc = termină peretele / renunță
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && catalogEl.classList.contains('open')) { closeCatalog(); return; }
  if (e.key === 'Escape' && mode === 'plan') {
    if (P.tool === 'wall' && P.chain) { P.chain = null; P.hover = null; renderWalls(); } else setTool('select');
    return;
  }
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
  // Săgețile mută piesa aleasă: 5 cm pe plan (25 cm cu Shift), 1% pe poză (5% cu Shift).
  // Doar când focusul e pe piesă, pe plan/poză sau nicăieri; pe butoane și file săgețile rămân ale lor.
  const ae = document.activeElement;
  const free = ae === document.body || ae === planStage || ae === stage || ae.classList.contains('pitem') || ae.classList.contains('item');
  if (e.key.startsWith('Arrow') && free) {
    const dx = (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'), dy = (e.key === 'ArrowDown') - (e.key === 'ArrowUp');
    if (mode === 'plan' && P.sel && P.tool === 'select') {
      const step = e.shiftKey ? 0.25 : 0.05;
      P.sel.u = clamp(P.sel.u + (dx * step) / planW(), 0, 1);
      P.sel.v = clamp(P.sel.v + (dy * step) / planH(), 0, 1);
      const el = [...planStage.querySelectorAll('.pitem')].find((x) => x._item === P.sel);
      if (el) stylePItem(el, P.sel);
      savePlan(); e.preventDefault();
    } else if (mode === 'foto' && S2.sel) {
      const step = e.shiftKey ? 5 : 1;
      S2.sel.x = clamp(S2.sel.x + dx * step, 0, 100);
      S2.sel.y = clamp(S2.sel.y + dy * step, 0, 100);
      const el = [...stage.querySelectorAll('.item')].find((x) => x._item === S2.sel);
      if (el) styleItem(el, S2.sel);
      save2D(); e.preventDefault();
    }
    return;
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (mode === 'plan') deletePlan(); else if (mode === 'foto') delete2D(); else delete3D();
  }
  if (e.key === 'r' || e.key === 'R') {
    if (mode === 'plan') $('#btnRotatePlan').click();
    if (mode === '3d') $('#btnRotate3d').click();
  }
});

function showModal(url) {
  $('#modalImg').src = url;
  $('#modalDownload').href = url;
  $('#modal').hidden = false;
}
$('#modalClose').onclick = () => ($('#modal').hidden = true);
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('#modal').hidden = true; });

// Pornire: reîncarcă proiectele salvate sau exemplele demonstrative
(async () => {
  try { KC = await fetch(KIT + 'catalog.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  catch { KC = { scale: 1.9, categories: [], items: {} }; toast("Couldn't load the furniture catalogue. Check your connection and reload."); }
  renderCatalog();
  const sp = recall('casamea-plan');
  if (sp && !sp.isDemo && sp.img) {
    await setPlanImage(sp.img, sp.natW, sp.natH);
    Object.assign(P, { mpp: sp.mpp, isDemo: false, walls: sp.walls || [], openings: sp.openings || [], items: migrateItems(sp.items) });
  } else {
    await setPlanImage(demoPlan(), 1200, 800);
    const own = sp?.walls?.length;
    Object.assign(P, {
      mpp: 0.01, isDemo: true,
      walls: own ? sp.walls : DEMO_WALLS,
      openings: own ? sp.openings || [] : DEMO_OPENINGS.map((o) => ({ ...o })),
      items: sp?.items?.length ? migrateItems(sp.items) : DEMO_ITEMS.map((i) => ({ ...i })),
    });
  }
  renderPlan();

  const saved = recall('casamea-2d');
  if (saved?.photo) await setPhoto(saved.photo, false);
  else await setPhoto(demoRoom(), true);
  S2.items = saved?.items || [];
  render2D();
  resetHistory('plan');
  resetHistory('foto');
})();
