// Vues : publier une vidéo (reel) et publier une entreprise de services
import { e } from '../core/utils.js';
import { sb, user, prof } from '../core/state.js';
import { SVCTAGS } from '../data/catalog.js';
import { COUNTRIES, country } from '../data/places.js';
import { getLoc } from '../core/loc.js';
import { ico } from '../components/ui.js';
import { authView } from './auth.js';
import { wa } from '../components/ui.js';

const chips = on => `<div class="chips"><a class="chip ${on === 'v' ? 'on' : ''}" href="#/vendre">Un véhicule</a><a class="chip" href="#/vendre?type=produit">Une pièce ou un accessoire</a><a class="chip ${on === 's' ? 'on' : ''}" href="#/entreprise">Un service (entreprise)</a><a class="chip ${on === 'r' ? 'on' : ''}" href="#/video">Une vidéo</a></div>`;
const gate = () => !user ? authView('connexion') : !['vendeur', 'admin'].includes(prof?.role) ? `<section><h2>Devenir vendeur</h2><div class="box"><p>Votre compte est un compte client. Contactez-nous : un administrateur activera votre espace vendeur.</p><a class="btn g" target="_blank" rel="noopener" href="${wa("Bonjour, je souhaite devenir vendeur sur Autiva. Compte : " + user.email)}">Demander l'accès vendeur</a></div></section>` : '';
export async function videoForm() {
  const g = gate(); if (g) return g;
  const L = { acheter: [], louer: [], accessoires: [], service: [] };
  if (sb) {
    const [v, p, s] = await Promise.all([
      sb.from('vehicles').select('id,title,for_sale,for_rent,categories(slug)').eq('seller_id', user.id).in('status', ['en_attente', 'publie']),
      sb.from('products').select('id,title').eq('seller_id', user.id).in('status', ['en_attente', 'publie']),
      sb.from('shops').select('id,name').eq('owner_id', user.id).eq('kind', 'service')]);
    (v.data || []).forEach(x => { if (x.for_sale) L.acheter.push([x.id, x.title]); if (x.for_rent && ['voiture', 'electrique'].includes(x.categories?.slug)) L.louer.push([x.id, x.title]) });
    L.accessoires = (p.data || []).map(x => [x.id, x.title]); L.service = (s.data || []).map(x => [x.id, x.name]);
  }
  return `<section><h2>Publier dans les reels</h2>${chips('r')}<form class="box" id="rf" data-items="${e(JSON.stringify(L))}">
<label>Rubrique</label><select name="section"><option value="acheter">Acheter : un véhicule à vendre</option><option value="louer">Louer : une voiture à louer</option><option value="accessoires">Accessoires : une pièce ou un accessoire</option><option value="service">Service : mon entreprise</option></select>
<label>Élément présenté</label><select name="target" required></select><p class="msg" id="rt0"></p>
<label>Légende</label><input name="caption" maxlength="200" placeholder="Ex. Nouvelle arrivée, prête à rouler">
<label>Type de publication</label><div class="chips" id="rkind"><button type="button" class="chip on" data-k="video">Une vidéo</button><button type="button" class="chip" data-k="photos">Des photos (comme sur Instagram)</button></div><input type="hidden" name="kind" value="video">
<div id="rvid"><label>Vidéo (MP4 ou WebM, 50 Mo maximum, de préférence verticale)</label><input type="file" name="video" accept="video/mp4,video/webm"></div>
<div id="rpho" hidden><label>Photos (1 à 10, on les fait défiler en glissant)</label><input type="file" name="photos" accept="image/*" multiple><div class="pv" id="rpv"></div></div><br>
<button class="btn p">Publier</button><p class="msg" id="rm"></p></form></section>`;
}
export async function companyForm() {
  const g = gate(); if (g) return g; const loc = getLoc();
  const ck = (n, v, l) => `<label class="ckb"><input type="checkbox" name="${n}" value="${v}">${l}</label>`;
  return `<section class="sellp"><h2>Publier mon entreprise</h2>${chips('s')}<p class="mt">Votre entreprise sera montrée aux clients de votre pays (et de la zone que vous desservez).</p><form id="cf" novalidate>
<fieldset class="fs"><legend>${ico('tools')}Votre entreprise</legend><div class="fg"><div class="w2"><label>Nom de l'entreprise *</label><input name="name" required minlength="2" maxlength="80"></div>
<div><label>${ico('pin')}Pays *</label><select name="ctry">${COUNTRIES.map(c => `<option value="${c.c}" ${c.c === loc.country ? 'selected' : ''}>${e(c.n)}</option>`).join('')}</select></div><div><label>${ico('pin')}Ville *</label><input name="city" list="ccities" value="${e(loc.city)}" autocomplete="off"><datalist id="ccities">${country(loc.country).cities.map(c => `<option>${e(c)}</option>`).join('')}</datalist></div>
<div class="w2"><label>${ico('phone')}Téléphone / WhatsApp (avec l'indicatif) *</label><input name="phone" type="tel" placeholder="+242 06 000 00 00"></div><div class="w2"><label>Adresse</label><input name="address" maxlength="200"></div></div></fieldset>
<fieldset class="fs"><legend>${ico('bars')}Services proposés</legend><div class="optg">${SVCTAGS.map(t => ck('tags', e(t), e(t))).join('')}</div><label>Présentation</label><textarea name="desc" rows="4" maxlength="500" placeholder="Votre expérience, vos marques, vos garanties…"></textarea></fieldset>
<fieldset class="fs"><legend>${ico('pin')}Zone desservie</legend><p class="mt">Cochez les villes de votre pays où vous intervenez, ou ajoutez-en d'autres.</p><div class="optg" id="areas">${country(loc.country).cities.map(c => ck('area', e(c), ico('pin') + e(c))).join('')}</div><label>Autres villes (séparées par une virgule)</label><input name="areas2" maxlength="160" placeholder="Ex. Dolisie, Oyo"></fieldset>
<fieldset class="fs"><legend>${ico('clock')}Informations pratiques</legend><div class="fg"><div><label>${ico('clock')}Horaires</label><input name="hours" maxlength="80" placeholder="Lun-Sam : 8h-18h"></div><div><label>${ico('money')}Tarifs indicatifs</label><input name="price" maxlength="120" placeholder="Diagnostic à partir de 10 000 FCFA"></div><div><label>${ico('shield')}Garantie</label><input name="warranty" maxlength="100" placeholder="30 jours sur les réparations"></div><div><label>${ico('cal')}Années d'expérience</label><input name="years" type="number" min="0" max="80"></div><div><label>${ico('user')}Langues parlées</label><input name="langs" maxlength="80" placeholder="Français, Lingala"></div></div>
<div class="optg">${ck('home', '1', ico('truck') + 'Je me déplace à domicile')}${ck('emergency', '1', ico('clock') + 'Urgences 24h/24')}${ck('quote', '1', ico('doc') + 'Devis gratuit')}</div>
<p class="mt" style="margin:10px 0 0"><b>Paiements acceptés</b></p><div class="optg">${['Espèces', 'Mobile Money', 'Carte bancaire', 'Virement'].map(p => ck('pay', p, ico('money') + p)).join('')}</div></fieldset>
<fieldset class="fs"><legend>${ico('camera')}Photos</legend><input type="file" name="img" accept="image/*" multiple><div class="pv" id="cpv"></div></fieldset>
<button class="btn p" style="width:100%;font-size:17px;padding:15px">Envoyer pour validation</button><p class="msg" id="cm2" role="status"></p></form></section>`;
}
