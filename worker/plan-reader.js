// CasaMea plan reader – Cloudflare Worker
// Primește imaginea unui plan de casă și întoarce pereții, ușile, ferestrele, camerele și scara, ca JSON.
// Rulează pe planul gratuit Workers AI: nu există nicio cheie API de ascuns, modelul e legat prin „binding”-ul AI.
//
// POST /  body: { "image": "data:image/jpeg;base64,..." }
// răspuns: { "plan": { scale, walls, openings, rooms }, "model": "..." }

const SYSTEM = `You read architectural floor plans and answer with JSON only.
All coordinates are integers from 0 to 1000: x is measured from the left edge of the image, y from the top edge
(0 = left/top edge, 1000 = right/bottom edge), whatever the image proportions.`;

const PROMPT = `Read this floor plan. Return exactly one JSON object, no other text, with these keys:

"scale": the longest overall dimension line you can read, as {"meters": number, "x1": int, "y1": int, "x2": int, "y2": int}
         where (x1,y1) and (x2,y2) are the two ends of that dimension line. Read the number written on it (e.g. 11,65 means 11.65 m).
"walls": every wall as a straight segment along its centre line, [x1, y1, x2, y2]. Include outer walls and inner walls.
         Split a wall where another wall meets it. Do not include furniture, stairs, dimension lines or hatching.
         Horizontal walls must have y1 = y2 and vertical walls x1 = x2.
"openings": every door and window as {"type": "door" or "window", "x": int, "y": int, "width_m": number}
         where (x, y) is the centre of the opening on its wall. Read the width from the plan when written (e.g. 0,90 → 0.9).
"rooms": every room as {"name": string, "area_m2": number or null, "x": int, "y": int} with (x, y) near the room's label.

Be precise with coordinates: walls must sit on the thick dark lines of the drawing.`;

const json = (data, status, headers) =>
  new Response(JSON.stringify(data), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

// scoate obiectul JSON din răspunsul modelului (uneori vine între ``` sau cu text în jur)
function extractJSON(text) {
  if (!text) return null;
  const s = String(text).replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch { return null; }
}

// păstrăm doar ce are forma corectă, ca aplicația să primească date curate
const num = (v) => typeof v === 'number' && Number.isFinite(v);
function clean(p) {
  const inRange = (v) => num(v) && v >= -50 && v <= 1050;
  const out = { scale: null, walls: [], openings: [], rooms: [] };
  const sc = p.scale;
  if (sc && num(sc.meters) && sc.meters > 0.5 && sc.meters < 200 && [sc.x1, sc.y1, sc.x2, sc.y2].every(inRange)) {
    out.scale = { meters: sc.meters, x1: sc.x1, y1: sc.y1, x2: sc.x2, y2: sc.y2 };
  }
  // pereții pot veni ca [x1,y1,x2,y2], ca {x1,y1,x2,y2} sau ca {start:[x,y], end:[x,y]}
  for (const w of Array.isArray(p.walls) ? p.walls : []) {
    const seg = Array.isArray(w) ? w
      : w && Array.isArray(w.start) && Array.isArray(w.end) ? [w.start[0], w.start[1], w.end[0], w.end[1]]
      : w ? [w.x1, w.y1, w.x2, w.y2] : null;
    if (seg && seg.length === 4 && seg.every(inRange)) out.walls.push(seg.map(Number));
  }
  for (const o of Array.isArray(p.openings) ? p.openings : []) {
    if (o && (o.type === 'door' || o.type === 'window') && inRange(o.x) && inRange(o.y)) {
      out.openings.push({ type: o.type, x: o.x, y: o.y, width_m: num(o.width_m) ? o.width_m : null });
    }
  }
  for (const r of Array.isArray(p.rooms) ? p.rooms : []) {
    if (r && typeof r.name === 'string' && inRange(r.x) && inRange(r.y)) {
      out.rooms.push({ name: r.name.slice(0, 60), area_m2: num(r.area_m2) ? r.area_m2 : null, x: r.x, y: r.y });
    }
  }
  out.walls = out.walls.slice(0, 200); out.openings = out.openings.slice(0, 150); out.rooms = out.rooms.slice(0, 60);
  return out;
}

async function askModel(env, model, image) {
  const opts = { max_tokens: 3000, temperature: 0.1 };
  // majoritatea modelelor noi primesc imaginea în mesaj (formatul OpenAI)
  try {
    return await env.AI.run(model, {
      ...opts,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: image } }] },
      ],
    });
  } catch (first) {
    // unele modele (ex. Llama 3.2 Vision) primesc imaginea într-un câmp separat
    try {
      return await env.AI.run(model, { ...opts, image, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: PROMPT }] });
    } catch {
      throw first;
    }
  }
}

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const origin = request.headers.get('Origin') || '';
    const okOrigin = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : allowed[0] || '',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: 'Send the plan with POST.' }, 405, cors);
    if (!okOrigin) return json({ error: 'This address may not use the plan reader.' }, 403, cors);

    const body = await request.json().catch(() => null);
    const image = body?.image;
    if (typeof image !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) {
      return json({ error: 'Send the plan as a JPEG, PNG or WebP data URL in "image".' }, 400, cors);
    }
    if (image.length > 4_000_000) return json({ error: 'The image is too large. Use at most about 3 MB.' }, 413, cors);

    // limita zilnică: cu KV e exactă; fără KV, Cloudflare oprește oricum la limita gratuită
    const limit = parseInt(env.DAILY_LIMIT || '25', 10);
    if (env.USAGE) {
      const day = new Date().toISOString().slice(0, 10);
      const used = parseInt((await env.USAGE.get(day)) || '0', 10);
      if (used >= limit) return json({ error: 'The daily limit for reading plans is reached. Try again tomorrow.' }, 429, cors);
      await env.USAGE.put(day, String(used + 1), { expirationTtl: 3 * 86400 });
    }

    const model = env.MODEL || '@cf/meta/llama-4-scout-17b-16e-instruct';
    let out;
    try { out = await askModel(env, model, image); }
    catch (e) { return json({ error: 'The AI model did not answer: ' + String(e?.message || e).slice(0, 300) }, 502, cors); }

    const raw = typeof out === 'string' ? out
      : typeof out?.response === 'object' && out.response ? out.response
      : out?.response ?? out?.choices?.[0]?.message?.content ?? '';
    const parsed = typeof raw === 'object' ? raw : extractJSON(raw);
    const debug = body.debug === true ? { raw: typeof raw === 'object' ? raw : String(raw).slice(0, 6000), keys: Object.keys(out || {}) } : undefined;
    if (!parsed) return json({ error: 'The AI answer could not be read. Try again.', debug }, 502, cors);
    return json({ plan: clean(parsed), model, debug }, 200, cors);
  },
};
