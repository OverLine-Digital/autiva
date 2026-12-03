// Localisation de la personne : détectée par son adresse IP (sur le site en ligne), sinon choisie à la main.
// Règle : les LOCATIONS et les SERVICES affichés sont ceux de son pays (ville modifiable dans ce pays). Les ventes sont mondiales.
import { $, e } from './utils.js';
import { COUNTRIES, country, countryName, cityOf, flag } from '../data/places.js';

const LOC_KEY = 'loc';
export const LOC = { country: 'CG', city: 'Brazzaville', source: 'default' };   // source : 'ip' (pays verrouillé), 'manual', 'default'
export const getLoc = () => LOC;
const saved = () => { try { return JSON.parse(localStorage.getItem(LOC_KEY) || 'null') } catch { return null } };
const store = () => { try { localStorage.setItem(LOC_KEY, JSON.stringify({ country: LOC.country, city: LOC.city })) } catch { } };
export const showLoc = () => { const n = $('#locn'); if (n) n.textContent = LOC.city || countryName(LOC.country) };
export function setLoc(p) { Object.assign(LOC, p); if (LOC.source !== 'ip') LOC.source = 'manual'; store(); showLoc(); dispatchEvent(new Event('hashchange')) }
export async function initLoc() {
  const s = saved(); if (s?.country) { LOC.country = s.country; LOC.city = s.city || country(s.country).cities[0] || ''; LOC.source = 'manual' }
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch('/api/geo', { cache: 'no-store', signal: ctl.signal }); clearTimeout(t);
    const g = r.ok && (r.headers.get('content-type') || '').includes('json') ? await r.json() : null;
    if (g?.country && COUNTRIES.some(c => c.c === g.country)) {
      const same = s?.country === g.country;   // une ville choisie à la main reste valable dans le même pays
      LOC.country = g.country; LOC.city = same ? s.city : cityOf(g.country, g.city || country(g.country).cities[0]); LOC.source = 'ip';
    }
  } catch { }
  showLoc(); return LOC;
}
// ----- fenêtre « Votre localisation »
export function openLoc() {
  let o = $('#locs'); if (o) o.remove();
  o = document.createElement('div'); o.id = 'locs'; o.className = 'sheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Votre localisation');
  const lock = LOC.source === 'ip', cs = country(LOC.country).cities;
  o.innerHTML = `<div class="sc"><div class="sh1"><b>Votre localisation</b><button type="button" id="locx">Fermer</button></div>
<p class="mt">${lock ? `Détectée automatiquement : <b>${flag(LOC.country)} ${e(countryName(LOC.country))}</b>. Les voitures à louer et les services affichés sont ceux de votre pays. Vous pouvez changer de ville dans ce pays.` : 'Choisissez votre pays et votre ville : les voitures à louer et les services affichés seront ceux de votre pays. Sur le site en ligne, la détection est automatique (adresse IP).'}</p>
<label>Pays</label><select id="loc-c" ${lock ? 'disabled' : ''}>${COUNTRIES.map(c => `<option value="${c.c}" ${c.c === LOC.country ? 'selected' : ''}>${flag(c.c)} ${e(c.n)}</option>`).join('')}</select>
<label>Ville</label><select id="loc-v">${cs.map(v => `<option ${v === LOC.city ? 'selected' : ''}>${e(v)}</option>`).join('')}${cs.includes(LOC.city) ? '' : `<option selected>${e(LOC.city)}</option>`}</select>
<div class="fl" style="margin-top:14px"><button class="btn p" id="locok" type="button">Valider</button></div></div>`;
  document.body.append(o);
  const fill = () => { const c = $('#loc-c').value; $('#loc-v').innerHTML = country(c).cities.map(v => `<option>${e(v)}</option>`).join('') };
  $('#loc-c').onchange = fill; $('#locx').onclick = () => o.remove(); o.onclick = ev => { if (ev.target === o) o.remove() };
  $('#locok').onclick = () => { const c = $('#loc-c').value, v = $('#loc-v').value; o.remove(); setLoc({ country: lock ? LOC.country : c, city: v }) };
}
export function bindLoc() { $('#locb')?.addEventListener('click', openLoc); showLoc() }
