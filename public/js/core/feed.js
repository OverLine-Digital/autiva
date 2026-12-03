// Interactions du feed : lecture, likes, commentaires, partage
import { $, $$, e, toast } from './utils.js';
import { sb, user, prof } from './state.js';
import { setLike, loadComments, addComment, setFollow } from '../data/reels.js';
import { wa, fk } from '../components/ui.js';

export function bindFeed() {
  const f = $('#feed'); if (!f) return;
  const vids = $$('video', f);
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting ? en.target.play().catch(() => {}) : en.target.pause()), { threshold: .6 }); vids.forEach(v => io.observe(v)) }
  let sheet = $('#cms'); if (!sheet) { sheet = document.createElement('div'); sheet.id = 'cms'; sheet.className = 'sheet'; sheet.hidden = true; sheet.innerHTML = '<div class="sc"><div class="sh1"><b id="sht"></b><button id="shx">Fermer</button></div><div id="shl"></div><div class="shf"><input id="shi" placeholder="Ajouter un commentaire…" maxlength="500"><button class="btn p" id="shs">Envoyer</button></div></div>'; document.body.append(sheet) }
  const fs = $('#fs'); if (fs) { $('#fbtn').onclick = () => fs.hidden = false; $('#fsx').onclick = () => fs.hidden = true; fs.onclick = ev => { if (ev.target === fs) fs.hidden = true } }
  const st = $('.rf')?.dataset.start; if (st) $(`.rl[data-id="${st}"]`, f)?.scrollIntoView();
  $$('.rtrack', f).forEach(t => t.addEventListener('scroll', () => { const i = Math.round(t.scrollLeft / t.clientWidth); $$('.rdots i', t.parentElement).forEach((d, k) => d.classList.toggle('on', k === i)) }, { passive: true }));
  let lt = 0, lx = 0, ly = 0;   // double-tap sur l'image ou la vidéo : cœur façon Instagram
  f.addEventListener('pointerup', ev => { const a = ev.target.closest('.rl'); if (!a || ev.target.closest('.ra,.ri,.rdots,button,a')) return; const n = Date.now();
    if (n - lt < 320 && Math.hypot(ev.clientX - lx, ev.clientY - ly) < 40) { const b = a.querySelector('[data-x=l]'); if (b && !b.classList.contains('on')) b.click(); const h = document.createElement('div'); h.className = 'hpop'; const r = a.getBoundingClientRect(); h.style.left = (ev.clientX - r.left) + 'px'; h.style.top = (ev.clientY - r.top) + 'px'; h.innerHTML = '<svg viewBox="0 0 24 24"><use href="#i-heart"/></svg>'; a.append(h); setTimeout(() => h.remove(), 900); lt = 0 } else { lt = n; lx = ev.clientX; ly = ev.clientY } });
  let cur = null;
  const draw = async () => { const l = await loadComments(cur); $('#sht').textContent = l.length + ' commentaire(s)'; $('#shl').innerHTML = l.map(c => `<div class="cmr"><span class="av">${e((c.author || '?')[0])}</span><div><b>${e(c.author)}</b><br>${e(c.body)}</div></div>`).join('') || '<p class="mt">Soyez le premier à commenter.</p>' };
  const need = id => { if (id.startsWith('rd') || user) return true; toast('Connectez-vous pour continuer'); location.hash = '#/connexion'; return false };
  f.onclick = async ev => {
    const art = ev.target.closest('.rl'); if (!art) return; const id = art.dataset.id, b = ev.target.closest('button');
    if (!b) { const v = $('video', art); if (v) v.paused ? v.play() : v.pause(); return }
    if (b.dataset.x === 'l') { if (!need(id)) return; const on = !b.classList.contains('on'), s = $('span', b), n = +b.dataset.n; const err = await setLike(id, on); if (err) return toast(err.message); b.classList.toggle('on', on); b.dataset.n = on ? n + 1 : Math.max(0, n - 1); s.textContent = fk(+b.dataset.n) }
    if (b.dataset.x === 'f') { const sid = b.dataset.sid, on = !b.classList.contains('on'); if (!sid.startsWith('cs-') && !user) { toast('Connectez-vous pour suivre'); location.hash = '#/connexion'; return } const err = await setFollow(sid, on); if (err) return toast(err.message); $$(`[data-x=f][data-sid="${sid}"]`).forEach(x => { x.classList.toggle('on', on); x.textContent = on ? 'Suivi' : 'Suivre' }) }
    if (b.dataset.x === 'c') { cur = id; sheet.hidden = false; draw() }
    if (b.dataset.x === 's') { const t = $('.rn', art).textContent + ' sur Autiva'; if (navigator.share) navigator.share({ title: t, text: t, url: location.href }).catch(() => {}); else navigator.clipboard?.writeText(location.href).then(() => toast('Lien copié'), () => toast('Copie impossible')) }
  };
  $('#shx').onclick = () => sheet.hidden = true; sheet.onclick = ev => { if (ev.target === sheet) sheet.hidden = true };
  $('#shs').onclick = async () => { const t = $('#shi').value.trim(); if (!t || !need(cur)) return; const err = await addComment(cur, t); if (err) return toast(err.message); $('#shi').value = ''; const cb = $(`.rl[data-id="${cur}"] [data-x=c]`); if (cb) { cb.dataset.n = +cb.dataset.n + 1; $('span', cb).textContent = fk(+cb.dataset.n) } draw() };
  $('#shi').onkeydown = ev => { if (ev.key === 'Enter') $('#shs').click() };
}
