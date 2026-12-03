// Vues : comparateur, trouver ma voiture, estimation de reprise, suivi de livraison
import { e, fmt } from '../core/utils.js';
import { sb, user, prof } from '../core/state.js';
import { myDeliveries, share } from '../data/delivery.js';
import { fetchV } from '../data/vehicles.js';
import { vis, ico, wa } from '../components/ui.js';
import { authView } from './auth.js';
import { DEMO } from '../config.js';

export async function compare(p) {
  const all = await fetchV({ limit: 100 }), a = all.find(v => v.id === p.get('a')) || all[0], b = all.find(v => v.id === p.get('b')) || all.find(v => v.id !== a?.id);
  if (!a || !b) return '<p class="empty">Il faut au moins deux annonces pour comparer.</p>';
  const opt = s => all.map(v => `<option value="${e(v.id)}" ${v.id === s.id ? 'selected' : ''}>${e(v.title)} ${v.year ?? ''}</option>`).join('');
  const row = (l, x, y, lower, f = n => n) => { const ok = x != null && y != null && x !== y; const bx = ok && (lower ? x < y : x > y), by = ok && (lower ? y < x : y > x); return `<tr><th>${l}</th><td class="${bx ? 'bt' : ''}">${x != null ? f(x) : '-'}</td><td class="${by ? 'bt' : ''}">${y != null ? f(y) : '-'}</td></tr>` };
  const card = v => `<div class="cc"><div class="ph">${vis(v)}</div><h3>${e(v.title)}</h3></div>`;
  return `<section><div class="sh"><h2>Comparateur</h2></div><p class="mt" style="margin-top:-6px">Comparez deux véhicules côte à côte. La meilleure valeur est en doré.</p>
<div class="two" style="grid-template-columns:1fr 1fr"><select data-cmp="a" aria-label="Premier véhicule">${opt(a)}</select><select data-cmp="b" aria-label="Second véhicule">${opt(b)}</select></div>
<div class="two" style="grid-template-columns:1fr 1fr;margin-top:12px">${card(a)}${card(b)}</div>
<div class="tb" style="margin-top:12px"><table class="cmpt"><tbody>${row('Prix', a.sale, b.sale, true, fmt)}${row('Année', a.year, b.year, false)}${row('Kilométrage', a.km, b.km, true, n => Number(n).toLocaleString('fr-FR') + ' km')}${row('Carburant', a.fuel, b.fuel, false)}${row('Places', a.seats, b.seats, false)}${row('Autonomie', a.range, b.range, false, n => n + ' km')}${row('Batterie', a.battery, b.battery, false, n => n + ' kWh')}</tbody></table></div>
<div class="fl"><a class="btn p" href="#/v/${e(a.id)}">Voir ${e(a.title)}</a><a class="btn p" href="#/v/${e(b.id)}">Voir ${e(b.title)}</a></div></section>`;
}
const radio = (n, l, o) => `<fieldset class="box qf"><legend>${l}</legend>${o.map((x, i) => `<label class="ck"><input type="radio" name="${n}" value="${x[0]}" ${i === 0 ? 'checked' : ''}> ${x[1]}</label>`).join('')}</fieldset>`;
export const quiz = () => `<section style="max-width:640px;margin:0 auto"><h2>Trouvez ma voiture</h2><p class="mt">Trois questions, trois suggestions parmi les annonces disponibles.</p>
<form id="qz">${radio('u', '1. Vous roulez surtout…', [['ville', 'En ville'], ['route', 'Sur la route, longs trajets'], ['famille', 'En famille']])}${radio('b', '2. Votre budget d\'achat ?', [['25', 'Moins de 25 millions'], ['45', '25 à 45 millions'], ['999', 'Plus de 45 millions']])}${radio('m', '3. Motorisation ?', [['', 'Peu importe'], ['electrique', 'Électrique']])}<button class="btn p" style="width:100%">Voir mes suggestions</button></form><div id="qr" style="margin-top:16px"></div></section>`;
export const reprise = () => `<section style="max-width:560px;margin:0 auto"><h2>Estimer ma voiture</h2><p class="mt">Estimation indicative pour la reprise. Le prix final est fixé après inspection.</p>
<form class="box" id="rp"><label>Marque</label><select name="b"><option value="22">Toyota</option><option value="28">Mercedes-Benz</option><option value="30">BMW</option><option value="16">Hyundai / Kia</option><option value="14">Autre</option></select><label>Année</label><select name="y">${Array.from({ length: 17 }, (_, i) => 2026 - i).map(y => `<option>${y}</option>`).join('')}</select><label>Kilométrage</label><select name="k"><option value="30">Moins de 50 000 km</option><option value="90">50 000 à 120 000 km</option><option value="160">Plus de 120 000 km</option></select>
<div class="tot" id="re" style="margin-top:12px"></div><a class="btn g" id="rw" target="_blank" rel="noopener" href="${wa('Bonjour, je souhaite faire estimer ma voiture.')}" style="width:100%;margin-top:10px">Demander une inspection sur WhatsApp</a></form></section>`;
const STEPS = ['Demande envoyée', 'Réservation confirmée', 'En livraison', 'Livrée'], STEP = { demande: 0, confirmee: 1, en_cours: 2, terminee: 3 };
const ROUTE = '<path d="M0 30C80 10 150 50 230 20S330 0 360 15" stroke="#10202c" stroke-width="22" fill="none"/><path d="M0 120H360M0 175H360M60 0V220M150 0V220M250 0V220M330 0V220" stroke="#1a1d22" stroke-width="5"/><text x="180" y="84" text-anchor="middle" fill="#6d7480" font-size="15" letter-spacing="2">Brazzaville</text><path id="rt1" d="M60 190C100 150 130 165 170 130S250 110 280 60S300 45 310 40" fill="none" stroke="#e9b949" stroke-opacity=".3" stroke-width="9" stroke-linecap="round"/><path d="M60 190C100 150 130 165 170 130S250 110 280 60S300 45 310 40" fill="none" stroke="#e9b949" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="190" r="6" fill="#fff"/><circle cx="310" cy="40" r="11" fill="#e9b949"/><circle cx="310" cy="40" r="4" fill="#111"/><g id="mk"><rect x="-11" y="-7" width="22" height="14" rx="5" fill="#e9b949" stroke="#111" stroke-width="2"/><circle r="3" fill="#111"/></g>';
export async function livraison() {
  let b = null, sample = false;
  if (user && sb) b = (await sb.from('bookings').select('id,status,delivery_address,dest_lat,dest_lng,start_date,vehicles(title)').eq('customer_id', user.id).eq('delivery', true).order('created_at', { ascending: false }).limit(1)).data?.[0];
  if (!b) { if (!user && DEMO) { b = { status: 'en_cours', vehicles: { title: 'Toyota Prado 2022' }, delivery_address: 'Poto-Poto' }; sample = true } else if (!user) return authView('connexion'); else return '<section><h2>Livraison à domicile</h2><div class="box"><p>Vous n\'avez pas de livraison en cours. Lors d\'une réservation de voiture, cochez « Livraison à domicile » pour recevoir votre véhicule où vous voulez.</p><a class="btn p" href="#/louer">Louer une voiture</a></div></section>' }
  const st = b.status === 'annulee' ? -1 : STEP[b.status] ?? 0, live = st === 2 && !sample;
  return `<section style="max-width:560px;margin:0 auto"><h2>Livraison à domicile</h2>${sample ? '<p class="note">Exemple animé. Vos vraies livraisons s\'afficheront ici, avec la position réelle du livreur sur une carte.</p>' : ''}
${live ? `<div class="lmap" id="lm" data-b="${e(b.id)}" ${b.dest_lat != null ? `data-dlat="${b.dest_lat}" data-dlng="${b.dest_lng}"` : ''}></div><div class="box" id="li">En attente de la position du livreur…</div>`
  : `<svg class="mp" viewBox="0 0 360 220" width="100%" role="img" aria-label="Carte de livraison" data-step="${st}" ${sample ? 'data-sim="1"' : ''}><rect width="360" height="220" rx="16" fill="#0f1114"/>${ROUTE}</svg>`}
<div class="box"><b>${e(b.vehicles?.title || '')}</b><div class="mt">${b.delivery_address ? 'Livraison : ' + e(b.delivery_address) : ''}</div><div class="tot" style="font-size:20px;margin-top:6px">${st < 0 ? 'Réservation annulée' : STEPS[st]}</div></div>
<div class="box"><div class="stp">${STEPS.map((s, i) => `<div class="sp2 ${i < st ? 'd' : i === st ? 'c' : ''}"><i>${i < st ? ico('check') : ''}</i>${s}</div>`).join('')}</div></div></section>`;
}
// Page du livreur (le vendeur) : démarrer la livraison et partager sa position
export async function livreur() {
  if (!user && !DEMO) return authView('connexion');
  if (!user) return authView('connexion');
  if (!['vendeur', 'admin'].includes(prof?.role)) return '<section><h2>Mes livraisons</h2><div class="box"><p>Cette page est réservée aux vendeurs.</p></div></section>';
  const list = await myDeliveries();
  return `<section style="max-width:640px;margin:0 auto"><h2>Mes livraisons</h2><p class="mt">Appuyez sur « Démarrer la livraison » quand vous quittez l'agence : votre position est envoyée au client en direct. Gardez cette page ouverte et l'écran allumé.</p>
${list.map(d => `<div class="box"><b>${e(d.vehicles?.title)}</b><div class="mt">${e(d.start_date)} · ${e(d.status === 'en_cours' ? 'En livraison' : 'Confirmée')}</div><p>${d.delivery_address ? 'Adresse : ' + e(d.delivery_address) : 'Adresse non précisée.'}${d.phone ? `<br>Client : <a href="tel:${e(d.phone)}">${e(d.phone)}</a>` : ''}</p>
${d.dest_lat != null ? `<a class="btn s sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${d.dest_lat},${d.dest_lng}">Itinéraire</a> ` : ''}<button class="btn p sm" data-dstart="${e(d.id)}">${d.status === 'en_cours' ? 'Reprendre le partage' : 'Démarrer la livraison'}</button> <button class="btn s sm" data-dend="${e(d.id)}">Terminer la livraison</button>
<p class="msg" data-sx="${e(d.id)}">${share.id === d.id ? 'Partage de position actif.' : ''}</p></div>`).join('') || '<div class="box"><p>Aucune livraison confirmée pour le moment. Confirmez une réservation avec livraison depuis le tableau de bord.</p></div>'}</section>`;
}
