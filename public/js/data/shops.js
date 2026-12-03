// Boutiques des vendeurs et leurs notes (Supabase, avec repli sur la démonstration)
import { DEMO } from '../config.js';
import { tmo } from '../core/utils.js';
import { sb } from '../core/state.js';
import { SHOPS } from './catalog.js';

export async function fetchShops() {
  if (sb) try {
    const { data, error } = await tmo(sb.from('shops').select('id,name,city,description,sponsored,verified,owner_id').order('sponsored', { ascending: false }).limit(12));
    if (!error && (data.length || !DEMO)) {
      const ids = data.map(s => s.owner_id), rt = {};
      if (ids.length) (await sb.from('seller_ratings').select('*').in('seller_id', ids)).data?.forEach(x => rt[x.seller_id] = x);
      return data.map(s => ({ name: s.name, cat: s.description || s.city, sponsored: s.sponsored, verified: s.verified, rating: rt[s.owner_id] ? { avg: Number(rt[s.owner_id].avg), n: rt[s.owner_id].n } : null }));
    }
  } catch (x) { console.warn('Base indisponible, mode démonstration :', x.message) }
  return SHOPS.map(s => ({ name: s.name, cat: s.cat, sponsored: true, verified: true, rating: { avg: s.rating, n: s.count } }));
}
