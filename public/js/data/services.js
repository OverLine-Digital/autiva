// Entreprises de services (Supabase, avec repli sur la démonstration)
import { DEMO } from '../config.js';
import { tmo } from '../core/utils.js';
import { sb } from '../core/state.js';
import { DEMOS } from './catalog.js';
import { pub } from './vehicles.js';
import { getLoc } from '../core/loc.js';
import { normTxt } from './places.js';

const normS = (r, rt = {}) => ({ id: r.id, name: r.name, city: r.city, country: r.country || 'CG', areas: r.service_cities?.length ? r.service_cities : [r.city], info: r.info || {}, desc: r.description, tags: r.services || [], phone: r.phone, address: r.address, photos: (r.photos || []).map(pub), verified: r.verified, sponsored: r.sponsored, rating: rt[r.owner_id] ? { avg: Number(rt[r.owner_id].avg), n: rt[r.owner_id].n } : null });
async function ratings(rows) {
  const ids = rows.map(r => r.owner_id), rt = {};
  if (ids.length) (await sb.from('seller_ratings').select('*').in('seller_id', ids)).data?.forEach(x => rt[x.seller_id] = x);
  return rt;
}
export async function fetchServices(o = {}) {
  // Règle : on ne voit que les services de son pays (ville facultative) ; la zone desservie compte aussi.
  const ctry = o.country || getLoc().country, cty = o.city || '';
  const finish = r => r.filter(x => (x.country || 'CG') === ctry && (!cty || normTxt(x.city) === normTxt(cty) || (x.areas || []).some(a => normTxt(a) === normTxt(cty))));
  if (sb) try {
    let q = sb.from('shops').select('*').eq('kind', 'service');
    if (o.tag) q = q.contains('services', [o.tag]);
    if (o.q) { const t = o.q.replace(/[%,()*]/g, ' ').trim(); q = q.or(`name.ilike.%${t}%,description.ilike.%${t}%`) }
    const { data, error } = await tmo(q.order('sponsored', { ascending: false }).order('created_at', { ascending: false }).limit(o.limit || 40));
    if (!error && (data.length || !DEMO)) { const rt = await ratings(data); return finish(data.map(r => normS(r, rt))) }
  } catch (x) { console.warn('Base indisponible, mode démonstration :', x.message) }
  return finish(DEMOS.filter(s => (!o.tag || s.tags.includes(o.tag)) && (!o.q || (s.name + ' ' + s.desc).toLowerCase().includes(o.q.toLowerCase()))));
}
export async function getService(id) {
  const d = DEMOS.find(s => s.id === id); if (d) return d;
  if (!sb) return null;
  const { data } = await sb.from('shops').select('*').eq('id', id).maybeSingle();
  return data ? normS(data, await ratings([data])) : null;
}
