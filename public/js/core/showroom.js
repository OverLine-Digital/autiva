// Showroom : changer la couleur d'une voiture sur une vraie photo, dans le navigateur (la photo n'est jamais envoyée).
// Détourage : on marque un peu de carrosserie (vert) et, si besoin, ce qui n'en est pas (rouge) ; un algorithme de
// « bassins versants » (watershed) trouve le contour. Le vendeur peut enregistrer le résultat (masque) pour que
// l'acheteur change la couleur en un geste.
import { $, $$ } from './utils.js';

const COLORS = [['Rouge', 0, .78, .42], ['Orange', 24, .92, .5], ['Jaune', 48, .92, .52], ['Vert', 140, .62, .34], ['Bleu', 215, .82, .42], ['Violet', 270, .55, .4], ['Rose', 330, .7, .56], ['Noir', 0, 0, .1], ['Gris', 0, 0, .4], ['Argent', 0, 0, .72], ['Blanc', 0, 0, .93]];
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; let h = 0, s = 0; if (d) { s = l > .5 ? d / (2 - M - m) : d / (M + m); h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60 } return [h, s, l] };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, k = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6]; return k.map(v => Math.round((v + m) * 255)) };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function mount(root) {
  const cv = $('.swc', root), ctx = cv.getContext('2d', { willReadFrequently: true }), msg = t => $('.swmsg', root).textContent = t, edit = root.dataset.edit === '1', hasMask = !!root.dataset.mask;
  let W = 0, H = 0, orig = null, out = null, M = null, FG = null, BG = null, G = null, LL = null, meanL = .5, col = null, mode = 'fg', drawing = false, lastPt = null, marks = false;
  $('.sws', root).innerHTML = COLORS.map((c, i) => `<button type="button" class="sw" data-c="${i}" aria-label="${c[0]}" title="${c[0]}" style="background:hsl(${c[1]},${Math.round(c[2] * 100)}%,${Math.round(c[3] * 100)}%)"></button>`).join('');

  const load = src => new Promise(res => {
    if (!src) return res();
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onerror = () => { msg('Photo indisponible.'); res() };
    img.onload = async () => {
      const sc = Math.min(1, 720 / img.naturalWidth); W = Math.round(img.naturalWidth * sc); H = Math.round(img.naturalHeight * sc); cv.width = W; cv.height = H; ctx.drawImage(img, 0, 0, W, H);
      try { orig = ctx.getImageData(0, 0, W, H) } catch (x) { msg('Cette photo ne peut pas être modifiée.'); cv.style.pointerEvents = 'none'; return res() }
      out = ctx.createImageData(W, H); out.data.set(orig.data); M = new Float32Array(W * H); FG = new Float32Array(W * H); BG = new Float32Array(W * H); LL = new Float32Array(W * H);
      for (let p = 0; p < W * H; p++) { const i = p * 4; LL[p] = hsl(orig.data[i], orig.data[i + 1], orig.data[i + 2])[2] }
      G = gradient();
      if (root.dataset.mask) await loadMask(root.dataset.mask);
      res();
    };
    img.src = src;
  });
  const loadMask = url => new Promise(res => { const m = new Image(); m.crossOrigin = 'anonymous'; m.onerror = () => res(); m.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; for (let p = 0; p < W * H; p++) M[p] = d[p * 4 + 3] / 255; meanL = mean(); res() }; m.src = url });

  // Contours : gradient de couleur (Sobel sur chaque canal après un léger flou), normalisé pour les photos sombres
  const gradient = () => {
    const d = orig.data, ch = [0, 1, 2].map(c => { const a = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += d[((y + dy) * W + x + dx) * 4 + c]; a[y * W + x] = s / 9 } return a });
    const g = new Float32Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const p = y * W + x; let m = 0; for (const a of ch) { const gx = a[p + 1 - W] + 2 * a[p + 1] + a[p + 1 + W] - a[p - 1 - W] - 2 * a[p - 1] - a[p - 1 + W], gy = a[p + W - 1] + 2 * a[p + W] + a[p + W + 1] - a[p - W - 1] - 2 * a[p - W] - a[p - W + 1]; m = Math.max(m, Math.hypot(gx, gy)) } g[p] = m }
    const s = Float32Array.from(g).sort(), p95 = Math.max(8, s[Math.floor(s.length * .95)]), r = new Uint8Array(W * H); for (let p = 0; p < W * H; p++) r[p] = Math.min(255, Math.round(g[p] * 200 / p95));
    return r;
  };
  const mean = () => { let s = 0, n = 0; for (let p = 0; p < W * H; p += 3) if (M[p] > .5) { s += LL[p]; n++ } return n ? s / n : .5 };

  // Bassins versants à partir des marques : vert = carrosserie, rouge = reste (+ bordure de l'image)
  const segment = () => {
    const lab = new Uint8Array(W * H), B = Array.from({ length: 256 }, () => []); let any = false;
    for (let p = 0; p < W * H; p++) { const x = p % W, y = (p - x) / W; if (FG[p] > .5) { lab[p] = 1; B[G[p]].push(p); any = true } else if (BG[p] > .5 || x < 2 || y < 2 || x >= W - 2 || y >= H - 2) { lab[p] = 2; B[G[p]].push(p) } }
    if (!any) { M.fill(0); return false }
    for (let lvl = 0; lvl < 256; lvl++) { const q = B[lvl]; while (q.length) { const p = q.pop(), x = p % W, y = (p - x) / W; for (const n of [x + 1 < W ? p + 1 : -1, x > 0 ? p - 1 : -1, y + 1 < H ? p + W : -1, y > 0 ? p - W : -1]) { if (n < 0 || lab[n]) continue; lab[n] = lab[p]; B[Math.max(G[n], lvl)].push(n) } } }
    const f = new Float32Array(W * H); for (let p = 0; p < W * H; p++) f[p] = lab[p] === 1 ? 1 : 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const p = y * W + x; let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += f[p + dy * W + dx]; const a = s / 9; M[p] = a <= .2 ? 0 : a >= .8 ? 1 : (a - .2) / .6 }
    meanL = mean(); return true;
  };

  const px = p => {
    const i = p * 4, o = orig.data, a = M[p]; let r = o[i], g = o[i + 1], b = o[i + 2];
    if (a > 0) { let R, G2, B2; if (col) { const l2 = clamp(col[3] + (LL[p] - meanL) * .95, .02, .98), s2 = col[2] === 0 ? 0 : Math.min(1, col[2] * (1 - Math.pow(2 * l2 - 1, 2) * .5)); [R, G2, B2] = rgb(col[1], s2, l2) } else { R = o[i] * .5 + 20; G2 = o[i + 1] * .5 + 110; B2 = o[i + 2] * .5 + 140 } r = r * (1 - a) + R * a; g = g * (1 - a) + G2 * a; b = b * (1 - a) + B2 * a }
    if (marks) { if (FG[p] > .5) { r = r * .4 + 40; g = g * .4 + 190; b = b * .4 + 90 } else if (BG[p] > .5) { r = r * .4 + 200; g = g * .4 + 30; b = b * .4 + 30 } }
    out.data[i] = r; out.data[i + 1] = g; out.data[i + 2] = b;
  };
  const rect = (x0, y0, x1, y1) => { x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px(y * W + x); ctx.putImageData(out, 0, 0, x0, y0, x1 - x0, y1 - y0) };
  const full = () => rect(0, 0, W, H);
  const stamp = (cx, cy, r) => { const add = mode === 'fg', L = add ? FG : BG, O = add ? BG : FG; for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, Math.ceil(cx + r)); x++) if (Math.hypot(x - cx, y - cy) <= r) { const p = y * W + x; L[p] = 1; O[p] = 0 } rect(cx - r, cy - r, cx + r + 1, cy + r + 1) };
  const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height] };
  const radius = () => +$('.swb2', root).value * (W / 720) + 1;

  if (!hasMask) {
    cv.onpointerdown = ev => { if (!orig) return; ev.preventDefault(); const [x, y] = pos(ev); drawing = true; marks = true; lastPt = [x, y]; cv.setPointerCapture(ev.pointerId); stamp(x, y, radius()) };
    cv.onpointermove = ev => { if (!drawing) return; const [x, y] = pos(ev), r = radius(), d = Math.hypot(x - lastPt[0], y - lastPt[1]), n = Math.max(1, Math.ceil(d / (r / 2))); for (let k = 1; k <= n; k++) stamp(lastPt[0] + (x - lastPt[0]) * k / n, lastPt[1] + (y - lastPt[1]) * k / n, r); lastPt = [x, y] };
    cv.onpointerup = () => { if (!drawing) return; drawing = false; const ok = segment(); marks = false; full(); msg(ok ? (col ? 'Contour mis à jour. Corrigez avec « Pas la carrosserie » (vitres, roues, route) ou avec la carrosserie.' : 'Contour trouvé. Choisissez une couleur. Corrigez si besoin avec « Pas la carrosserie » (vitres, roues, route).') : 'Passez le doigt sur la carrosserie de la voiture.') };
    $$('.swm [data-m]', root).forEach(b => b.onclick = () => { mode = b.dataset.m; $$('.swm [data-m]', root).forEach(x => x.classList.toggle('on', x === b)) });
    $('.swx', root).onclick = () => { if (!orig) return; FG.fill(0); BG.fill(0); M.fill(0); col = null; out.data.set(orig.data); ctx.putImageData(orig, 0, 0); msg('') };
  } else $('.swx', root).onclick = () => { if (!orig) return; col = null; out.data.set(orig.data); ctx.putImageData(orig, 0, 0); msg('') };
  $('.sws', root).onclick = ev => { const b = ev.target.closest('.sw'); if (!b || !orig) return; if (!M.some(v => v > .5)) return msg(hasMask ? 'Aperçu indisponible.' : 'Passez d\'abord le doigt sur la carrosserie de la voiture.'); col = COLORS[+b.dataset.c]; meanL = mean(); full(); msg(col[0] + ' : aperçu indicatif.') };
  root._load = async src => { root.dataset.src = src; await load(src); root.querySelector('.swc').hidden = false; msg('Passez le doigt sur la carrosserie de la voiture.') };
  root._export = () => new Promise(res => { if (!orig || !M.some(v => v > .5)) return res(null); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H); for (let p = 0; p < W * H; p++) { im.data[p * 4] = im.data[p * 4 + 1] = im.data[p * 4 + 2] = 255; im.data[p * 4 + 3] = Math.round(M[p] * 255) } x.putImageData(im, 0, 0); c.toBlob(res, 'image/png') });
  root._debug = () => ({ W, H, M, FG, BG, G });
  if (root.dataset.src) load(root.dataset.src);
}
export function bindShowroom() { $$('.swb').forEach(mount) }
export const exportMask = () => { const r = $('.swb[data-edit="1"]'); return r?._export ? r._export() : Promise.resolve(null) };
export function bindShowroomSource(input) { const r = $('.swb[data-edit="1"]'); if (r && input) input.addEventListener('change', () => { const f = input.files[0]; if (f) r._load(URL.createObjectURL(f)) }) }
