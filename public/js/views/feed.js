// Vue : reels — en-tête et rubriques nets en haut, vidéo en dessous (rien par-dessus), filtres dans un panneau
import { e } from '../core/utils.js';
import { CATS, RENT_CATS, CAT_BRANDS } from '../data/catalog.js';
import { fetchReels, creatorInfo } from '../data/reels.js';
import { ico, fk, mark, wa } from '../components/ui.js';

const msgLink = l => { const m = String(l || '').match(/^#\/(v|p|e)\/(.+)$/); return m ? `#/messages/new?t=${{ v: 'vehicle', p: 'product', e: 'shop' }[m[1]]}&id=${m[2]}` : '#/messages' };
const SECS = [['', 'Tous'], ['louer', 'Louer'], ['acheter', 'Acheter'], ['accessoires', 'Accessoires'], ['service', 'Service']];
const LAB = { louer: 'À louer', acheter: 'À vendre', accessoires: 'Accessoires', service: 'Service' };
export async function feed(p) {
  const sec = p.get('section') === 'suivis' ? '' : p.get('section') || '';
  const o = { section: sec, creator: p.get('creator') || '', start: p.get('start') || '', type: p.get('type') || '', brand: p.get('brand') || '' };
  const href = n => { const q = new URLSearchParams(), x = { ...o, start: '', ...n }; for (const k in x) if (x[k]) q.set(k, x[k]); return '#/feed' + (q.toString() ? '?' + q : '') };
  const bm = (v, b) => (v.brand || '').toLowerCase() === b.toLowerCase() || v.title.toLowerCase().includes(b.toLowerCase());
  const raw = await fetchReels({ section: o.section, creator: o.creator, limit: o.type || o.brand ? 120 : 40 });
  const byType = raw.filter(r => !o.type || r.item.v?.cat === o.type);
  const reels = byType.filter(r => !o.brand || (r.item.v && bm(r.item.v, o.brand)));
  // Ordre aléatoire à chaque ouverture ; la vidéo choisie dans un espace vendeur passe en premier
  for (let i = reels.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [reels[i], reels[j]] = [reels[j], reels[i]] }
  const si = o.start ? reels.findIndex(r => r.id === o.start) : -1; if (si > 0) reels.unshift(reels.splice(si, 1)[0]);
  const who = o.creator ? await creatorInfo(o.creator) : null;
  const vehSec = !o.creator && ['', 'acheter', 'louer'].includes(o.section);
  const types = o.section === 'louer' ? CATS.filter(c => RENT_CATS.includes(c[0])) : CATS;
  const bl = vehSec && o.type ? CAT_BRANDS[o.type] : null;
  const tn = CATS.find(c => c[0] === o.type)?.[1], sn = SECS.find(s => s[0] === o.section)?.[1] || 'Tous', nF = (o.type ? 1 : 0) + (o.brand ? 1 : 0);
  const media = r => { const it = r.item, img = it.img || it.v?.img;
    if (r.video) return `<video src="${e(r.video)}" loop muted playsinline preload="metadata"></video>`;
    if (r.kind === 'photos' && r.photos?.length > 1) return `<div class="rcar"><div class="rtrack">${r.photos.map(s => `<div class="rs"><div class="rmd" style="--bg:url('${e(s)}')"><img alt="${e(it.title)}" loading="lazy" src="${e(s)}"></div></div>`).join('')}</div><div class="rdots" aria-hidden="true">${r.photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>`;
    if (img) return `<div class="rmd ${it.cut ? 'cut' : ''}" style="--bg:url('${e(img)}')"><img alt="${e(it.title)}" src="${e(img)}"></div>`;
    return `<div class="rmd cut"><span class="pi">${ico(it.icon || 'tools')}</span></div>`; };
  const card = r => { const it = r.item;
    return `<article class="rl" data-id="${e(r.id)}">${media(r)}<div class="rg"></div>
<div class="ra"><button data-x="l" data-n="${r.likes}" class="${r.liked ? 'on' : ''}" aria-label="Aimer">${ico('heart')}<span>${fk(r.likes)}</span></button><button data-x="c" data-n="${r.ncom}" aria-label="Commentaires">${ico('msg')}<span>${fk(r.ncom)}</span></button><button data-x="s" aria-label="Partager">${ico('share')}<span>Partager</span></button></div>
<div class="ri"><div class="tgs"><span>${e(LAB[r.section] || '')}</span>${it.v?.brand ? `<span>${e(it.v.brand)}</span>` : ''}</div>
<div class="au"><a class="avs" href="#/profil/${e(r.sid)}" aria-label="Espace de ${e(r.author)}">${e((r.author || '?')[0])}</a><a class="an" href="#/profil/${e(r.sid)}">${e(r.author)}</a></div>
<div class="rn">${e(it.title)}</div>${it.price ? `<div class="rc">${e(it.price)}</div>` : ''}${r.caption ? `<small>${e(r.caption)}</small>` : ''}
<div class="rcta"><a class="btn p" href="${e(it.link)}">${r.section === 'service' ? 'Voir l\'entreprise' : 'Voir la fiche'}</a><a class="btn wb" href="${msgLink(it.link)}">Message</a></div></div></article>`; };
  const chip = (h, l, on, m = '') => `<a class="chip ${on ? 'on' : ''}" href="${h}">${m}${e(l)}</a>`;
  const L = bl ? bl.map((b, i) => [b, byType.filter(r => r.item.v && bm(r.item.v, b)).length, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]) : [];
  const bar = who ? `<div class="rbar"><div class="rrow"><nav class="rchips"><a href="#/profil/${e(o.creator)}">← Espace de ${e(who.name)}</a></nav></div></div>` : `<div class="rbar"><div class="rrow"><nav class="rchips" aria-label="Rubriques">${SECS.map(s => `<a class="${s[0] === o.section ? 'on' : ''}" href="${href({ section: s[0], type: '', brand: '' })}">${s[1]}</a>`).join('')}</nav>${vehSec ? `<button class="fbtn" id="fbtn" type="button" aria-label="Filtres : type de véhicule et marque">${ico('sliders')}<span>Filtres</span>${nF ? `<i>${nF}</i>` : ''}</button>` : ''}</div>
${nF ? `<div class="rpills" aria-label="Où vous êtes"><span class="rhere"><i class="dot"></i>Vous êtes ici :</span><span>${e(sn)}</span>${o.type ? `›<a class="pill2" href="${href({ type: '', brand: '' })}">${e(tn)} <b>×</b></a>` : ''}${o.brand ? `›<a class="pill2" href="${href({ brand: '' })}">${e(o.brand)} <b>×</b></a>` : ''}</div>` : ''}</div>`;
  const sheet = vehSec ? `<div class="sheet fsheet" id="fs" hidden><div class="sc"><div class="sh1"><b>Filtrer les reels</b><button id="fsx" type="button">Fermer</button></div>
<h4>Type de véhicule</h4><div class="chips wrap">${chip(href({ type: '', brand: '' }), 'Tous types', !o.type)}${types.map(c => chip(href({ type: c[0], brand: '' }), c[1], o.type === c[0])).join('')}</div>
${bl ? `<h4>Marque</h4><div class="chips wrap">${chip(href({ brand: '' }), 'Toutes les marques', !o.brand)}${L.map(([b, n]) => chip(href({ brand: b }), b, o.brand === b, mark(b, 'sm')) .replace('</a>', n ? ` <em>${n}</em></a>` : '</a>')).join('')}</div>` : '<p class="mt">Choisissez un type de véhicule pour filtrer aussi par marque.</p>'}</div></div>` : '';
  const empty = `<div class="rempty"><span class="pi">${ico('reels')}</span><b>Aucun reel pour ce choix</b><p>${o.section === 'accessoires' || o.section === 'service' ? 'Les vendeurs n\'ont pas encore publié de vidéo dans cette rubrique.' : 'Essayez un autre type de véhicule ou une autre marque.'}</p><a class="btn p" href="#/feed">Voir tous les reels</a></div>`;
  return `<section class="rf" data-start="${e(o.start)}">${bar}<div class="rwrap"><div class="feed" id="feed">${reels.map(card).join('') || empty}</div></div>${sheet}</section>`;
}
