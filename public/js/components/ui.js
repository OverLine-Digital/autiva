// Composants d'interface réutilisables
import { getLoc } from '../core/loc.js';
import { countryName, flag } from '../data/places.js';
import { e, fmt } from '../core/utils.js';
import { favs } from '../core/state.js';
import { cat, pcat, BRAND_DATA, CATIMG } from '../data/catalog.js';
import { WHATSAPP as WA } from '../config.js';

export const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
export const ico = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const arrow = () => ico('back').replace('class="ic"', 'class="ic r ia"');
export const pf = n => String(n).replace('.', ',');
export const slug = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
export const hasLogo = n => BRAND_DATA.some(b => b[0] === n && b[2] !== 'a');
export const mark = (n, c = '') => `<span class="av bl ${c}"><b>${e(n[0])}</b>${hasLogo(n) ? `<img src="assets/brands/${slug(n)}.png" alt="" loading="${c.includes('lgm') ? 'lazy' : 'eager'}">` : ''}</span>`;
export const stars = r => r ? `<em class="st">★ ${pf(r.avg)} (${r.n})</em>` : '';
export const vis = v => {
  const c = cat(v.cat);
  return v.img ? `<img loading="lazy" alt="${e(v.title)}" src="${e(v.img)}">` : `<svg class="v" viewBox="0 0 240 100" style="--c:${v.color || c[3]}"><use href="#${c[2]}"/></svg>`;
};
export const price = (v, ctx) => ctx === 'location' && v.rent ? fmt(v.rent) + '/jour' : ctx === 'vente' && v.sale ? fmt(v.sale) : v.sale ? fmt(v.sale) : v.rent ? fmt(v.rent) + '/jour' : '';
export const head = (t, l) => `<div class="sh"><h2>${t}</h2>${l ? `<a href="${l}">Voir tout ${arrow()}</a>` : ''}</div>`;
export const card = (v, c0) => {
  const ctx = typeof c0 === 'string' ? c0 : '', rentOnly = ctx === 'location' || (!ctx && !v.sale && v.rent);
  const pct = !rentOnly && v.sale && v.old && v.old > v.sale ? Math.round((1 - v.sale / v.old) * 100) : 0;
  const st = rentOnly ? '<span class="stt loc">À louer</span>' : v.sale && v.cond ? `<span class="stt ${v.cond}">${v.cond === 'neuf' ? 'Neuf' : 'Occasion'}</span>` : '';
  return `<a class="card" href="#/v/${e(v.id)}${ctx ? '?m=' + ctx : ''}"><div class="ph">${vis(v)}${pct ? `<span class="bd disc">-${pct}%</span>` : ''}${v.verified ? '<span class="bd ver">Vérifié</span>' : ''}${(isEv(v) && v.img) || v.img || v.int?.length ? `<div class="mbs">${isEv(v) && v.img ? EVB : ''}${v.img ? `<span class="mb" title="Photos du véhicule">${ico('camera')}${v.imgs?.length || 1}</span>` : ''}${v.int?.length ? '<span class="mb m360" title="Visite 360° de l\'intérieur">360°</span>' : ''}</div>` : ''}<button class="fv ${favs.has(v.id) ? 'on' : ''}" data-f="${e(v.id)}" aria-label="Ajouter aux favoris">${ico('heart')}</button></div>
<div class="in">${st}<h3>${e(v.title)}</h3><small class="mt">${[v.year, v.km != null ? Number(v.km).toLocaleString('fr-FR') + ' km' : '', v.fuel ? e(v.fuel) : ''].filter(Boolean).join(' · ')}</small><div class="pr">${price(v, ctx)}${pct ? ` <s>${fmt(v.old)}</s>` : ''}</div>
<div class="sl">${ico('user')}<span>${e(v.seller || 'Vendeur Autiva')}</span>${stars(v.rating)}</div><div class="dl ${v.deliv ? '' : 'nd'}">${v.deliv ? ico('truck') + 'Livraison possible · ' : ico('pin')}${e(v.city || 'Brazzaville')}</div></div></a>`;
};

export const contact = s => { const d = String(s.phone || '').replace(/\D/g, ''); return d ? `https://wa.me/${d}?text=${encodeURIComponent('Bonjour, je vous contacte depuis Autiva.')}` : wa('Bonjour, je suis intéressé par votre service : ' + s.name) };
export const itemVis = it => it?.v ? vis(it.v) : it?.img ? `<img loading="lazy" alt="" src="${e(it.img)}">` : `<span class="pi">${ico(it?.icon || 'tools')}</span>`;
export const rthumb = (r, k = '') => `<a class="vt" href="#/feed?creator=${e(r.sid)}&start=${e(r.id)}"><div class="vp">${r.item ? itemVis(r.item) : (r.video ? `<video src="${e(r.video)}" muted playsinline preload="metadata"></video>` : '')}</div><span class="vl">${ico('heart')}${r.likes != null ? fk(r.likes) : ''}</span>${k}</a>`;
export const fk = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '').replace('.', ',') + ' k' : String(n);
export const scard = s => { const ic = TAGICON[s.tags?.[0]] || 'tools';
  return `<article class="sc2"><a class="scv" href="#/e/${e(s.id)}">${s.photos?.[0] ? `<img loading="lazy" alt="${e(s.name)}" src="${e(s.photos[0])}">` : `<span class="pi">${ico(ic)}</span>`}${s.verified ? '<span class="bd">Vérifié</span>' : ''}</a>
${s.photos?.length > 1 ? `<div class="sstrip">${s.photos.slice(1, 4).map(p => `<img loading="lazy" alt="" src="${e(p)}">`).join('')}</div>` : ''}
<div class="in"><h3><a href="#/e/${e(s.id)}">${e(s.name)}</a></h3><small class="mt">${ico('pin')}${e(s.city || '')}${s.areas?.length > 1 ? ' · dessert ' + s.areas.length + ' villes' : ''}</small> ${stars(s.rating)}<div class="tg2">${s.info?.emergency ? '<span class="urg">24h/24</span>' : ''}${s.info?.home ? '<span class="hom">À domicile</span>' : ''}${(s.tags || []).map(x => `<span>${e(x)}</span>`).join('')}</div>${s.info?.hours ? `<small class="mt">${ico('clock')}${e(s.info.hours)}</small>` : ''}<p class="sd">${e(s.desc || '')}</p>
<div class="fl"><a class="btn g sm" target="_blank" rel="noopener" href="${contact(s)}">WhatsApp</a>${s.phone ? `<a class="btn s sm" href="tel:${e(s.phone)}">Appeler</a>` : ''}<a class="btn s sm" href="#/e/${e(s.id)}">Voir</a></div></div></article>`; };
const TAGICON = { 'Mécanique': 'wrench', 'Carrosserie': 'tools', 'Lavage': 'star', 'Dépannage': 'truck', 'Pneus': 'tire', 'Électricité auto': 'gear', 'Inspection': 'shield', 'Climatisation': 'bars' };
export const pprice = p => p.price != null ? (p.note ? p.note + ' ' : '') + fmt(p.price) : 'Sur devis';
export const pvis = p => p.imgs?.[0] ? `<img loading="lazy" alt="${e(p.title)}" src="${e(p.imgs[0])}">` : `<span class="pi">${ico(pcat(p.cat)[2])}</span>`;
export const pcard = p => `<a class="card pc" href="#/p/${e(p.id)}"><div class="ph pp">${pvis(p)}${p.cond ? `<span class="bd ver">${p.cond === 'neuf' ? 'Neuf' : 'Occasion'}</span>` : ''}</div>
<div class="in"><h3>${e(p.title)}</h3><small class="mt">${e(pcat(p.cat)[1])}${p.brand ? ' · ' + e(p.brand) : ''}</small><div class="pr">${pprice(p)}</div>
<div class="sl">${ico('user')}<span>${e(p.seller || 'Vendeur')}</span></div><div class="dl">${ico('truck')}${p.cat === 'services' ? 'Sur rendez-vous' : 'Livraison possible'} · ${e(p.city || '')}</div></div></a>`;

export const showroomBox = (src, mask, edit) => `<div class="box swb" data-src="${e(src || '')}" data-mask="${e(mask || '')}" data-edit="${edit ? '1' : ''}"><h3>${edit ? 'Showroom couleur de votre annonce (facultatif)' : 'Showroom : essayez d\'autres couleurs'}</h3>
<p class="mt">${mask ? 'Choisissez une couleur : l\'aperçu a été préparé par le vendeur. Il reste indicatif, la vraie couleur est celle de l\'annonce.' : edit ? 'Choisissez d\'abord la photo principale ci-dessus. Passez ensuite le doigt sur la carrosserie : le contour est trouvé automatiquement. Marquez les vitres, les roues et la route avec « Pas la carrosserie » si besoin. Vos acheteurs pourront alors changer la couleur en un geste.' : 'Passez le doigt sur la carrosserie de la voiture : le contour est trouvé automatiquement. Marquez les vitres, les roues et la route avec « Pas la carrosserie » pour corriger. Aperçu indicatif.'}</p>
${mask ? '' : `<div class="swm"><button type="button" class="on" data-m="fg">Carrosserie</button><button type="button" data-m="bg">Pas la carrosserie</button></div>`}
<canvas class="swc" ${edit && !src ? 'hidden' : ''}></canvas><div class="swr sws"></div>
${mask ? '' : '<label>Taille du pinceau <input type="range" class="swb2" min="6" max="40" value="14"></label>'}
<button class="btn s sm swx" type="button">${mask ? 'Voir la couleur d\'origine' : 'Tout effacer'}</button><p class="msg swmsg"></p></div>`;

const EVB = '<span class="evb" title="Électrique"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L5 14h6l-1 8 8-12h-6z"/></svg></span>';
export const isEv = v => v?.cat === 'electrique' || v?.fuel === 'electrique';
export const catArt = c => CATIMG[c[0]] ? `<span class="cw"><img class="cimg" alt="" src="${CATIMG[c[0]]}">${c[0] === 'electrique' ? EVB : ''}</span>` : `<svg class="v" viewBox="0 0 240 100" style="--c:${c[3]}"><use href="#${c[2]}"/></svg>`;

export const locBar = note => { const l = getLoc(); return `<div class="locbar">${ico('pin')}<div><b>${flag(l.country)} ${e(countryName(l.country))}</b> · ${e(l.city)}<small>${note || ''}</small></div><button type="button" class="btn s sm" data-openloc>Changer</button></div>` };
