// Vue : Acheter / Louer / recherche (avec les marques électriques dans la catégorie Électriques)
import { e } from '../core/utils.js';
import { CATS, RENT_CATS, CAT_BRANDS, CAT_BRAND_TITLES } from '../data/catalog.js';
import { fetchV } from '../data/vehicles.js';
import { card, pcard, ico, mark, locBar } from '../components/ui.js';
import { getLoc } from '../core/loc.js';
import { COUNTRIES, country, countryName } from '../data/places.js';
import { fetchProducts } from '../data/products.js';

export async function list(p, mode) {
  const m = mode || p.get('mode') || '', rent = m === 'location';
  const o = { cat: p.get('cat') || '', mode: m, q: p.get('q') || '', fuel: p.get('fuel') || '', int: p.get('int') || '', brand: p.get('brand') || '', cond: p.get('cond') || '', sort: p.get('sort') || '', pmin: p.get('pmin') || '', pmax: p.get('pmax') || '', ymin: p.get('ymin') || '', country: p.get('country') || '', city: p.get('city') || '' };
  const loc = getLoc(); if (rent) { o.country = ''; const rc = p.get('city'); o.city = rc === '*' ? '' : (rc ?? loc.city) }
  const ev = o.cat === 'electrique';
  const base = rent ? '#/louer' : m === 'vente' ? '#/acheter' : '#/liste';
  const href = n => { const q = new URLSearchParams(), x = { ...o, ...n }; delete x.mode; if (rent && !x.city) x.city = '*'; for (const k in x) if (x[k]) q.set(k, x[k]); return base + (q.toString() ? '?' + q : '') };
  const bm = (v, b) => (v.brand || '').toLowerCase() === b.toLowerCase() || v.title.toLowerCase().includes(b.toLowerCase());
  let ra0 = await fetchV(o), fbAll = false; if (rent && o.city && !ra0.length) { ra0 = await fetchV({ ...o, city: '' }); fbAll = !!ra0.length }
  const ra = ra0.filter(v => !o.int || v.int?.length), pr = o.q ? await fetchProducts({ q: o.q, limit: 12 }) : [];
  const rb = o.brand ? ra.filter(v => bm(v, o.brand)) : ra;
  const pv = v => rent ? v.rent : m === 'vente' ? v.sale : (v.sale ?? v.rent);
  const r = rb.filter(v => (!o.cond || v.cond === o.cond) && (!o.pmin || (pv(v) ?? 0) >= +o.pmin) && (!o.pmax || (pv(v) ?? Infinity) <= +o.pmax) && (!o.ymin || (v.year ?? 0) >= +o.ymin));
  if (o.sort === 'prix_asc') r.sort((a, b) => (pv(a) ?? 1e15) - (pv(b) ?? 1e15)); else if (o.sort === 'prix_desc') r.sort((a, b) => (pv(b) ?? 0) - (pv(a) ?? 0)); else if (o.sort === 'annee') r.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const cats = CATS.filter(c => !rent || RENT_CATS.includes(c[0]));
  const cn = CATS.find(c => c[0] === o.cat)?.[1];
  const chip = (h, l, on) => `<a class="chip ${on ? 'on' : ''}" href="${h}">${e(l)}</a>`;
  const title = o.int ? 'Annonces avec visite 360°' : o.q ? `Résultats pour « ${e(o.q)} »` : o.cat ? `${e(cn)}${o.brand ? ' · ' + e(o.brand) : ''}` : rent ? 'Louer une voiture' : m === 'vente' ? 'Acheter un véhicule' : 'Tous les véhicules';
  // Dans chaque catégorie : uniquement les marques de cette catégorie (ex. Électriques : marques de voitures électriques)
  const bl = o.cat ? CAT_BRANDS[o.cat] : null, bt = o.cat ? CAT_BRAND_TITLES[o.cat] : null;
  const evs = bl ? (() => { const L = bl.map((b, i) => [b, ra.filter(v => bm(v, b)).length, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]);
    return `<div class="bs ${ev ? 'ev' : ''}"><div class="evh"><b>${bt[0]}</b><small>${bt[1]}</small></div><div class="chips" aria-label="Marques"><a class="chip ${o.brand ? '' : 'on'}" href="${href({ brand: '' })}">Toutes les marques</a>${L.map(([b, n]) => `<a class="chip ${o.brand === b ? 'on' : ''}" href="${href({ brand: b })}">${mark(b, 'sm')}${e(b)}${n ? ` <em>${n}</em>` : ''}</a>`).join('')}</div></div>` })() : '';
  const crumbs = [[rent ? 'Louer' : m === 'vente' ? 'Acheter' : 'Annonces', href({ cat: '', brand: '' })]].concat(o.cat ? [[cn, href({ brand: '' })]] : [], o.brand ? [[o.brand, href({})]] : []);
  const here = `<nav class="here" aria-label="Où vous êtes"><i class="dot"></i>Vous êtes ici : ${crumbs.map(c => `<a href="${c[1]}">${e(c[0])}</a>`).join(' › ')}</nav>`;
  return `<section><div class="sh"><h2>${title}</h2><small class="mt">${r.length} annonce(s)</small></div>
${here}
${rent ? `${locBar('Seules les locations de votre pays sont affichées. Choisir une ville est facultatif.')}<div class="chips" aria-label="Ville">${chip(href({ city: '*' }), 'Toutes les villes', !o.city)}${country(loc.country).cities.map(c => chip(href({ city: c }), c, o.city === c)).join('')}</div>${fbAll ? `<p class="note">${ico('help')}<span>Aucune voiture à louer à ${e(loc.city)} pour le moment : voici les locations de ${e(countryName(loc.country))}.</span></p>` : ''}` : ''}
${rent ? `<div class="note">${ico('shield')}<span>La location est proposée pour les <b>voitures</b> (essence, diesel et électriques). Pour acheter un autre véhicule, utilisez <a href="#/acheter">Acheter</a>.</span></div>` : ''}
<div class="chips" aria-label="Catégories">${chip(href({ cat: '', brand: '' }), 'Tous', !o.cat)}${cats.map(c => chip(href({ cat: c[0], brand: '', fuel: '' }), c[1], o.cat === c[0])).join('')}</div>
${evs}${rent || (o.cat && o.cat !== 'voiture') ? '' : `<div class="chips" aria-label="Carburant">${chip(href({ fuel: '' }), 'Tous carburants', !o.fuel)}${['essence', 'diesel', 'electrique', 'hybride'].map(f => chip(href({ fuel: f }), f[0].toUpperCase() + f.slice(1).replace('electrique', 'électrique'), o.fuel === f)).join('')}</div>`}
${rent ? '' : `<div class="chips" aria-label="État du véhicule">${chip(href({ cond: '' }), 'Tous états', !o.cond)}${chip(href({ cond: 'neuf' }), 'Neuf', o.cond === 'neuf')}${chip(href({ cond: 'occasion' }), 'Occasion', o.cond === 'occasion')}</div>`}
<details class="flt" ${o.pmin || o.pmax || o.ymin || o.sort || (!rent && (o.country || o.city)) ? 'open' : ''}><summary>${ico('sliders')}Filtres et tri${o.pmin || o.pmax || o.ymin || o.sort ? ' <i class="fbadge">actifs</i>' : ''}</summary><form id="ff" data-base="${base}" data-keep="${e(['cat', 'brand', 'q', 'fuel', 'int', 'cond'].filter(k => o[k]).map(k => k + '=' + encodeURIComponent(o[k])).concat(rent ? ['city=' + encodeURIComponent(o.city || '*')] : []).join('&'))}"><div class="fg">${rent ? '' : `<div><label>Pays du véhicule</label><select name="country"><option value="">Tous les pays</option>${COUNTRIES.map(c => `<option value="${c.c}" ${o.country === c.c ? 'selected' : ''}>${e(c.n)}</option>`).join('')}</select></div><div><label>Ville</label><input name="city" value="${e(o.city)}" placeholder="Ex. Hong Kong"></div>`}<div><label>${rent ? 'Prix par jour min.' : 'Prix min. (FCFA)'}</label><input type="number" name="pmin" min="0" value="${e(o.pmin)}"></div><div><label>${rent ? 'Prix par jour max.' : 'Prix max. (FCFA)'}</label><input type="number" name="pmax" min="0" value="${e(o.pmax)}"></div><div><label>Année minimum</label><input type="number" name="ymin" min="1950" max="2100" value="${e(o.ymin)}"></div><div><label>Trier par</label><select name="sort"><option value="">Pertinence</option><option value="prix_asc" ${o.sort === 'prix_asc' ? 'selected' : ''}>Prix croissant</option><option value="prix_desc" ${o.sort === 'prix_desc' ? 'selected' : ''}>Prix décroissant</option><option value="annee" ${o.sort === 'annee' ? 'selected' : ''}>Plus récents</option></select></div></div><div class="fl"><button class="btn p sm">Appliquer</button><a class="btn s sm" href="${href({ pmin: '', pmax: '', ymin: '', sort: '', country: '', city: rent ? o.city : '' })}">Réinitialiser</a></div></form></details>
<div class="grid">${r.map(v => card(v, rent ? 'location' : m === 'vente' ? 'vente' : '')).join('') || '<p class="empty">Aucune annonce ne correspond.<br><a class="btn s sm" href="' + href({ brand: '' }) + '">Voir toutes les annonces' + (ev ? ' électriques' : '') + '</a></p>'}</div>${pr.length ? `<div class="sh" style="margin-top:26px"><h2>Pièces, accessoires et services</h2></div><div class="grid">${pr.map(pcard).join('')}</div>` : ''}</section>`;
}
