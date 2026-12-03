// Interactions : visite 360°, comparateur, trouver ma voiture, reprise, carte de livraison
import { $, $$, fmt, leave, toast } from './utils.js';
import { haversine, etaMinutes, fmtKm, ago, here } from './geo.js';
import { liveMap } from './map.js';
import { getTrack, subscribeTrack, startShare, stopShare, share } from '../data/delivery.js';
import { route } from './router.js';
import { fetchV } from '../data/vehicles.js';
import { card, wa } from '../components/ui.js';

export function bindTools() {
  const v = $('#vv');
  if (v) {
    const im = $('#vimg'); let z = 1.5, x = 0, y = 0, dn = null;
    const ap = a => { const W = v.clientWidth, H = v.clientHeight; x = Math.min(0, Math.max(W * (1 - z), x)); y = Math.min(0, Math.max(H * (1 - z), y)); im.style.width = W + 'px'; im.style.height = H + 'px'; im.style.objectFit = 'cover'; im.style.transition = a ? 'transform .4s' : 'none'; im.style.transform = `translate(${x}px,${y}px) scale(${z})` };
    const center = () => { const W = v.clientWidth, H = v.clientHeight; x = W / 2 - W * z / 2; y = H / 2 - H * z / 2; ap(true) };
    im.onload = center; if (im.complete) center();
    v._c = () => setTimeout(center, 40);
    v.onpointerdown = ev => { if (ev.target.closest('button')) return; dn = { x: ev.clientX, y: ev.clientY, a: x, b: y }; v.setPointerCapture(ev.pointerId) };
    v.onpointermove = ev => { if (dn) { x = dn.a + ev.clientX - dn.x; y = dn.b + ev.clientY - dn.y; ap(false) } }; v.onpointerup = () => dn = null;
    $('#vz').oninput = ev => { z = +ev.target.value; center() };
    $$('[data-int]').forEach(b => b.onclick = () => { im.src = b.dataset.int; $$('[data-int]').forEach(x => x.classList.toggle('on', x === b)); const cp = $('#vcap'); if (cp) cp.textContent = 'Vue ' + b.dataset.n + ' sur ' + $$('[data-int]').length });
    $('#vfs').onclick = () => { v.classList.add('fs'); setTimeout(center, 30) }; $('#vcl').onclick = () => { v.classList.remove('fs'); setTimeout(center, 30) };
  }
  $$('.mtb[data-tab]').forEach(b => b.onclick = () => { if (b.disabled) return; $$('.mtb[data-tab]').forEach(x => x.classList.toggle('on', x === b)); $$('.mpanel').forEach(p => p.hidden = p.dataset.p !== b.dataset.tab); if (b.dataset.tab === 'v') $('#vv')?._c?.() });
  $$('.swc').forEach(b => b.onclick = () => {
    $$('.swc').forEach(x => x.classList.toggle('on', x === b)); const ph = JSON.parse(b.dataset.photos || '[]'), pan = $('.mpanel[data-p=p]'); if (!pan) return;
    $('#coln').textContent = b.dataset.name; const dl = +b.dataset.delta, av = b.dataset.av === '1';
    $('#colnote').textContent = !av ? 'Cette couleur n\'est plus disponible pour le moment.' : dl ? '+ ' + dl.toLocaleString('fr-FR') + ' FCFA pour cette couleur.' : 'Disponible, au même prix.';
    const main = $('#phm'); if (ph[0]) { const i = new Image(); i.alt = b.dataset.name; i.src = ph[0]; main.replaceChildren(i) }
    pan.querySelector('.vth')?.remove(); if (ph.length > 1) { const th = document.createElement('div'); th.className = 'vth'; th.innerHTML = ph.map((s, k) => `<button type="button" data-ph="${s}" class="${k ? '' : 'on'}" aria-label="Photo ${k + 1}" style="background-image:url('${s}')"></button>`).join(''); pan.querySelector('.gwrap').after(th); $$('[data-ph]', th).forEach(x => x.onclick = () => { const i = new Image(); i.alt = ''; i.src = x.dataset.ph; main.replaceChildren(i); $$('[data-ph]').forEach(y => y.classList.toggle('on', y === x)) }) }
    $$('.gnav', pan).forEach(g => g.hidden = ph.length < 2); const tb = $('.mtb[data-tab=p] b'); if (tb) tb.textContent = ph.length; const cp = pan.querySelector('p.mt'); if (cp) cp.textContent = ph.length + ' photo(s) de la couleur ' + b.dataset.name;
  });
  const ff = $('#ff'); if (ff) ff.onsubmit = ev => { ev.preventDefault(); const q = new URLSearchParams(ff.dataset.keep || ''); for (const [k, v] of new FormData(ff)) if (String(v).trim()) q.set(k, v); location.hash = ff.dataset.base + (q.toString() ? '?' + q : '') };
  const shr = $('#shr'); if (shr) shr.onclick = async () => { const u = location.href, tt = shr.dataset.t; try { if (navigator.share) await navigator.share({ title: tt, url: u }); else { await navigator.clipboard.writeText(u); toast('Lien copié') } } catch { } };
  $$('[data-gnav]').forEach(b => b.onclick = () => { const L = $$('[data-ph]'), cur = Math.max(0, L.findIndex(x => x.classList.contains('on'))), n = (cur + +b.dataset.gnav + L.length) % L.length; L[n].click(); L[n].scrollIntoView({ block: 'nearest', inline: 'center' }) });
  $$('[data-ph]').forEach(b => b.onclick = () => { const i = new Image(); i.alt = ''; i.src = b.dataset.ph; $('#phm').replaceChildren(i); $$('[data-ph]').forEach(x => x.classList.toggle('on', x === b)) });
  $$('select[data-cmp]').forEach(s => s.onchange = () => { const q = new URLSearchParams(); $$('select[data-cmp]').forEach(x => q.set(x.dataset.cmp, x.value)); location.hash = '#/comparer?' + q });
  const qz = $('#qz');
  if (qz) qz.onsubmit = async ev => {
    ev.preventDefault(); const f = new FormData(qz), max = +f.get('b'), u = f.get('u'), m = f.get('m');
    const all = (await fetchV({ mode: 'vente', limit: 200 })).filter(c => ['voiture', 'electrique'].includes(c.cat));
    const sc = c => (c.sale <= max * 1e6 ? 4 : 0) + (u === 'famille' && c.seats >= 5 ? 2 : 0) + (u === 'famille' && c.seats >= 7 ? 1 : 0) + (u === 'ville' && c.sale < 25e6 ? 1 : 0) + (u === 'route' && c.km < 60000 ? 1 : 0) + (m === 'electrique' && c.fuel === 'electrique' ? 3 : 0);
    const r = all.map(c => [c, sc(c)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    $('#qr').innerHTML = r.length ? `<h3 style="margin-bottom:10px">Nos 3 suggestions</h3><div class="grid">${r.map(card).join('')}</div>` : '<p class="empty">Aucune voiture disponible pour le moment.</p>';
  };
  const rp = $('#rp');
  if (rp) { const up = () => { const val = +rp.b.value * 1e6 * Math.max(.25, 1 - .07 * (2026 - rp.y.value)) - (+rp.k.value) * 1e5, c = Math.max(val, 1e6); $('#re').textContent = fmt(Math.round(c * .9 / 1e4) * 1e4) + ' à ' + fmt(Math.round(c * 1.1 / 1e4) * 1e4); $('#rw').href = wa(`Bonjour, je souhaite faire estimer ma voiture : ${rp.b.options[rp.b.selectedIndex].text} ${rp.y.value}, kilométrage ${rp.k.options[rp.k.selectedIndex].text}.`) }; rp.oninput = up; up() }
  const mp = $('svg.mp[data-step]');
  if (mp) { const path = $('#rt1', mp), L = path.getTotalLength(), st = +mp.dataset.step, f = st < 0 ? 0 : [.05, .35, .7, 1][st], pt = path.getPointAtLength(L * f); $('#mk', mp).setAttribute('transform', `translate(${pt.x},${pt.y})`) }
  const bf = $('#bf');
  if (bf) { const d = bf.querySelector('[name=d]'); d.onchange = () => $('#bdl').hidden = !d.checked; $('#bgeo').onclick = async () => { try { const p = await here(); bf.dataset.lat = p.lat; bf.dataset.lng = p.lng; $('#bgm').textContent = 'Position enregistrée.' } catch (x) { $('#bgm').textContent = 'Impossible d\'obtenir votre position. Indiquez votre adresse.' } } }
  const lm = $('#lm');
  if (lm) {
    const id = lm.dataset.b, dest = lm.dataset.dlat ? { lat: +lm.dataset.dlat, lng: +lm.dataset.dlng } : null; let map = null;
    liveMap(lm, dest).then(m => { map = m; if (!m) $('#li').textContent = 'Carte indisponible : la distance est affichée ci-dessous.' });
    const upd = t => { const km = dest ? haversine(t, dest) : null; $('#li').innerHTML = `<b>Le livreur est en route</b>${km != null ? ` · à <b>${fmtKm(km)}</b> · arrivée dans environ <b>${etaMinutes(km, t.speed_kmh)} min</b>` : ''}<div class="mt">Position mise à jour ${ago(t.updated_at)}</div>`; map?.move(t) };
    getTrack(id).then(t => t && upd(t)); leave.push(subscribeTrack(id, upd), () => map?.remove());
  }
  const sx = $('svg.mp[data-sim]');
  if (sx) { const path = $('#rt1', sx), L = path.getTotalLength(); let f = .1; const mv = () => { const pt = path.getPointAtLength(L * f); $('#mk', sx).setAttribute('transform', `translate(${pt.x},${pt.y})`); f = f >= 1 ? .1 : f + .02 }; mv(); const t = setInterval(mv, 700); leave.push(() => clearInterval(t)) }
  $$('[data-dstart]').forEach(b => b.onclick = async () => { const id = b.dataset.dstart, m = $(`[data-sx="${id}"]`); try { share.onUpdate = (r, e) => { m.textContent = e ? 'Erreur de position : ' + (e.message || '') : 'Position envoyée à ' + new Date().toLocaleTimeString('fr-FR') }; await startShare(id); m.textContent = 'Partage de position démarré…'; toast('Livraison démarrée') } catch (x) { m.textContent = x.message } });
  $$('[data-dend]').forEach(b => b.onclick = async () => { await stopShare(true, b.dataset.dend); toast('Livraison terminée'); route() });
}
