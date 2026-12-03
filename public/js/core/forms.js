// Gestion des formulaires et actions (réservation, contact, connexion, publication, admin)
import { $, $$, e, fmt, toast } from '../core/utils.js';
import { sb, user, prof, favs } from '../core/state.js';
import { CATS, cat, DEMOV, SHOPS } from '../data/catalog.js';
import { fetchV, norm, pub } from '../data/vehicles.js';
import { wa, vis, price, card, head } from '../components/ui.js';
import { WHATSAPP as WA, DEMO, ADMIN_PATH } from '../config.js';
import { route } from './router.js';
import { bindFeed } from './feed.js';
import { bindProducts } from './products.js';
import { bindMedia } from './media.js';
import { bindTools } from './tools.js';
import { bindRows } from './rows.js';
import { bindSellForm } from './sellform.js';
import { bindChat } from './chatui.js';
import { bindImgSearch } from './imgsearch.js';
export function bind() {
  bindFeed(); bindProducts(); bindMedia(); bindTools(); bindRows();
  const cr = $('#cr');
  if (cr) { const up = () => { const p = +cr.p.value, a = +cr.a.value, n = +cr.n.value, P = p * 1e6 * (1 - a / 100), r = .09 / 12; $('#c1').textContent = p + ' M FCFA'; $('#c2').textContent = a + ' %'; $('#c3').textContent = n + ' mois'; $('#c4').textContent = fmt(Math.round(P * r / (1 - Math.pow(1 + r, -n)))) + ' / mois' }; cr.oninput = up; up() }
  const bf = $('#bf'), tot = () => { const a = new Date(bf.a.value), b = new Date(bf.b.value); if (!isNaN(a) && b >= a) { const d = (b - a) / 864e5 + 1; $('#bt').textContent = fmt(d * bf.dataset.p + (bf.d.checked ? 15000 : 0)); return d * bf.dataset.p + (bf.d.checked ? 15000 : 0) } };
  if (bf) { bf.oninput = tot; bf.onsubmit = async ev => { ev.preventDefault(); const m = $('#bm'), t = tot(); if (t == null) return m.textContent = 'Dates invalides.'; if (!user) return location.hash = '#/connexion'; if (bf.dataset.id.startsWith('d')) return m.textContent = 'Annonce de démonstration : réservation impossible.'; const { error } = await sb.from('bookings').insert({ vehicle_id: bf.dataset.id, customer_id: user.id, start_date: bf.a.value, end_date: bf.b.value, delivery: bf.d.checked, phone: bf.ph.value, delivery_address: bf.d.checked ? (bf.ad.value || null) : null, dest_lat: bf.d.checked && bf.dataset.lat ? +bf.dataset.lat : null, dest_lng: bf.d.checked && bf.dataset.lng ? +bf.dataset.lng : null, total_xaf: t }); m.textContent = error ? 'Erreur : ' + error.message : 'Demande envoyée. Le vendeur vous répondra.' } }
  const qf = $('#qf'); if (qf) qf.onsubmit = async ev => { ev.preventDefault(); const m = $('#qm'); if (qf.dataset.id.startsWith('d') || !sb) return m.textContent = 'Annonce de démonstration : message non envoyé.'; const { error } = await sb.from('inquiries').insert({ vehicle_id: qf.dataset.id, customer_id: user?.id ?? null, name: qf.n.value, phone: qf.t.value, message: qf.m.value }); m.textContent = error ? 'Erreur : ' + error.message : 'Message envoyé. Merci !' };
  const af = $('#af'); if (af) af.onsubmit = async ev => { ev.preventDefault(); const m = $('#am'); if (!sb) return m.textContent = 'Service indisponible.'; const up = af.dataset.m === 'inscription'; const r = up ? await sb.auth.signUp({ email: af.e.value, password: af.p.value, options: { data: { full_name: af.n.value, phone: af.t.value } } }) : await sb.auth.signInWithPassword({ email: af.e.value, password: af.p.value }); if (r.error) return m.textContent = 'Erreur : ' + r.error.message; if (up && !r.data.session) m.textContent = 'Compte créé. Vérifiez votre e-mail pour confirmer, puis connectez-vous.'; else location.hash = (location.hash.toLowerCase().startsWith('#/' + ADMIN_PATH) || location.pathname.toLowerCase().endsWith('/' + ADMIN_PATH)) ? '#/' + ADMIN_PATH : '#/espace' };
  const lo = $('#lo'); if (lo) lo.onclick = async () => { await sb.auth.signOut(); location.hash = '#/' };
  const mt = $('#mt'); if (mt) mt.oninput = () => $('#ml').href = wa(mt.value || 'Bonjour Autiva');
  const ff = $('#ff'); if (ff) ff.onsubmit = ev => { ev.preventDefault(); const p = new URLSearchParams(new FormData(ff)); [...p.keys()].forEach(k => !p.get(k) && p.delete(k)); location.hash = '#/liste?' + p };
  $$('[data-act]').forEach(b => b.onclick = async () => {
    if (!sb || prof?.role !== 'admin') return toast('Aperçu : actions désactivées');
    const M = { 'veh-pub': ['vehicles', { status: 'publie', verified: true }], 'veh-arc': ['vehicles', { status: 'archive' }], 'veh-unver': ['vehicles', { verified: false }], 'prod-pub': ['products', { status: 'publie' }], 'prod-arc': ['products', { status: 'archive' }], 'bk-ok': ['bookings', { status: 'confirmee' }], 'bk-end': ['bookings', { status: 'terminee' }], 'bk-no': ['bookings', { status: 'annulee' }], 'shop-spon': ['shops', { sponsored: b.dataset.v !== 'true' }], 'shop-ver': ['shops', { verified: b.dataset.v !== 'true' }], 'reel-pub': ['reels', { published: b.dataset.v !== 'true' }] }[b.dataset.act];
    const r = b.dataset.act === 'rev-del' ? await sb.from('reviews').delete().eq('id', b.dataset.id) : await sb.from(M[0]).update(M[1]).eq('id', b.dataset.id);
    toast(r.error ? r.error.message : 'Mis à jour'); if (!r.error) route();
  });
  $$('select[data-role]').forEach(s => s.onchange = async () => {
    if (!sb || prof?.role !== 'admin') return toast('Aperçu : actions désactivées');
    if (s.dataset.role === user.id) { toast('Vous ne pouvez pas modifier votre propre rôle ici'); return route() }
    const r = await sb.from('profiles').update({ role: s.value }).eq('id', s.dataset.role); toast(r.error ? r.error.message : 'Rôle mis à jour'); if (r.error) route();
  });
  bindSellForm(); bindChat(); bindImgSearch();
}
