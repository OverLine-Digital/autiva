// Calculs de distance et de temps d'arrivée (sans dépendance)
export const haversine = (a, b) => {
  const R = 6371, rad = d => d * Math.PI / 180, dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
// Minutes restantes : vitesse mesurée si elle est crédible, sinon 25 km/h (circulation en ville)
export const etaMinutes = (km, speedKmh) => Math.max(1, Math.round(km / (speedKmh > 5 ? speedKmh : 25) * 60));
export const fmtKm = km => km < 1 ? Math.round(km * 1000) + ' m' : km.toFixed(1).replace('.', ',') + ' km';
export const ago = iso => { const s = Math.max(0, Math.round((Date.now() - new Date(iso)) / 1000)); return s < 60 ? 'à l\'instant' : s < 3600 ? `il y a ${Math.round(s / 60)} min` : 'il y a plus d\'une heure' };
export const here = () => new Promise((res, rej) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude }), rej, { enableHighAccuracy: true, timeout: 15000 }) : rej(new Error('Position indisponible')));
