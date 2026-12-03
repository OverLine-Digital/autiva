// Livraison : position en direct du livreur (Supabase Realtime, avec relevé de secours)
import { sb, user } from '../core/state.js';

export async function getTrack(id) {
  if (!sb) return null;
  const { data } = await sb.from('delivery_tracks').select('lat,lng,speed_kmh,updated_at').eq('booking_id', id).maybeSingle();
  return data;
}
export function subscribeTrack(id, cb) {
  if (!sb) return () => {};
  const ch = sb.channel('track-' + id).on('postgres_changes', { event: '*', schema: 'public', table: 'delivery_tracks', filter: `booking_id=eq.${id}` }, p => p.new && cb(p.new)).subscribe();
  const t = setInterval(async () => { const r = await getTrack(id); if (r) cb(r) }, 15000);
  return () => { sb.removeChannel(ch); clearInterval(t) };
}
export async function myDeliveries() {
  if (!sb || !user) return [];
  const { data } = await sb.from('bookings').select('id,status,phone,delivery_address,dest_lat,dest_lng,start_date,end_date,vehicles!inner(title,seller_id)').eq('delivery', true).in('status', ['confirmee', 'en_cours']).eq('vehicles.seller_id', user.id).order('start_date');
  return data || [];
}
// Partage de position du livreur : reste actif tant qu'on n'appuie pas sur « Terminer »
export const share = { id: null, watch: null, last: 0, lock: null, onUpdate: null };
export async function startShare(id) {
  if (!navigator.geolocation) throw new Error('Ce téléphone ne permet pas de partager la position.');
  stopShare(false); share.id = id;
  await sb.from('bookings').update({ status: 'en_cours' }).eq('id', id);
  try { share.lock = await navigator.wakeLock?.request('screen') } catch (x) {}
  share.watch = navigator.geolocation.watchPosition(async p => {
    const now = Date.now(); if (now - share.last < 8000) return; share.last = now;
    const row = { booking_id: id, lat: p.coords.latitude, lng: p.coords.longitude, speed_kmh: p.coords.speed != null ? Math.max(0, p.coords.speed * 3.6) : null };
    const { error } = await sb.from('delivery_tracks').upsert(row); share.onUpdate?.(error ? null : row, error);
  }, e => share.onUpdate?.(null, e), { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}
export async function stopShare(done, bookingId) {
  if (share.watch != null) navigator.geolocation.clearWatch(share.watch);
  try { await share.lock?.release() } catch (x) {}
  const id = share.id || bookingId; Object.assign(share, { id: null, watch: null, last: 0, lock: null });
  if (id && sb) { await sb.from('delivery_tracks').delete().eq('booking_id', id); if (done) await sb.from('bookings').update({ status: 'terminee' }).eq('id', id) }
}
