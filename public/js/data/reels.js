// Reels : lecture, filtres, créateurs et abonnés, likes et commentaires
import { sb, user, prof } from '../core/state.js';
import { tmo } from '../core/utils.js';
import { DEMOV, DEMOP, DEMOS, BRANDS, pcat, CATIMG } from './catalog.js';
import { fmt } from '../core/utils.js';
import { norm, pub } from './vehicles.js';
import { DEMO } from '../config.js';

export const brandOf = t => BRANDS.find(b => t.toLowerCase().includes(b.toLowerCase())) || '';
const sg = n => 'cs-' + String(n || 'autiva').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
const SEED = [['Awa', 'Magnifique, elle est toujours disponible ?'], ['Junior', 'Très belle finition.'], ['Mireille', 'Quel est le dernier prix ?']];
const LIKES = [12400, 8300, 5100, 3900, 2700, 2100, 1800, 1500, 900, 700, 640, 500, 420, 300, 210, 150, 90, 60, 40];
const local = { liked: new Set(), comments: {}, follows: new Set() };
const itemV = (v, sec) => ({ title: `${v.title} ${v.year ?? ''}`, price: sec === 'louer' && v.rent ? fmt(v.rent) + ' / jour' : v.sale ? fmt(v.sale) : v.rent ? fmt(v.rent) + ' / jour' : '', link: '#/v/' + v.id, sub: v.cat, v, img: v.img || (['voiture', 'electrique'].includes(v.cat) ? '' : CATIMG[v.cat] || ''), cut: !v.img && !['voiture', 'electrique'].includes(v.cat) && !!CATIMG[v.cat] });
const itemP = p => ({ title: p.title, price: p.price != null ? (p.note ? p.note + ' ' : '') + fmt(p.price) : 'Sur devis', link: '#/p/' + p.id, sub: pcat(p.cat)[1], icon: pcat(p.cat)[2], img: p.imgs?.[0] });
const itemS = s => ({ title: s.name, price: '', link: '#/e/' + s.id, sub: (s.tags || []).join(' · '), icon: 'tools', img: s.photos?.[0] });
const demoReels = () => {
  // Démonstration : seulement les annonces qui ont une vraie image (pas de dessins)
  const rv = DEMOV.map((v, i) => { const sec = v.rent && i % 2 === 0 ? 'louer' : 'acheter'; return { id: 'rd' + v.id, section: sec, sid: sg(v.seller), author: v.seller || 'Autiva', item: itemV(v, sec), likes: LIKES[i] ?? 30 } }).filter(r => r.item.img);
  const ph = v => { const cols = (v.specs?.colors || []).flatMap(c => c.photos || []), base = cols.length ? cols : v.imgs?.length ? v.imgs : v.img ? [v.img] : CATIMG[v.cat] ? [CATIMG[v.cat]] : []; return [...new Set([...base, ...(v.int?.length ? [v.int[0]] : [])])] };
  return rv.map(r => { const v = DEMOV.find(x => 'rd' + x.id === r.id); return { ...r, demo: true, caption: '', ncom: 3, liked: local.liked.has(r.id), kind: 'photos', photos: v ? ph(v) : [] } });
};
const NIL = '00000000-0000-0000-0000-000000000000';
const SEC_OLD = 'id,caption,video_path,section,seller_id,author_name,vehicles(*,categories(slug,name),brands(name),vehicle_media(path,kind,position)),products(*),shops(*),reel_likes(count),reel_comments(count)';
const SEC = SEC_OLD.replace('id,caption,video_path,', 'id,caption,video_path,kind,photos,');
const fromRow = (r, mine) => {
  const item = r.section === 'accessoires' ? itemP({ id: r.products.id, title: r.products.title, cat: r.products.category, price: r.products.price_xaf, note: r.products.price_note, imgs: (r.products.images || []).map(pub) })
    : r.section === 'service' ? itemS({ id: r.shops.id, name: r.shops.name, tags: r.shops.services, photos: (r.shops.photos || []).map(pub) })
    : itemV(norm(r.vehicles), r.section);
  return { id: r.id, section: r.section, sid: r.seller_id, author: r.author_name || r.vehicles?.seller_name || r.shops?.name || 'Vendeur', item, caption: r.caption, kind: r.kind === 'photos' ? 'photos' : 'video', photos: (r.photos || []).map(pub), video: r.kind !== 'photos' && r.video_path ? pub(r.video_path) : '', likes: r.reel_likes?.[0]?.count ?? 0, ncom: r.reel_comments?.[0]?.count ?? 0, liked: mine.has(r.id) };
};
export async function fetchReels(o = {}) {
  if (sb) try {
    let q = sb.from('reels').select(SEC).eq('published', true);
    if (o.section) q = q.eq('section', o.section);
    if (o.creator) q = q.eq('seller_id', o.creator);
    if (o.following) q = q.in('seller_id', o.following.length ? o.following : [NIL]);
    let { data, error } = await tmo(q.order('created_at', { ascending: false }).limit(o.limit || 40));
    if (error && /kind|photos|column/i.test(error.message || '')) { let q2 = sb.from('reels').select(SEC_OLD).eq('published', true); if (o.section) q2 = q2.eq('section', o.section); if (o.creator) q2 = q2.eq('seller_id', o.creator); if (o.following) q2 = q2.in('seller_id', o.following.length ? o.following : [NIL]); ({ data, error } = await tmo(q2.order('created_at', { ascending: false }).limit(o.limit || 40))) }
    if (!error && (data.length || !DEMO)) {
      const mine = new Set();
      if (user) (await sb.from('reel_likes').select('reel_id').eq('user_id', user.id)).data?.forEach(x => mine.add(x.reel_id));
      return data.filter(r => r.vehicles || r.products || r.shops).map(r => fromRow(r, mine));
    }
  } catch (x) { console.warn('Base indisponible, mode démonstration :', x.message) }
  return demoReels().filter(r => (!o.section || r.section === o.section) && (!o.creator || r.sid === o.creator) && (!o.following || o.following.includes(r.sid))).slice(0, o.limit || 99);
}
export async function myReels() {
  if (!sb || !user) return [];
  const { data } = await sb.from('reels').select('id,caption,video_path,published,section,vehicles(title),products(title),shops(name)').eq('seller_id', user.id).order('created_at', { ascending: false });
  return (data || []).map(r => ({ id: r.id, sid: user.id, caption: r.caption, published: r.published, video: pub(r.video_path), title: r.vehicles?.title || r.products?.title || r.shops?.name, section: r.section }));
}
export async function getFollowing() {
  if (sb && user) { try { return ((await tmo(sb.from('follows').select('seller_id').eq('follower_id', user.id))).data || []).map(x => x.seller_id).concat([...local.follows]) } catch (x) { console.warn(x.message) } }
  return [...local.follows];
}
export async function setFollow(sid, on) {
  if (sid.startsWith('cs-')) { on ? local.follows.add(sid) : local.follows.delete(sid); return null }
  return (on ? await sb.from('follows').insert({ follower_id: user.id, seller_id: sid }) : await sb.from('follows').delete().eq('follower_id', user.id).eq('seller_id', sid)).error;
}
export async function creatorInfo(sid) {
  if (sid.startsWith('cs-')) {
    const rs = demoReels().filter(r => r.sid === sid);
    return { id: sid, name: rs[0]?.author || 'Vendeur', reels: rs.length, likes: rs.reduce((a, r) => a + r.likes, 0), followers: 120 + rs.length * 37 + (local.follows.has(sid) ? 1 : 0), demo: true };
  }
  const [{ count: reels }, { count: followers }, rl, a, b] = await Promise.all([
    sb.from('reels').select('*', { count: 'exact', head: true }).eq('seller_id', sid).eq('published', true),
    sb.from('follows').select('*', { count: 'exact', head: true }).eq('seller_id', sid),
    sb.from('reels').select('reel_likes(count)').eq('seller_id', sid).eq('published', true).limit(100),
    sb.from('reels').select('author_name').eq('seller_id', sid).not('author_name', 'is', null).limit(1),
    sb.from('vehicles').select('seller_name').eq('seller_id', sid).not('seller_name', 'is', null).limit(1)]);
  const likes = (rl.data || []).reduce((s, r) => s + (r.reel_likes?.[0]?.count || 0), 0);
  return { id: sid, name: a.data?.[0]?.author_name || b.data?.[0]?.seller_name || (user?.id === sid ? prof?.full_name : '') || 'Vendeur', reels: reels || 0, likes, followers: followers || 0 };
}
export async function setLike(id, on) {
  if (id.startsWith('rd')) { on ? local.liked.add(id) : local.liked.delete(id); return null }
  const r = on ? await sb.from('reel_likes').insert({ reel_id: id, user_id: user.id }) : await sb.from('reel_likes').delete().eq('reel_id', id).eq('user_id', user.id);
  return r.error;
}
export async function loadComments(id) {
  if (id.startsWith('rd')) return [...SEED, ...(local.comments[id] || [])].map(c => ({ author: c[0], body: c[1] }));
  const { data } = await sb.from('reel_comments').select('author_name,body').eq('reel_id', id).order('created_at', { ascending: false }).limit(50);
  return (data || []).map(c => ({ author: c.author_name || 'Client', body: c.body }));
}
export async function addComment(id, body) {
  if (id.startsWith('rd')) { (local.comments[id] ||= []).push([prof?.full_name || 'Vous', body]); return null }
  return (await sb.from('reel_comments').insert({ reel_id: id, user_id: user.id, author_name: prof?.full_name, body })).error;
}
