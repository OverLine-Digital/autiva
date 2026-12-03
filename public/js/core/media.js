// Formulaires : envoi d'une vidéo (reel) et d'une entreprise de services
import { $, $$, toast } from './utils.js';
import { setFollow } from '../data/reels.js';
import { sb, user, prof } from './state.js';
import { country } from '../data/places.js';

const ext = f => f.name.split('.').pop().toLowerCase();
export function bindMedia() {
  $$('[data-pf]').forEach(b => b.onclick = async () => { const sid = b.dataset.pf, on = !b.classList.contains('on'); if (!sid.startsWith('cs-') && !user) { toast('Connectez-vous pour suivre'); location.hash = '#/connexion'; return } const err = await setFollow(sid, on); if (err) return toast(err.message); b.classList.toggle('on', on); b.textContent = on ? 'Suivi' : 'Suivre' });
  const rf = $('#rf');
  if (rf) { const L = JSON.parse(rf.dataset.items), fill = () => { const l = L[rf.section.value] || []; rf.target.innerHTML = l.map(x => `<option value="${x[0]}">${x[1].replace(/</g, '&lt;')}</option>`).join(''); $('#rt0').innerHTML = l.length ? '' : 'Aucun élément disponible pour cette rubrique. <a href="#/vendre" style="color:var(--blue)">Publier d\'abord une annonce</a>' }; rf.section.onchange = fill; fill() }
  if (rf) { $$('#rkind [data-k]').forEach(b => b.onclick = () => { rf.kind.value = b.dataset.k; $$('#rkind [data-k]').forEach(x => x.classList.toggle('on', x === b)); $('#rvid').hidden = b.dataset.k !== 'video'; $('#rpho').hidden = b.dataset.k !== 'photos' });
    rf.photos.onchange = () => { $('#rpv').innerHTML = [...rf.photos.files].slice(0, 10).map(f => `<img alt="" src="${URL.createObjectURL(f)}">`).join('') } }
  if (rf) rf.onsubmit = async ev => {
    ev.preventDefault(); const m = $('#rm'), photos = rf.kind.value === 'photos', fl = photos ? [...rf.photos.files].slice(0, 10) : [rf.video.files[0]].filter(Boolean);
    if (!fl.length) return m.textContent = photos ? 'Choisissez 1 à 10 photos.' : 'Choisissez une vidéo.';
    if (!rf.target.value) return m.textContent = 'Choisissez un élément à présenter.'; if (fl.some(f => f.size > 50 * 1048576)) return m.textContent = 'Fichier trop lourd (50 Mo maximum).';
    m.textContent = 'Envoi en cours, patientez…'; const paths = []; let i = 0;
    for (const f of fl) { const path = `${user.id}/reels/${Date.now()}-${i++}.${ext(f)}`, up = await sb.storage.from('vehicle-media').upload(path, f); if (up.error) return m.textContent = 'Erreur : ' + up.error.message; paths.push(path) }
    const sec = rf.section.value, ref = sec === 'accessoires' ? { product_id: rf.target.value } : sec === 'service' ? { shop_id: rf.target.value } : { vehicle_id: rf.target.value };
    let r = await sb.from('reels').insert({ ...ref, section: sec, seller_id: user.id, author_name: prof?.full_name, video_path: paths[0], caption: rf.caption.value || null, ...(photos ? { kind: 'photos', photos: paths } : {}) });
    if (r.error && photos && /kind|photos|column/i.test(r.error.message || '')) return m.textContent = 'Les publications photo demandent une mise à jour de la base de données (voir supabase/migration-localisation-messagerie.sql).';
    m.textContent = r.error ? 'Erreur : ' + r.error.message : (photos ? 'Photos envoyées. Elles seront visibles après validation.' : 'Vidéo envoyée. Elle sera visible après validation.'); if (!r.error) { rf.reset(); $('#rpv').innerHTML = ''; toast('Publication envoyée') }
  };
  const cf = $('#cf');
  if (cf?.ctry) { cf.ctry.onchange = () => { const cs = country(cf.ctry.value).cities; $('#ccities').innerHTML = cs.map(x => `<option>${x}</option>`).join(''); cf.city.value = cs[0] || ''; $('#areas').innerHTML = cs.map(x => `<label class="ckb"><input type="checkbox" name="area" value="${x}">${x}</label>`).join('') }
    cf.img.onchange = () => { $('#cpv').innerHTML = [...cf.img.files].slice(0, 10).map(f => `<img alt="" src="${URL.createObjectURL(f)}">`).join('') } }
  if (cf?.ctry) cf.onsubmit = async ev => {
    ev.preventDefault(); const m = $('#cm2'), f = new FormData(cf), tags = f.getAll('tags'), err = [];
    if (String(f.get('name')).trim().length < 2) err.push('le nom'); if (!tags.length) err.push('au moins un service'); if (String(f.get('phone')).replace(/\D/g, '').length < 8) err.push('un téléphone valide'); if (!String(f.get('city')).trim()) err.push('la ville');
    if (err.length) return m.textContent = 'Il manque : ' + err.join(', ') + '.';
    m.textContent = 'Envoi…'; const city = String(f.get('city')).trim(), areas = [...new Set([city, ...f.getAll('area'), ...String(f.get('areas2') || '').split(',').map(x => x.trim()).filter(Boolean)])];
    const info = { hours: f.get('hours') || '', price: f.get('price') || '', warranty: f.get('warranty') || '', years: +f.get('years') || null, langs: String(f.get('langs') || '').split(',').map(x => x.trim()).filter(Boolean), home: !!f.get('home'), emergency: !!f.get('emergency'), quote: !!f.get('quote'), payments: f.getAll('pay') };
    const base = { owner_id: user.id, kind: 'service', name: String(f.get('name')).trim(), city, phone: String(f.get('phone')).trim(), address: f.get('address') || null, description: f.get('desc') || null, services: tags };
    let r = await sb.from('shops').insert({ ...base, country: f.get('ctry'), service_cities: areas, info }).select('id').single();
    if (r.error && /column|schema cache|PGRST204/i.test((r.error.message || '') + (r.error.code || ''))) r = await sb.from('shops').insert({ ...base, description: [base.description, `Pays : ${f.get('ctry')}`, `Villes desservies : ${areas.join(', ')}`, info.hours && `Horaires : ${info.hours}`, info.price && `Tarifs : ${info.price}`, info.home && 'Se déplace à domicile', info.emergency && 'Urgences 24h/24'].filter(Boolean).join('\n') }).select('id').single();
    if (r.error) return m.textContent = 'Erreur : ' + r.error.message; const s = r.data;
    const paths = []; let i = 0;
    for (const file of cf.img.files) { const p = `${user.id}/s-${s.id}/${Date.now()}-${i++}.${ext(file)}`; if (!(await sb.storage.from('vehicle-media').upload(p, file)).error) paths.push(p) }
    if (paths.length) await sb.from('shops').update({ photos: paths }).eq('id', s.id);
    m.textContent = 'Entreprise envoyée. Elle sera visible après validation.'; cf.reset(); $('#cpv').innerHTML = ''; toast('Entreprise envoyée');
  };
}
