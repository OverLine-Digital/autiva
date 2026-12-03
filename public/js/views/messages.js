// Vue : messagerie interne (boîte de réception et conversation)
import { e } from '../core/utils.js';
import { chatUser, listConvs, getConv, startConv, subject } from '../data/chat.js';
import { authView } from './auth.js';
import { ico } from '../components/ui.js';

const agoMsg = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'à l\'instant' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) };
export const SAFE = `<details class="safe"><summary>${ico('shield')}Conseils de sécurité</summary><ul><li>Restez sur la messagerie Autiva : c'est la seule discussion que nous pouvons contrôler.</li><li>Ne payez jamais à l'avance sans avoir vu le véhicule et les documents.</li><li>Rencontrez le vendeur dans un lieu public, avec un proche si possible.</li><li>Méfiez-vous des prix trop bas, des urgences et des demandes de code ou de transfert d'argent.</li></ul></details>
<p class="wnote">${ico('shield')}<span><b>WhatsApp et téléphone sont des options.</b> Si vous continuez la discussion en dehors d'Autiva, notre équipe n'a aucun moyen de la suivre : Autiva se tient à l'écart de ces échanges et ne peut pas vous protéger en cas d'arnaque ou de litige.</span></p>`;
export async function messages(p, id) {
  if (!chatUser()) return authView('connexion');
  if (id === 'new') {
    const t = p.get('t') || 'vehicle', sid = p.get('id') || '', r = await startConv(t, sid);
    if (r?.error) return `<section class="msgp"><div class="box"><h2>Messagerie</h2><p>${e(r.error)}</p><a class="btn s" href="javascript:history.back()">← Retour</a></div></section>`;
    if (!r) return `<section class="msgp"><div class="box"><h2>Messagerie</h2><p>Impossible d'ouvrir cette discussion.</p><a class="btn s" href="#/messages">Mes messages</a></div></section>`;
    const s = await subject(t, sid); try { sessionStorage.setItem('draft_' + r, `Bonjour, je suis intéressé par « ${s?.title || 'votre annonce'} ». Est-il toujours disponible ?`) } catch { }
    setTimeout(() => { location.replace('#/messages/' + r) }, 0); return '<p class="empty">Ouverture de la discussion…</p>';
  }
  if (id) {
    const c = await getConv(id); if (!c) return '<section class="msgp"><div class="box"><h2>Discussion introuvable</h2><a class="btn s" href="#/messages">← Mes messages</a></div></section>';
    return `<section class="msgp thread" data-cid="${e(c.id)}"><div class="th"><a class="btn s sm" href="#/messages">← Messages</a><div><b>${e(c.other)}</b><small class="mt"><a href="${e(c.link)}">${e(c.title)}</a></small></div></div>
${c.demo ? `<p class="note">${ico('help')}<span>Mode démonstration : les réponses du vendeur sont simulées.</span></p>` : ''}${SAFE}
<div class="msgs" id="msgs">${c.msgs.length ? c.msgs.map(m => `<div class="bub ${m.mine ? 'me' : ''}"><span>${e(m.body).replace(/\n/g, '<br>')}</span><i>${agoMsg(m.at)}</i></div>`).join('') : '<p class="mt" style="text-align:center">Écrivez votre premier message.</p>'}</div>
<div class="qrep">${['Est-il toujours disponible ?', 'Quel est votre dernier prix ?', 'Puis-je venir le voir ?', 'La livraison est-elle possible ?'].map(t => `<button type="button" data-q="${e(t)}">${e(t)}</button>`).join('')}</div>
<form class="comp" id="cfm"><textarea id="ct" rows="2" maxlength="2000" placeholder="Votre message…" aria-label="Votre message"></textarea><button class="btn p" aria-label="Envoyer">${ico('share')}Envoyer</button></form></section>`;
  }
  const L = await listConvs();
  return `<section class="msgp"><div class="sh"><h2>Messages</h2><small class="mt">${L.length} discussion(s)</small></div>${SAFE}
<div class="clist">${L.map(c => `<a class="ci2 ${c.unread ? 'un' : ''}" href="#/messages/${e(c.id)}"><span class="avs2">${e((c.other || '?')[0])}</span><div><b>${e(c.other)}</b><small class="mt">${e(c.title)}</small><span class="lm">${e(c.last).slice(0, 90)}</span></div><div class="cr"><small>${agoMsg(c.at)}</small>${c.unread ? `<i>${c.unread}</i>` : ''}</div></a>`).join('') || `<div class="empty"><p>Vous n'avez pas encore de discussion.</p><p class="mt">Ouvrez une annonce et touchez « Envoyer un message » pour contacter le vendeur.</p><a class="btn p" href="#/acheter">Voir les annonces</a></div>`}</div></section>`;
}
