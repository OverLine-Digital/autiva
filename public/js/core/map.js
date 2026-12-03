// Carte en direct : Leaflet + OpenStreetMap, chargés à la demande. Retourne null si indisponible.
export async function loadLeaflet() {
  if (window.L) return window.L;
  try {
    await new Promise((res, rej) => {
      const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.append(c);
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.onload = res; s.onerror = rej; document.head.append(s); setTimeout(rej, 8000);
    });
    return window.L;
  } catch (x) { return null }
}
export async function liveMap(el, dest) {
  const L = await loadLeaflet(); if (!L) return null;
  const map = L.map(el, { zoomControl: true }).setView(dest ? [dest.lat, dest.lng] : [-4.2634, 15.2429], 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  const car = L.circleMarker([0, 0], { radius: 11, color: '#111', weight: 3, fillColor: '#e9b949', fillOpacity: 1 });
  const goal = dest ? L.circleMarker([dest.lat, dest.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }).addTo(map) : null;
  return { move(p) { car.setLatLng([p.lat, p.lng]).addTo(map); map.fitBounds(goal ? L.latLngBounds([[p.lat, p.lng], [dest.lat, dest.lng]]).pad(.3) : L.latLngBounds([[p.lat, p.lng]]).pad(2), { maxZoom: 16 }) }, remove() { map.remove() } };
}
