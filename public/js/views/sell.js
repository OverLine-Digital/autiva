// Vue : publier une annonce
import { $, $$, e, fmt, toast } from '../core/utils.js';
import { sb, user, prof, favs } from '../core/state.js';
import { CATS, cat, DEMOV, SHOPS, DOCS, RENT_DOCS, FUEL_POLICY } from '../data/catalog.js';
import { fetchV, norm, pub } from '../data/vehicles.js';
import { wa, vis, price, card, head, ico } from '../components/ui.js';
import { getLoc } from '../core/loc.js';
import { COUNTRIES, country } from '../data/places.js';
import { WHATSAPP as WA, DEMO } from '../config.js';
import { authView } from './auth.js';
export async function vendre() {
  if (!user) return authView('connexion');
  if (!['vendeur', 'admin'].includes(prof?.role)) return `<section><h2>Devenir vendeur</h2><div class="box"><p>Votre compte est un compte client. Pour publier des annonces, contactez-nous : un administrateur activera votre espace vendeur.</p><a class="btn g" target="_blank" rel="noopener" href="${wa('Bonjour, je souhaite devenir vendeur sur Autiva. Compte : ' + user.email)}">Demander l'accès vendeur</a></div></section>`;
  const brands = sb ? (await sb.from('brands').select('id,name').order('name')).data || [] : [];
  const L = (i, t) => `<label>${ico(i)}${t}</label>`;
  return `<section class="sellp"><h2>Publier une annonce</h2><div class="chips"><a class="chip on" href="#/vendre">Un véhicule</a><a class="chip" href="#/vendre?type=produit">Une pièce ou un accessoire</a><a class="chip" href="#/entreprise">Un service (entreprise)</a><a class="chip" href="#/video">Une vidéo</a></div>
<p class="mt">Les questions changent selon le type de véhicule et selon que vous vendez ou louez. Plus l'annonce est complète, plus vite elle se vend.</p>
<form id="sf2" novalidate>
<div class="cmeter" id="cmeter"><div class="cmh"><b>Annonce complète à <span id="cmp">0</span> %</b><small id="cmt">Remplissez les champs ci-dessous.</small></div><div class="bar"><i id="cmb" style="width:0"></i></div></div>

<fieldset class="fs"><legend>${ico('car')}Informations principales</legend>
<div class="fg"><div class="w2">${L('tag', 'Titre de l\'annonce *')}<input name="title" required minlength="3" placeholder="Ex. Toyota Prado TX 2022, 7 places"></div>
<div>${L('bars', 'Type de véhicule *')}<select name="cat">${CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></div>
<div>${L('tag', 'Marque')}<select name="brand"><option value="">-</option>${brands.map(b => `<option value="${b.id}">${e(b.name)}</option>`).join('')}</select></div>
<div>${L('car', 'Modèle')}<input name="model" placeholder="Ex. Prado, Classe C, MT-07, Actros"></div>
<div>${L('cal', 'Année *')}<input type="number" name="year" min="1950" max="2100" placeholder="2022"></div>
<div id="condw">${L('tag', 'État (neuf ou occasion) <span class="rq" id="condq">*</span>')}<select name="cond"><option value="">-</option><option value="neuf">Neuf</option><option value="occasion">Occasion</option></select></div></div></fieldset>

<fieldset class="fs"><legend>${ico('engine')}Caractéristiques</legend>
<div class="fg"><div data-f="km">${L('gauge', 'Kilométrage (km) *')}<input type="number" name="km" min="0" placeholder="45000"></div>
<div data-f="fuel">${L('fuel', 'Carburant *')}<select name="fuel"><option value="essence">Essence</option><option value="diesel">Diesel</option><option value="electrique">Électrique</option><option value="hybride">Hybride</option></select></div>
<div data-f="tr">${L('gear', 'Boîte de vitesses')}<select name="tr"><option value="">-</option><option value="auto">Automatique</option><option value="manuelle">Manuelle</option></select></div>
<div data-f="seats">${L('user', 'Nombre de places')}<input type="number" name="seats" min="1" max="100"></div>
<div data-f="doors">${L('door', 'Nombre de portes')}<select name="doors"><option value="">-</option><option>2</option><option>3</option><option>4</option><option>5</option></select></div>
<div data-f="color">${L('palette', 'Couleur')}<input name="color" placeholder="Ex. Noir"></div>
<div data-f="cc">${L('engine', 'Cylindrée (cm³)')}<input type="number" name="cc" min="1" placeholder="2755"></div>
<div data-f="hp">${L('bars', 'Puissance (chevaux)')}<input type="number" name="hp" min="1" placeholder="204"></div>
<div data-f="drive">${L('key', 'Transmission')}<select name="drive"><option value="">-</option><option value="traction">Traction avant</option><option value="propulsion">Propulsion arrière</option><option value="4x4">4x4 / intégrale</option></select></div>
<div data-f="ev">${L('plug', 'Batterie (kWh)')}<input type="number" step="0.1" name="kwh"></div>
<div data-f="ev">${L('plug', 'Autonomie (km)')}<input type="number" name="rng"></div></div></fieldset>

<fieldset class="fs" id="csf" hidden><legend>${ico('gear')}<span id="cst">Informations spécifiques</span></legend><div class="fg" id="cspec"></div></fieldset>

<fieldset class="fs"><legend>${ico('check')}Équipements</legend><div class="optg" id="optg"></div></fieldset>

<fieldset class="fs"><legend>${ico('doc')}Documents et état</legend><div class="optg">${DOCS.map(o => `<label class="ckb"><input type="checkbox" name="doc" value="${o[0]}">${ico(o[2])}${o[1]}</label>`).join('')}<label class="ckb"><input type="checkbox" name="accfree">${ico('shield')}Jamais accidenté</label></div><p class="mt">Cochez seulement ce qui est vrai : l'acheteur ou le locataire vérifiera les documents.</p></fieldset>

<fieldset class="fs"><legend>${ico('money')}Vente ou location</legend><p class="mt">Choisissez un mode, ou les deux (la location est réservée aux voitures). Chaque mode a ses propres questions.</p>
<div class="two2"><div class="pb" id="pbs"><label class="ckb big"><input type="checkbox" name="fs">${ico('tag')}À vendre</label><div class="fg"><div>${L('money', 'Prix de vente (FCFA) *')}<input type="number" name="ps" min="0"></div><div>${L('tag', 'Ancien prix (pour afficher une remise)')}<input type="number" name="old" min="0"></div><div>${L('shield', 'Garantie vendeur (mois)')}<input type="number" name="warranty" min="0" max="60" placeholder="0 = sans garantie"></div></div>
<label class="ckb"><input type="checkbox" name="nego">${ico('hand')}Prix négociable</label><label class="ckb"><input type="checkbox" name="tradein">${ico('hand')}Reprise de l'ancien véhicule acceptée</label><label class="ckb"><input type="checkbox" name="testdrive">${ico('key')}Essai possible sur rendez-vous</label></div>
<div class="pb" id="pbr" data-cats="voiture electrique"><label class="ckb big"><input type="checkbox" name="fr">${ico('cal')}À louer</label><div class="fg"><div>${L('money', 'Prix par jour (FCFA) *')}<input type="number" name="pr" min="0"></div><div>${L('money', 'Prix par semaine')}<input type="number" name="rweek" min="0"></div><div>${L('money', 'Prix par mois')}<input type="number" name="rmonth" min="0"></div><div>${L('money', 'Caution (FCFA)')}<input type="number" name="rdep" min="0"></div><div>${L('ruler', 'Kilomètres inclus par jour')}<input type="number" name="rkm" min="0"></div><div>${L('money', 'Prix du km en plus (FCFA)')}<input type="number" name="rxkm" min="0"></div><div>${L('user', 'Âge minimum du conducteur')}<input type="number" name="rage" min="18" max="80" placeholder="25"></div><div>${L('key', 'Permis depuis (ans)')}<input type="number" name="rlic" min="0" max="60" placeholder="3"></div><div>${L('clock', 'Durée minimale (jours)')}<input type="number" name="rmin" min="1" max="365" placeholder="1"></div><div>${L('fuel', 'Carburant')}<select name="rfuel">${Object.entries(FUEL_POLICY).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div></div>
<label class="ckb"><input type="checkbox" name="rdrv">${ico('user')}Avec chauffeur</label><div class="fg" id="rdf" hidden><div>${L('money', 'Frais du chauffeur par jour (FCFA)')}<input type="number" name="rdfee" min="0"></div></div>
<label class="ckb"><input type="checkbox" name="rins">${ico('shield')}Assurance incluse</label><label class="ckb"><input type="checkbox" name="rout">${ico('pin')}Sortie hors de Brazzaville autorisée</label>
<p class="mt" style="margin:10px 0 0"><b>Documents à présenter par le locataire</b></p><div class="optg">${RENT_DOCS.map(o => `<label class="ckb"><input type="checkbox" name="rdoc" value="${o[0]}" ${o[0] === 'permis' || o[0] === 'identite' ? 'checked' : ''}>${ico(o[2])}${o[1]}</label>`).join('')}</div></div></div></fieldset>

<fieldset class="fs"><legend>${ico('pin')}Localisation et contact</legend><p class="mt">Indiquez où se trouve le véhicule (pays et ville), même s'il est à l'étranger. Une <b>location</b> n'est visible que par les clients du même pays.</p>
<div class="fg"><div>${L('pin', 'Pays où se trouve le véhicule *')}<select name="ctry">${COUNTRIES.map(c => `<option value="${c.c}" ${c.c === getLoc().country ? 'selected' : ''}>${e(c.n)}</option>`).join('')}</select></div><div>${L('pin', 'Ville *')}<input name="city" list="cities" value="${e(getLoc().city)}" autocomplete="off"><datalist id="cities">${country(getLoc().country).cities.map(c => `<option>${e(c)}</option>`).join('')}</datalist></div><div class="w2">${L('phone', 'Téléphone / WhatsApp de l\'annonce *')}<input name="phone" type="tel" placeholder="+242 06 000 00 00"></div></div>
<label class="ckb"><input type="checkbox" name="deliv">${ico('truck')}Livraison possible</label><div class="fg" id="dff" hidden><div>${L('money', 'Frais de livraison (FCFA)')}<input type="number" name="dfee" min="0" placeholder="15000"></div><div>${L('truck', 'Villes ou pays livrés')}<input name="dzone" maxlength="120" placeholder="Ex. Brazzaville, Pointe-Noire"></div></div></fieldset>

<fieldset class="fs"><legend>${ico('help')}Description</legend><textarea name="desc" rows="5" maxlength="2000" placeholder="Parlez de l'entretien, de l'historique, des défauts éventuels, de la raison de la vente…"></textarea><small class="mt"><span id="dcn">0</span> / 2000 caractères (au moins 40 conseillés)</small></fieldset>

<fieldset class="fs"><legend>${ico('camera')}Photos</legend>
<div class="phb"><b>${ico('camera')}Photos du véhicule <span class="req">au moins 3 conseillées</span></b><p class="mt">Avant, côtés, arrière, tableau de bord, intérieur. Ce sont les photos affichées en premier sur l'annonce.</p><input type="file" name="img" accept="image/*" multiple><div class="pv" id="pv1"></div></div>
<div class="phb"><b>${ico('rot')}Photos 360° de l'intérieur <span class="req">facultatif, 3 à 6 vues conseillées</span></b><p class="mt">Des vues différentes de l'habitacle (place conducteur, banquette arrière, tableau de bord, coffre) que l'acheteur explore en glissant le doigt. Ce ne sont pas les photos ci-dessus : ne mettez pas ici l'extérieur.</p><input type="file" name="int" accept="image/*" multiple><div class="pv" id="pv2"></div></div>
</fieldset>
<fieldset class="fs"><legend>${ico('palette')}Couleurs proposées</legend><p class="mt">Si vous proposez ce véhicule en <b>plusieurs couleurs</b> (à vendre ou à louer), ajoutez-les ici avec les <b>vraies photos de chaque couleur</b>. Le client choisira la couleur et verra ses photos. Les photos ci-dessus correspondent à la couleur indiquée dans « Couleur » plus haut.</p><div class="fg"><div>${L('palette', 'Teinte de la couleur des photos ci-dessus')}<input type="color" name="chex" value="#111827"></div></div><div id="cvars"></div><button type="button" class="btn s sm" id="addcol">+ Ajouter une autre couleur</button></fieldset>

<p class="msg" id="sm" role="status"></p><button class="btn p" style="width:100%;font-size:17px;padding:15px">Envoyer pour validation</button><p class="mt" style="text-align:center">Votre annonce sera publiée après contrôle par notre équipe.</p></form></section>`;
}
