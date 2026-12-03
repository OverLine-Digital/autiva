// Vue : publier une pièce, un accessoire ou un service
import { e } from '../core/utils.js';
import { user, prof } from '../core/state.js';
import { PCATS } from '../data/catalog.js';
import { authView } from './auth.js';
import { wa } from '../components/ui.js';

export async function sellProduct() {
  if (!user) return authView('connexion');
  if (!['vendeur', 'admin'].includes(prof?.role)) return `<section><h2>Devenir vendeur</h2><div class="box"><p>Votre compte est un compte client. Contactez-nous : un administrateur activera votre espace vendeur.</p><a class="btn g" target="_blank" rel="noopener" href="${wa("Bonjour, je souhaite devenir vendeur sur Autiva. Compte : " + user.email)}">Demander l'accès vendeur</a></div></section>`;
  return `<section><h2>Publier une annonce</h2><div class="chips"><a class="chip" href="#/vendre">Un véhicule</a><a class="chip on" href="#/vendre?type=produit">Une pièce ou un accessoire</a><a class="chip" href="#/entreprise">Un service (entreprise)</a><a class="chip" href="#/video">Une vidéo</a></div>
<form class="box" id="pf"><label>Titre</label><input name="title" required minlength="3" placeholder="Ex. Plaquettes de frein Toyota Prado">
<div class="fl"><div><label>Catégorie</label><select name="category">${PCATS.map(c => `<option value="${c[0]}">${e(c[1])}</option>`).join('')}</select></div><div><label>État</label><select name="cond"><option value="">-</option><option value="neuf">Neuf</option><option value="occasion">Occasion</option></select></div></div>
<div class="fl"><div><label>Marque (facultatif)</label><input name="brand"></div><div><label>Compatible avec (facultatif)</label><input name="compat" placeholder="Ex. Toyota Prado, Hilux"></div></div>
<div class="fl"><div><label>Prix (FCFA), vide = sur devis</label><input type="number" name="price" min="0"></div><div><label>Précision (ex. dès)</label><input name="note" maxlength="60"></div><div><label>Ville</label><input name="city" value="Brazzaville"></div></div>
<div class="fl"><div><label>Référence / numéro de pièce</label><input name="ref" maxlength="60"></div><div><label>Quantité disponible</label><input type="number" name="stock" min="0"></div><div><label>Garantie</label><input name="warranty" maxlength="60" placeholder="Ex. 6 mois"></div></div><div class="fl"><div><label>Téléphone / WhatsApp *</label><input name="phone" type="tel" required placeholder="+242 06 000 00 00"></div></div><label class="ckb"><input type="checkbox" name="deliv">Livraison possible</label><label>Description</label><textarea name="desc" rows="4" placeholder="Compatibilité, état, utilisation…"></textarea><label>Photos (au moins 1)</label><input type="file" name="img" accept="image/*" multiple><br><br><button class="btn p">Envoyer pour validation</button><p class="msg" id="pm"></p></form></section>`;
}
