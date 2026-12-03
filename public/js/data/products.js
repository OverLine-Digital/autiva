// Pièces, accessoires et services (Supabase, avec repli sur la démonstration)
import { DEMO } from '../config.js';
import { tmo } from '../core/utils.js';
import { sb } from '../core/state.js';
import { DEMOP } from './catalog.js';
import { pub } from './vehicles.js';

const normP = r => ({ id: r.id, title: r.title, cat: r.category, price: r.price_xaf, note: r.price_note, cond: r.condition, brand: r.brand, compat: r.compat, seller: r.seller_name, city: r.city, desc: r.description, imgs: (r.images || []).map(pub) });
export async function fetchProducts(o = {}) {
  if (sb) try {
    let q = sb.from('products').select('*').eq('status', 'publie');
    if (o.cat) q = q.eq('category', o.cat);
    if (o.q) { const t = o.q.replace(/[%,()*]/g, ' ').trim(); q = q.or(`title.ilike.%${t}%,brand.ilike.%${t}%,seller_name.ilike.%${t}%`) }
    const { data, error } = await tmo(q.order('created_at', { ascending: false }).limit(o.limit || 60));
    if (!error && (data.length || !DEMO)) return data.map(normP);
  } catch (x) { console.warn('Base indisponible, mode démonstration :', x.message) }
  return DEMOP.filter(p => (!o.cat || p.cat === o.cat) && (!o.q || (p.title + ' ' + p.seller + ' ' + p.brand).toLowerCase().includes(o.q.toLowerCase())));
}
export async function getProduct(id) {
  const d = DEMOP.find(p => p.id === id); if (d) return d;
  if (!sb) return null;
  const { data } = await sb.from('products').select('*').eq('id', id).maybeSingle();
  return data ? normP(data) : null;
}
