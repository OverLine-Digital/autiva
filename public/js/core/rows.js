// Ordinateur : flèches gauche / droite sur les rangées qui défilent (avec une souris, le défilement latéral est difficile)
import { $$ } from './utils.js';
import { ico } from '../components/ui.js';

export function bindRows() {
  if (!matchMedia('(min-width:900px)').matches) return;
  $$('.row').forEach(r => {
    if (r.closest('.rw')) return;
    const w = document.createElement('div'); w.className = 'rw'; r.parentNode.insertBefore(w, r); w.append(r);
    const mk = (cls, label, dir) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rnav ' + cls; b.setAttribute('aria-label', label); b.innerHTML = dir > 0 ? ico('back').replace('class="ic"', 'class="ic r"') : ico('back'); b.onclick = () => r.scrollBy({ left: dir * Math.max(240, r.clientWidth * .8), behavior: 'smooth' }); w.append(b); return b };
    const L = mk('l', 'Voir les précédents', -1), R = mk('r', 'Voir les suivants', 1);
    const up = () => { L.classList.toggle('on', r.scrollLeft > 4); R.classList.toggle('on', r.scrollLeft < r.scrollWidth - r.clientWidth - 4) };
    r.addEventListener('scroll', up, { passive: true }); window.addEventListener('resize', up); up(); setTimeout(up, 400); setTimeout(up, 1500);
  });
}
