// Vue : toutes les marques, avec leurs logos et leur pays (infographie : les plus utilisées / les plus chères)
import { e } from '../core/utils.js';
import { BRAND_DATA, EV_BRANDS, CAT_BRANDS, CAT_BRAND_TITLES } from '../data/catalog.js';
import { mark } from '../components/ui.js';

const tile = (b, h) => `<a class="btile" href="${h || '#/liste?q=' + encodeURIComponent(b[0])}">${mark(b[0], 'lgm')}<b>${e(b[0])}</b><small>${e(b[1])}</small></a>`;
const grp = g => BRAND_DATA.filter(b => b[2] === g).map(b => tile(b)).join('');
const evg = () => EV_BRANDS.map(n => BRAND_DATA.find(b => b[0] === n)).filter(Boolean).map(b => tile(b, '#/acheter?cat=electrique&brand=' + encodeURIComponent(b[0]))).join('');
export const marques = () => `<section><div class="sh"><h2>Les marques</h2></div>
<h3 class="gh">Les plus utilisées en Afrique</h3>
<p class="mt">Fiables · Disponibles · Adaptées aux routes africaines · Bon rapport qualité/prix. Ces marques sont les plus courantes sur les routes africaines, grâce à leur robustesse, leur coût d'entretien abordable et la disponibilité des pièces.</p>
<div class="bgrid">${grp('u')}</div>
<h3 class="gh">Les marques chères <small>(moins utilisées en Afrique)</small></h3>
<p class="mt">Ces marques sont moins courantes en Afrique en raison de leur prix élevé, de la disponibilité limitée des pièces et de leur orientation plus luxe ou haut de gamme.</p>
<div class="bgrid">${grp('c')}</div>
<h3 class="gh">Les marques de voitures électriques</h3><p class="mt">Les marques qui fabriquent des voitures électriques : touchez-en une pour voir ses voitures électriques.</p><div class="bgrid">${evg()}</div>
${['moto', 'autobus', 'semi-remorque', 'remorque', 'transport-voitures', 'municipal'].map(c => `<h3 class="gh">${CAT_BRAND_TITLES[c][0]}</h3><div class="bgrid">${CAT_BRANDS[c].map(n => tile(BRAND_DATA.find(b => b[0] === n) || [n, '', ''], '#/acheter?cat=' + c + '&brand=' + encodeURIComponent(n))).join('')}</div>`).join('')}
<div class="box"><b>En Afrique, le choix d'une voiture dépend surtout de :</b><ul class="adv"><li>la fiabilité</li><li>la disponibilité des pièces</li><li>le coût d'entretien</li><li>la consommation de carburant</li><li>le prix d'achat</li></ul><a class="btn p sm" href="#/acheter">Voir les annonces</a></div></section>`;
