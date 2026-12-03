// Messagerie interne : base de la discussion entre acheteur et vendeur (WhatsApp reste une option).
// Deux modes : base Supabase (site en ligne) ou stockage local simulé (démonstration, sans réponse réelle).
import { sb, user, prof } from '../core/state.js';
import { DEMO } from '../config.js';
import { DEMOV, DEMOS } from './catalog.js';

const LS = 'chat_demo_v1', demoMode = () => DEMO || !sb;
export const chatUser = () => user?.id ? { id: user.id, name: prof?.full_name || (user.email || 'Moi').split('@')[0] } : demoMode() ? { id: 'demo-user', name: 'Vous' } : null;
const rd = () => { try { return JSON.parse(localStorage.getItem(LS) || '{"c":[]}') } catch { return { c: [] } } };
const wr = d => { try { localStorage.setItem(LS, JSON.stringify(d)) } catch { } };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const REPLIES = ['Bonjour, merci pour votre message. Oui, c\'est toujours disponible.', 'Avec plaisir. Vous pouvez venir le voir sur rendez-vous : quel jour vous arrange ?', 'Je peux vous envoyer d\'autres photos si vous voulez.', 'Le prix est légèrement négociable si vous venez voir le véhicule.'];

// ----- informations sur l'objet de la discussion
export async function subject(type, id) {
  if (type === 'vehicle') { const v = DEMOV.find(x => x.id === id); if (v) return { type, id, title: `${v.title} ${v.year ?? ''}`.trim(), link: `#/v/${id}`, sellerId: 'seller-' + id, sellerName: v.seller || 'Vendeur' };
    if (sb) { const { data } = await sb.from('vehicles').select('id,title,year,seller_id,seller_name').eq('id', id).maybeSingle(); if (data) return { type, id, title: `${data.title} ${data.year ?? ''}`.trim(), link: `#/v/${id}`, sellerId: data.seller_id, sellerName: data.seller_name || 'Vendeur' } } }
  if (type === 'shop') { const s = DEMOS.find(x => x.id === id); if (s) return { type, id, title: s.name, link: `#/e/${id}`, sellerId: 'seller-' + id, sellerName: s.name };
    if (sb) { const { data } = await sb.from('shops').select('id,name,owner_id').eq('id', id).maybeSingle(); if (data) return { type, id, title: data.name, link: `#/e/${id}`, sellerId: data.owner_id, sellerName: data.name } } }
  if (type === 'product' && sb) { const { data } = await sb.from('products').select('id,title,seller_id,seller_name').eq('id', id).maybeSingle(); if (data) return { type, id, title: data.title, link: `#/p/${id}`, sellerId: data.seller_id, sellerName: data.seller_name || 'Vendeur' } }
  if (type === 'product') return { type, id, title: 'Pièce ou accessoire', link: `#/p/${id}`, sellerId: 'seller-' + id, sellerName: 'Vendeur' };
  return null;
}
// ----- liste, lecture, envoi
export async function listConvs() {
  const me = chatUser(); if (!me) return [];
  if (demoMode()) return rd().c.map(c => { const l = c.m[c.m.length - 1]; return { id: c.id, other: c.other.name, title: c.title, last: l?.body || '', at: l?.at || c.at, unread: c.unread || 0 } }).sort((a, b) => b.at - a.at);
  const { data } = await sb.from('conversations').select('*').or(`buyer_id.eq.${me.id},seller_id.eq.${me.id}`).order('last_message_at', { ascending: false });
  return (data || []).map(c => { const buyer = c.buyer_id === me.id; return { id: c.id, other: buyer ? c.seller_name : c.buyer_name, title: c.subject_title, last: c.last_body || '', at: new Date(c.last_message_at).getTime(), unread: buyer ? c.buyer_unread : c.seller_unread } });
}
export async function getConv(id) {
  const me = chatUser(); if (!me) return null;
  if (demoMode()) { const c = rd().c.find(x => x.id === id); return c ? { id, other: c.other.name, title: c.title, link: c.link, demo: true, msgs: c.m.map(m => ({ id: m.id, mine: m.me, body: m.body, at: m.at })) } : null }
  const { data: c } = await sb.from('conversations').select('*').eq('id', id).maybeSingle(); if (!c) return null;
  const { data: m } = await sb.from('messages').select('*').eq('conversation_id', id).order('created_at', { ascending: true }).limit(500);
  const buyer = c.buyer_id === me.id, link = c.subject_type === 'vehicle' ? `#/v/${c.subject_id}` : c.subject_type === 'shop' ? `#/e/${c.subject_id}` : c.subject_type === 'product' ? `#/p/${c.subject_id}` : '#/';
  return { id, other: buyer ? c.seller_name : c.buyer_name, title: c.subject_title, link, msgs: (m || []).map(x => ({ id: x.id, mine: x.sender_id === me.id, body: x.body, at: new Date(x.created_at).getTime() })) };
}
export async function startConv(type, id) {
  const me = chatUser(), s = await subject(type, id); if (!me || !s) return null;
  if (demoMode()) { const d = rd(); let c = d.c.find(x => x.sid === `${type}:${id}`); if (!c) { c = { id: uid(), sid: `${type}:${id}`, title: s.title, link: s.link, other: { name: s.sellerName }, m: [], at: Date.now(), unread: 0 }; d.c.push(c); wr(d) } return c.id }
  if (s.sellerId === me.id) return { error: 'Vous ne pouvez pas vous écrire à vous-même.' };
  const { data: ex } = await sb.from('conversations').select('id').eq('buyer_id', me.id).eq('seller_id', s.sellerId).eq('subject_type', type).eq('subject_id', id).maybeSingle(); if (ex) return ex.id;
  const { data, error } = await sb.from('conversations').insert({ buyer_id: me.id, seller_id: s.sellerId, buyer_name: me.name, seller_name: s.sellerName, subject_type: type, subject_id: id, subject_title: s.title }).select('id').single();
  return error ? { error: error.message } : data.id;
}
export async function send(id, body) {
  body = String(body || '').trim().slice(0, 2000); if (!body) return null; const me = chatUser();
  if (demoMode()) { const d = rd(), c = d.c.find(x => x.id === id); if (!c) return null; const m = { id: uid(), me: true, body, at: Date.now() }; c.m.push(m); c.at = m.at; wr(d);
    setTimeout(() => { const d2 = rd(), c2 = d2.c.find(x => x.id === id); if (!c2) return; c2.m.push({ id: uid(), me: false, body: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: Date.now() }); c2.unread = (c2.unread || 0) + 1; wr(d2); dispatchEvent(new CustomEvent('chat', { detail: { id } })) }, 1600);
    return { id: m.id, mine: true, body, at: m.at } }
  const { data, error } = await sb.from('messages').insert({ conversation_id: id, sender_id: me.id, body }).select('*').single();
  return error ? { error: error.message } : { id: data.id, mine: true, body, at: new Date(data.created_at).getTime() };
}
export async function markRead(id) {
  if (demoMode()) { const d = rd(), c = d.c.find(x => x.id === id); if (c && c.unread) { c.unread = 0; wr(d) } return }
  try { await sb.rpc('mark_conversation_read', { conv: id }) } catch { }
}
export async function unreadCount() {
  const me = chatUser(); if (!me) return 0;
  if (demoMode()) return rd().c.reduce((n, c) => n + (c.unread || 0), 0);
  try { const { data } = await sb.from('conversations').select('buyer_id,buyer_unread,seller_unread').or(`buyer_id.eq.${me.id},seller_id.eq.${me.id}`); return (data || []).reduce((n, c) => n + (c.buyer_id === me.id ? c.buyer_unread : c.seller_unread), 0) } catch { return 0 }
}
// ----- nouveaux messages en direct
export function watch(id, cb) {
  if (demoMode()) { const h = ev => { if (ev.detail?.id === id) cb() }; addEventListener('chat', h); return () => removeEventListener('chat', h) }
  const ch = sb.channel('conv-' + id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, cb).subscribe();
  const t = setInterval(cb, 15000); return () => { clearInterval(t); try { sb.removeChannel(ch) } catch { } };
}
