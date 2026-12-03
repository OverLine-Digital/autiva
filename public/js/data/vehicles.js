// Accès aux annonces (Supabase, avec repli sur la démonstration)
import { DEMO } from '../config.js';
import { sb } from '../core/state.js';
import { tmo } from '../core/utils.js';
import { DEMOV, RENT_CATS } from './catalog.js';
import { getLoc } from '../core/loc.js';
import { normTxt } from './places.js';
export const pub = p => sb.storage.from('vehicle-media').getPublicUrl(p).data.publicUrl;
export const norm = r => {
  const m = (r.vehicle_media || []).filter(x => x.kind === 'image').sort((a, b) => a.position - b.position);
  return { id: r.id, title: r.title, year: r.year, km: r.mileage_km, fuel: r.fuel, sale: r.for_sale ? r.sale_price_xaf : null, old: r.for_sale ? r.old_price_xaf : null, specs: r.specs || {}, country: r.country || 'CG', city: r.city, cond: r.condition, doors: r.doors, cc: r.engine_cc, hp: r.power_hp, drive: r.drivetrain, opts: r.options || [], docs: r.documents || [], nego: r.negotiable, deliv: r.delivery_available, phone: r.contact_phone, accfree: r.accident_free, rdep: r.rent_deposit_xaf, rkm: r.rent_km_included, rdrv: r.rent_with_driver, trans: r.transmission, colorName: r.color, desc: r.description, created: r.created_at, model: r.model, brand: r.brands?.name || '', seats: r.seats, range: r.range_km, battery: r.battery_kwh, mask: (r.vehicle_media || []).filter(x => x.kind === 'mask').map(x => pub(x.path))[0] || '', int: (r.vehicle_media || []).filter(x => x.kind === '360').sort((a, b) => a.position - b.position).map(x => pub(x.path)), rent: r.for_rent ? r.rent_price_day_xaf : null, cat: r.categories?.slug, img: m[0] ? pub(m[0].path) : '', imgs: m.map(x => pub(x.path)), verified: r.verified, city: r.city, seller: r.seller_name, raw: r };
};
export async function fetchV(o = {}) {
  // Règle : les locations sont limitées au pays de la personne ; les ventes sont mondiales (filtres facultatifs).
  const loc = getLoc(), ctry = o.mode === 'location' ? loc.country : o.country || '', cty = o.city || '', near = a => (a.country === loc.country ? 0 : 1);
  const finish = r => { if (o.mode !== 'location') r = r.filter(x => x.sale || (x.country || 'CG') === loc.country); r = r.filter(x => (!ctry || (x.country || 'CG') === ctry) && (!cty || normTxt(x.city) === normTxt(cty))); return o.mode === 'location' ? r : r.map((x, i) => [x, i]).sort((a, b) => near(a[0]) - near(b[0]) || a[1] - b[1]).map(x => x[0]) };
  if (sb) try {
    let q = sb.from('vehicles').select('*,categories!inner(slug,name),brands(name),vehicle_media(path,kind,position)').eq('status', 'publie');
    if (o.cat) q = q.eq('categories.slug', o.cat); else if (o.mode === 'location') q = q.in('categories.slug', RENT_CATS);
    if (o.fuel) q = q.eq('fuel', o.fuel); if (o.sid) q = q.eq('seller_id', o.sid);
    if (o.mode === 'vente') q = q.eq('for_sale', true); if (o.mode === 'location') q = q.eq('for_rent', true);
    if (o.q) { const t = o.q.replace(/[%,()*]/g, ' ').trim(); q = q.or(`title.ilike.%${t}%,seller_name.ilike.%${t}%`); }
    let { data, error } = await tmo((ctry ? q.eq('country', ctry) : q).order('verified', { ascending: false }).order('created_at', { ascending: false }).limit(o.limit || 60));
    if (error && ctry && /country|column/i.test(error.message || '')) ({ data, error } = await tmo(q.order('verified', { ascending: false }).order('created_at', { ascending: false }).limit(o.limit || 60)));
    if (!error && (data.length || !DEMO)) {
      const ids = [...new Set(data.map(r => r.seller_id))], rt = {};
      if (ids.length) (await sb.from('seller_ratings').select('*').in('seller_id', ids)).data?.forEach(x => rt[x.seller_id] = x);
      return finish(data.map(r => { const v = norm(r); if (rt[r.seller_id]) v.rating = { avg: Number(rt[r.seller_id].avg), n: rt[r.seller_id].n }; return v }));
    }
  } catch (x) { console.warn('Base indisponible, mode démonstration :', x.message) }
  return finish(DEMOV.filter(v => (!o.cat || v.cat === o.cat) && (o.mode !== 'location' || RENT_CATS.includes(v.cat)) && (!o.fuel || v.fuel === o.fuel) && (!o.mode || (o.mode === 'vente' ? v.sale : v.rent)) && (!o.sid || 'cs-' + String(v.seller || 'autiva').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') === o.sid) && (!o.q || (v.title + ' ' + v.seller).toLowerCase().includes(o.q.toLowerCase()))));
}
