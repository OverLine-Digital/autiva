// Vue : accueil (tableau de bord)
import { e } from '../core/utils.js';
import { CATS, BRAND_DATA, RENT_CATS, PCATS } from '../data/catalog.js';
import { fetchV } from '../data/vehicles.js';
import { fetchShops } from '../data/shops.js';
import { fetchProducts } from '../data/products.js';
import { fetchServices } from '../data/services.js';
import { fetchReels } from '../data/reels.js';
import { card, pcard, scard, rthumb, head, ico, arrow, stars, mark, wa, catArt, fk } from '../components/ui.js';
import { ptiles } from './pieces.js';
import { getLoc } from '../core/loc.js';
import { normTxt } from '../data/places.js';

const SHOP_IMG = ['assets/prado.jpg', 'assets/merc.jpg', 'assets/bmw.jpg', 'assets/def.jpg'];
const art = catArt;

export async function home() {
  const [all, rentAll, shops, prods, svcs, reels] = await Promise.all([fetchV({ limit: 200 }), fetchV({ mode: 'location', limit: 100 }), fetchShops(), fetchProducts({ limit: 60 }), fetchServices({ limit: 10 }), fetchReels({ limit: 10 })]);
  const cnt = s => all.filter(v => v.cat === s).length, nbS = n => all.filter(v => v.seller === n).length;
  const sponsored = shops.filter(s => s.sponsored), rent = rentAll.filter(v => v.rent && RENT_CATS.includes(v.cat)).sort((a, b) => (normTxt(b.city) === normTxt(getLoc().city)) - (normTxt(a.city) === normTxt(getLoc().city)));
    return `
<div class="hero">
  <div class="bn"><img alt="" src="assets/hero.jpg"><div class="t"><small class="kick">AUTIVA</small><h1 id="bh">Le marché de l\'automobile près de chez vous</h1><p id="bp">Voitures, électriques, motos, bus, camions, pièces et services : tout au même endroit.</p><a class="btn w" href="#/acheter">Explorer maintenant ${arrow()}</a></div><div class="dots"><i class="on"></i><i></i><i></i></div></div>
  <div class="side"><h3>Que voulez-vous faire ?</h3>
    <a href="#/acheter">${ico('tag')}Acheter un véhicule</a><a href="#/louer">${ico('cal')}Louer une voiture</a><a href="#/pieces">${ico('gear')}Pièces et accessoires</a><a href="#/services">${ico('tools')}Services auto</a></div>
</div>
<section class="panel catp"><div class="cph"><span class="ci">${ico('car')}</span><div><h2>Toutes les catégories</h2><p>Trouvez le véhicule qui correspond à vos besoins</p></div></div><div class="cats">
  <a class="ct all" href="#/acheter"><span class="gi"><svg class="ic" viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg></span><b>Toutes</b></a>
  ${CATS.map(c => `<a class="ct" href="#/acheter?cat=${c[0]}"><span class="tp">${art(c)}</span><b>${c[1]}</b></a>`).join('')}
</div>
<div class="cph sub2"><span class="ci g">${ico('gear')}</span><div><h2>Accessoires, pièces et services</h2><p>Pneus, équipements, pièces détachées, garages, lavage, dépannage…</p></div></div><div class="cats">${PCATS.map(c => `<a class="ct pc2" href="#/pieces?cat=${c[0]}"><span class="tp"><i class="pico">${ico(c[2])}</i></span><b>${c[1]}</b></a>`).join('')}<a class="ct pc2 svc2" href="#/services"><span class="tp"><i class="pico">${ico('tools')}</i></span><b>Services auto</b></a></div></section>
<section>${head('<span class="fire"></span>Annonces populaires', '#/acheter')}<div class="row">${all.slice(0, 12).map(card).join('') || '<p class="empty">Aucune annonce pour le moment.</p>'}</div></section>
${all.filter(v => v.sale && v.old > v.sale).length ? `<section>${head('Meilleures affaires', '#/acheter')}<div class="row">${all.filter(v => v.sale && v.old > v.sale).sort((a, b) => b.old / b.sale - a.old / a.sale).slice(0, 12).map(card).join('')}</div></section>` : ''}
<section>${head('Voitures à louer', '#/louer')}<div class="row">${rent.map(v => card(v, 'location')).join('') || '<p class="empty">Bientôt disponibles.</p>'}</div></section>
<section>${head('Reels', '#/feed')}<div class="row vrow">${reels.map(r => rthumb(r)).join('') || '<p class="empty">Bientôt disponibles.</p>'}</div></section>
<section>${head('Outils pour vous aider')}<div class="tiles scroll">${[['rot', 'Visite 360°', 'L\'intérieur des annonces', '#/acheter?int=1'], ['bars', 'Comparer', 'Deux véhicules côte à côte', '#/comparer'], ['help', 'Trouver ma voiture', '3 questions, 3 idées', '#/quiz'], ['calc', 'Crédit', 'Simulez votre mensualité', '#/credit'], ['tag', 'Estimer ma voiture', 'Prix de reprise', '#/reprise'], ['truck', 'Livraison', 'Suivre ma livraison', '#/livraison']].map(t => `<a class="tile" href="${t[3]}"><span class="ti">${ico(t[0])}</span><b>${t[1]}</b><small>${t[2]}</small></a>`).join('')}</div></section>
<section>${head('Marques populaires', '#/marques')}<div class="row">${BRAND_DATA.filter(b => b[2] === 'u').slice(0, 18).map(b => `<a class="brand" href="#/liste?q=${encodeURIComponent(b[0])}">${mark(b[0])}${e(b[0])}</a>`).join('')}<a class="brand" href="#/marques">Toutes les marques</a></div></section>
<section>${head('Voitures électriques', '#/acheter?cat=electrique')}<div class="row">${all.filter(v => v.cat === 'electrique' || v.fuel === 'electrique').map(card).join('') || '<p class="empty">Bientôt disponibles.</p>'}</div></section>
${CATS.filter(c => !['voiture', 'electrique'].includes(c[0])).map(c => { const l = all.filter(v => v.cat === c[0]); return l.length ? `<section>${head(`<span class="hi">${art(c)}</span>${c[1]}`, '#/acheter?cat=' + c[0])}<div class="row">${l.map(card).join('')}</div></section>` : '' }).join('')}
<section>${head('Pièces et accessoires', '#/pieces')}${ptiles('', 'scroll')}<div class="row" style="margin-top:14px">${prods.slice(0, 10).map(pcard).join('')}</div></section>
<section>${head('Services pour votre véhicule', '#/services')}<div class="row">${svcs.map(scard).join('') || '<p class="empty">Bientôt disponibles.</p>'}</div></section>
${sponsored.length ? `<section class="band">${head('Concessionnaires sponsorisés', '#/acheter')}<div class="row">${sponsored.map((s, i) => `<a class="shop" href="#/liste?q=${encodeURIComponent(s.name)}"><div class="si" style="background-image:url(${SHOP_IMG[i % 4]})"></div><div class="sb2"><div class="lg">${e(s.name[0])}</div><div><b>${e(s.name)}</b><br><small>${e(s.cat)}</small></div></div><span class="tag">Sponsorisé</span>${stars(s.rating)}<span class="go">Voir la boutique ${arrow()}</span></a>`).join('')}</div></section>` : ''}
<a class="fin" href="#/credit"><div><h3>Financez votre véhicule</h3><p>Simulez votre mensualité en quelques secondes, apport et durée au choix.</p></div><span class="btn p">Simuler mon crédit</span></a>
<section>${head('Pourquoi Autiva')}<div class="why">${[['shield', 'Annonces contrôlées', 'Chaque annonce est validée par notre équipe avant publication, avec un badge Vérifié.'], ['msg', 'Contact direct', 'Écrivez au vendeur sur WhatsApp ou par téléphone, sans intermédiaire.'], ['rot', 'Voir avant de se déplacer', 'Visite 360° de l\'intérieur et essai de couleurs sur la photo.'], ['truck', 'Livraison suivie', 'Suivez votre voiture sur une carte, en direct, jusqu\'à chez vous.']].map(w => `<div><span class="ti">${ico(w[0])}</span><b>${w[1]}</b><small>${w[2]}</small></div>`).join('')}</div></section>
<section>${head('Comment ça marche')}<div class="how">
  ${[['Choisissez', 'Parcourez les annonces, achat ou location.'], ['Contactez', 'Écrivez au vendeur par WhatsApp ou par formulaire.'], ['Réservez', 'Demandez vos dates, une visite ou un essai.'], ['Roulez', 'Récupérez votre véhicule ou faites-vous livrer.']].map((s, i) => `<div><span class="n">${i + 1}</span><b>${s[0]}</b><small>${s[1]}</small></div>`).join('')}</div></section>
<section>${head('Véhicules par catégorie')}<div class="sectors">${CATS.map(c => `<a class="sec" href="#/acheter?cat=${c[0]}">${art(c)}<b>${c[1]}</b><small>${cnt(c[0])} annonce(s)</small></a>`).join('')}</div></section>
<section>${head('Vendeurs populaires')}<div class="row">${shops.map(s => `<a class="seller" href="#/liste?q=${encodeURIComponent(s.name)}"><span class="av">${e(s.name[0])}</span><span><b>${e(s.name)}</b><small>${e(s.cat)}</small>${stars(s.rating)}<em>${nbS(s.name)} annonce(s)</em></span></a>`).join('')}</div></section>
<section>${head('Dernières annonces', '#/acheter')}<div class="grid">${all.slice(0, 30).map(card).join('')}</div></section>
<a class="help" target="_blank" rel="noopener" href="${wa('Bonjour Autiva, j\'ai besoin d\'aide.')}">Besoin d'aide ? Écrivez-nous sur WhatsApp</a>`;
}
