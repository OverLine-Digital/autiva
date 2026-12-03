// Vue : espace d'un créateur / vendeur (façon TikTok) et « Mon espace »
import { e, fmt } from '../core/utils.js';
import { sb, user, prof } from '../core/state.js';
import { fetchV, norm } from '../data/vehicles.js';
import { fetchReels, myReels, creatorInfo, getFollowing } from '../data/reels.js';
import { card, rthumb, ico, fk } from '../components/ui.js';
import { authView } from './auth.js';
import { ADMIN_PATH } from '../config.js';

export async function profile(id, p) {
  const me = id === 'me' || (user && id === user.id);
  if (id === 'me' && !user) return authView('connexion');
  const sid = me ? user.id : id, isSeller = me && ['vendeur', 'admin'].includes(prof?.role);
  const tab = p.get('tab') || 'videos', info = await creatorInfo(sid), isF = !me && (await getFollowing()).includes(sid);
  const name = me ? (prof?.full_name || user.email) : info.name;
  let body = '';
  if (tab === 'videos') {
    const rs = me ? await myReels() : await fetchReels({ creator: sid });
    body = rs.length ? `<div class="vgrid">${rs.map(r => rthumb(r, me ? `<span class="pill ${r.published ? 'publie' : 'en_attente'}">${r.published ? 'Publiée' : 'En attente'}</span>` : '')).join('')}</div>` : `<p class="empty">${me ? 'Vous n\'avez pas encore de vidéo.<br><a class="btn p sm" href="#/video">Publier ma première vidéo</a>' : 'Aucune vidéo pour le moment.'}</p>`;
  } else if (tab === 'annonces') {
    let r = [];
    if (me && sb) r = ((await sb.from('vehicles').select('*,categories(slug,name),brands(name),vehicle_media(path,kind,position)').eq('seller_id', user.id).order('created_at', { ascending: false })).data || []).map(norm).map((v, i, a) => v);
    else r = await fetchV({ sid, limit: 60 });
    body = r.length ? `<div class="grid">${r.map(card).join('')}</div>` : `<p class="empty">${me ? 'Aucune annonce. <a href="#/vendre" style="color:var(--blue)">Publier une annonce</a>' : 'Aucune annonce.'}</p>`;
  } else if (tab === 'favoris' && me) {
    let r = []; if (sb) { const ids = ((await sb.from('favorites').select('vehicle_id').eq('user_id', user.id)).data || []).map(x => x.vehicle_id); if (ids.length) r = ((await sb.from('vehicles').select('*,categories(slug,name),brands(name),vehicle_media(path,kind,position)').in('id', ids)).data || []).map(norm) }
    body = r.length ? `<div class="grid">${r.map(card).join('')}</div>` : '<p class="empty">Touchez le cœur sur une annonce pour la retrouver ici.</p>';
  } else if (tab === 'reservations' && me) {
    const bk = sb ? (await sb.from('bookings').select('*,vehicles(title)').eq('customer_id', user.id).order('created_at', { ascending: false })).data || [] : [];
    body = `<div class="box">${bk.map(b => `<p>${e(b.vehicles?.title)} · ${b.start_date} → ${b.end_date} · <b>${e(b.status)}</b></p>`).join('') || '<p class="mt">Aucune réservation.</p>'}</div>`;
  }
  const tabs = [['videos', 'Vidéos'], ['annonces', 'Annonces']].concat(me ? [['favoris', 'Favoris'], ['reservations', 'Réservations']] : []);
  const base = me ? '#/espace' : '#/profil/' + encodeURIComponent(sid);
  return `<section class="pfl"><div class="pf"><span class="pfa">${e((name || '?')[0])}</span><div class="pfi"><h2>${e(name)}</h2><small class="mt">${me ? e(user.email) + ' · rôle : ' + e(prof?.role || 'client') : 'Vendeur Autiva'}</small>
<div class="pfs"><span><b>${fk(info.reels)}</b>Vidéos</span><span><b>${fk(info.likes)}</b>J'aime</span><span><b>${fk(info.followers)}</b>Abonnés</span></div></div></div>
<div class="fl pfb">${me ? `${isSeller ? '<a class="btn p sm" href="#/video">Publier une vidéo</a><a class="btn s sm" href="#/vendre">Publier une annonce</a><a class="btn s sm" href="#/entreprise">Mon entreprise</a><a class="btn s sm" href="#/livreur">Mes livraisons</a>' : '<a class="btn p sm" href="#/vendre">Devenir vendeur</a>'}${prof?.role === 'admin' ? `<a class="btn s sm" href="#/${ADMIN_PATH}">Administration</a>` : ''}<button class="btn s sm" id="lo">Déconnexion</button>` : `<button class="btn p sm fb ${isF ? 'on' : ''}" data-pf="${e(sid)}">${isF ? 'Suivi' : 'Suivre'}</button><a class="btn s sm" href="#/feed?creator=${e(sid)}">Voir ses reels</a>`}</div>
<div class="ftabs ptabs">${tabs.map(t => `<a class="${t[0] === tab ? 'on' : ''}" href="${base}${me ? '?tab=' : '?tab='}${t[0]}">${t[1]}</a>`).join('')}</div>${body}</section>`;
}
export const espace = p => profile('me', p);
