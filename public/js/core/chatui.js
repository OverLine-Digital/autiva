// Messagerie : envoi, réponses rapides, nouveaux messages en direct, pastille de messages non lus
import { $, $$, e, toast } from './utils.js';
import { chatUser, getConv, send, markRead, watch, unreadCount } from '../data/chat.js';

const agoChat = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'à l\'instant' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) };
let stop = null;
export async function updateUnread() {
  const b = $('#msgb'), n = $('#msgn'); if (!b) return; const me = chatUser(); b.hidden = !me; if (!me) return;
  const c = await unreadCount(); n.hidden = !c; n.textContent = c > 9 ? '9+' : c;
}
export function bindChat() {
  if (stop) { stop(); stop = null }
  const th = $('.thread'); if (!th) return updateUnread();
  const id = th.dataset.cid, box = $('#msgs'), ta = $('#ct');
  const bottom = () => { box.scrollTop = box.scrollHeight; scrollTo(0, document.body.scrollHeight) };
  const draw = m => `<div class="bub ${m.mine ? 'me' : ''}"><span>${e(m.body).replace(/\n/g, '<br>')}</span><i>${agoChat(m.at)}</i></div>`;
  const refresh = async () => { const c = await getConv(id); if (!c) return; box.innerHTML = c.msgs.map(draw).join(''); await markRead(id); updateUnread(); bottom() };
  try { const d = sessionStorage.getItem('draft_' + id); if (d) { ta.value = d; sessionStorage.removeItem('draft_' + id) } } catch { }
  $$('[data-q]').forEach(b => b.onclick = () => { ta.value = ta.value ? ta.value + ' ' + b.dataset.q : b.dataset.q; ta.focus() });
  $('#cfm').onsubmit = async ev => { ev.preventDefault(); const body = ta.value.trim(); if (!body) return; ta.value = ''; const r = await send(id, body); if (r?.error) { toast(r.error); ta.value = body; return } await refresh() };
  ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey && innerWidth > 800) { ev.preventDefault(); $('#cfm').requestSubmit() } });
  stop = watch(id, refresh); markRead(id).then(updateUnread); bottom();
}
