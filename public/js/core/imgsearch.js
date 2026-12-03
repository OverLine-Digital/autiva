// Recherche par photo : on compare l'image envoyée aux photos des annonces (couleurs, formes, contours), dans le navigateur.
// Limite : c'est une ressemblance visuelle, pas une reconnaissance de la marque ou du modèle.
import { $, $$, e } from './utils.js';
import { fetchV } from '../data/vehicles.js';
import { normTxt } from '../data/places.js';
import { CATIMG, CATS } from '../data/catalog.js';
import { DEMO } from '../config.js';
import { card } from '../components/ui.js';

const FS_SIZE = 48, featCache = new Map();
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src });
const unitVec = a => { let n = 0; for (const v of a) n += v * v; n = Math.sqrt(n) || 1; return a.map(v => v / n) };
const cos = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s };
function features(img) {
  const c = document.createElement('canvas'); c.width = c.height = FS_SIZE; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.fillRect(0, 0, FS_SIZE, FS_SIZE); const r = Math.max(FS_SIZE / img.width, FS_SIZE / img.height), w = img.width * r, h = img.height * r; x.drawImage(img, (FS_SIZE - w) / 2, (FS_SIZE - h) / 2, w, h);
  const d = x.getImageData(0, 0, FS_SIZE, FS_SIZE).data, hist = new Array(28).fill(0), gray = new Float32Array(FS_SIZE * FS_SIZE), th = new Array(8).fill(0);
  for (let y = 0; y < FS_SIZE; y++) for (let xx = 0; xx < FS_SIZE; xx++) {
    const i = (y * FS_SIZE + xx) * 4, R = d[i] / 255, G = d[i + 1] / 255, B = d[i + 2] / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), v = mx, sat = mx ? (mx - mn) / mx : 0;
    gray[y * FS_SIZE + xx] = .299 * R + .587 * G + .114 * B;
    const wt = Math.exp(-(((xx - FS_SIZE / 2) / (FS_SIZE * .6)) ** 2 + ((y - FS_SIZE / 2) / (FS_SIZE * .6)) ** 2));   // le centre compte plus que les bords
    if (sat > .22 && v > .18) { let hh = mx === R ? (G - B) / (mx - mn) : mx === G ? 2 + (B - R) / (mx - mn) : 4 + (R - G) / (mx - mn); hh = ((hh * 60) + 360) % 360; hist[Math.floor(hh / 30) % 12 + (v > .55 ? 12 : 0)] += wt }
    else hist[24 + (v < .2 ? 0 : v < .5 ? 1 : v < .8 ? 2 : 3)] += wt;
  }
  for (let y = 1; y < FS_SIZE - 1; y++) for (let xx = 1; xx < FS_SIZE - 1; xx++) { const gx = gray[y * FS_SIZE + xx + 1] - gray[y * FS_SIZE + xx - 1], gy = gray[(y + 1) * FS_SIZE + xx] - gray[(y - 1) * FS_SIZE + xx], m = Math.hypot(gx, gy); if (m > .04) th[Math.floor(((Math.atan2(gy, gx) + Math.PI) / (2 * Math.PI)) * 8) % 8] += m }
  const g8 = []; for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) { let s = 0; for (let y = 0; y < 6; y++) for (let xx = 0; xx < 6; xx++) s += gray[(by * 6 + y) * FS_SIZE + bx * 6 + xx]; g8.push(s / 36) }
  const mean = g8.reduce((a, b) => a + b, 0) / 64; const g8n = unitVec(g8.map(v => v - mean));
  return { c: unitVec(hist), s: g8n, e: unitVec(th) };
}
const sim = (a, b) => (1.0 * cos(a.c, b.c) + 0.55 * cos(a.s, b.s) + 0.7 * cos(a.e, b.e)) / 2.25;
export const pct = s => Math.round(Math.max(0, Math.min(1, (s - .52) / .46)) * 100);
const imgOf = v => v.img || (DEMO ? CATIMG[v.cat] : '') || '';
async function candidates() {
  const [a, b] = await Promise.all([fetchV({ limit: 200 }), fetchV({ mode: 'location', limit: 100 })]), seen = new Set(), out = [];
  for (const v of [...a, ...b]) if (!seen.has(v.id) && imgOf(v)) { seen.add(v.id); out.push(v) } return out;
}
async function featOf(src) { if (!featCache.has(src)) featCache.set(src, loadImg(src).then(features).catch(() => null)); return featCache.get(src) }
// Analyse par IA (site en ligne, via /api/identify) : marque, modèle, type, couleur. Facultative : sans elle, on garde la ressemblance visuelle.
async function resized(file) { const img = await loadImg(URL.createObjectURL(file)), r = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82) }
export async function identify(file) {
  try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch('/api/identify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: await resized(file) }), signal: ctl.signal }); clearTimeout(t);
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null; const j = await r.json(); return j?.category && j.category !== 'none' ? j : null } catch { return null }
}
const has = (txt, w) => !!w && normTxt(txt).includes(normTxt(w));
function bonus(ai, v) { if (!ai) return { b: 0, m: false }; const t = `${v.brand || ''} ${v.title || ''} ${v.model || ''}`, br = has(t, ai.brand), md = has(t, ai.model), ct = ai.category === v.cat || (['voiture', 'electrique'].includes(ai.category) && ['voiture', 'electrique'].includes(v.cat)); return { b: (br ? .35 : 0) + (md ? .25 : 0) + (ct ? .15 : 0), m: br && md } }
export async function search(file) {
  const url = URL.createObjectURL(file), [q, ai, cs] = await Promise.all([loadImg(url).then(features), identify(file), candidates()]), res = [];
  await Promise.all(cs.map(async v => { const f = await featOf(imgOf(v)); if (!f) return; const s = sim(q, f), { b, m } = bonus(ai, v); res.push({ v, s: s + b, match: m }) }));
  return { url, ai, res: res.sort((a, b) => b.s - a.s) };
}
export function bindImgSearch() {
  const inp = $('#isf'); if (!inp) return; let last = null, cat = '';
  const draw = () => { const r = (last?.res || []).filter(x => !cat || x.v.cat === cat).slice(0, 18); $('#isr').innerHTML = r.length ? r.map(x => `<div class="isc">${card(x.v)}<span class="ism ${x.match ? 'ok' : ''}">${x.match ? 'Correspond · ' : 'Ressemblance '}${pct(x.s)} %</span></div>`).join('') : '<p class="empty">Aucune annonce ne ressemble à cette photo.</p>' };
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; $('#isp').innerHTML = `<img alt="Votre photo" src="${URL.createObjectURL(f)}">`; $('#iss').textContent = 'Analyse en cours…'; $('#isr').innerHTML = '';
    try { last = await search(f); $('#iss').innerHTML = (last.ai ? `<b>Détecté par l'IA :</b> ${e([last.ai.brand, last.ai.model].filter(Boolean).join(' ') || last.ai.category)}${last.ai.color ? ', ' + e(last.ai.color) : ''} (${Math.round(last.ai.confidence * 100)} %). ` : '') + `${last.res.length} annonce(s) comparée(s) : les plus proches sont en premier.`; $('#isc').hidden = false; draw() } catch { $('#iss').textContent = 'Impossible de lire cette image. Essayez une autre photo (JPG ou PNG).' } };
  $$('#isc [data-ic]').forEach(b => b.onclick = () => { cat = b.dataset.ic; $$('#isc [data-ic]').forEach(x => x.classList.toggle('on', x === b)); if (last) draw() });
}
