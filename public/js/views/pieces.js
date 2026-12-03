// Vue : pièces, accessoires et services
import { e } from '../core/utils.js';
import { PCATS, pcat, DEMOV } from '../data/catalog.js';
import { fetchProducts, getProduct } from '../data/products.js';
import { pcard, ico, pprice, pvis, wa } from '../components/ui.js';
import { WHATSAPP as WA } from '../config.js';

export const ptiles = (on, cls = '') => `<div class="tiles ${cls}">${PCATS.map(c => `<a class="tile ${on === c[0] ? 'on' : ''}" href="#/pieces?cat=${c[0]}"><span class="ti">${ico(c[2])}</span><b>${c[1]}</b><small>${c[3]}</small></a>`).join('')}</div>`;
export async function pieces(p) {
  const c = p.get('cat') || '', q = p.get('q') || '', r = await fetchProducts({ cat: c, q });
  return `<section><div class="sh"><h2>${c ? pcat(c)[1] : 'Pièces et accessoires'}</h2><small class="mt">${r.length} article(s)</small></div>
<p class="mt" style="margin-top:-6px">Accessoires, équipement, pneus et roues, pièces détachées et services pour votre véhicule.</p>
${ptiles(c)}${c ? '<p><a class="btn s sm" href="#/pieces">Voir toutes les catégories</a></p>' : ''}
<div class="grid">${r.map(pcard).join('') || '<p class="empty">Aucun article pour le moment.</p>'}</div>
<div class="fin"><div><h3>Vous vendez des pièces ou des services ?</h3><p>Publiez votre article ou votre service : il sera visible après validation.</p></div><a class="btn p" href="#/vendre?type=produit">Publier</a></div></section>`;
}
export async function productView(id) {
  const x = await getProduct(id);
  if (!x) return '<p class="empty">Article introuvable.</p>';
  return `<section><a href="javascript:history.back()" class="btn s sm">← Retour</a><div class="two" style="margin-top:14px"><div class="gal"><div class="main pbig">${pvis(x)}</div></div>
<div><small class="mt">${e(pcat(x.cat)[1])}${x.brand ? ' · ' + e(x.brand) : ''}</small><h1 style="font-size:30px">${e(x.title)}</h1><div class="tot">${pprice(x)}</div>
<p class="mt">${x.cond ? (x.cond === 'neuf' ? 'Neuf' : 'Occasion') + ' · ' : ''}${e(x.city || '')}${x.seller ? ' · ' + e(x.seller) : ''}</p>
${x.compat ? `<div class="sp"><div><b>Compatible</b>${e(x.compat)}</div></div>` : ''}
<p>${e(x.desc || (x.cat === 'services' ? 'Service réalisé sur rendez-vous. Contactez-nous pour fixer un jour.' : 'Article disponible. Livraison possible sur demande.'))}</p>
<div class="fl"><a class="btn p" href="#/messages/new?t=product&id=${e(x.id)}">${ico('msg')}Envoyer un message</a></div><div class="fl" style="margin-top:8px"><a class="btn s sm" target="_blank" rel="noopener" href="${wa('Bonjour, je suis intéressé par : ' + x.title)}">WhatsApp (option)</a><a class="btn s sm" href="tel:+${WA}">Appeler</a></div><p class="wnote">${ico('shield')}<span>La discussion sur Autiva est protégée. Si vous continuez sur WhatsApp ou par téléphone, Autiva se tient à l'écart et ne peut pas vous protéger en cas d'arnaque.</span></p></div></div></section>`;
}
