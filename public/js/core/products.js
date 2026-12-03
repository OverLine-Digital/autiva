// Formulaires : publication de pièces/services et règle « location = voitures »
import { $, toast } from './utils.js';
import { sb, user, prof } from './state.js';
import { CAT_BRANDS } from '../data/catalog.js';

export function bindProducts() {
  const s2 = $('#sf2');
  if (s2 && s2.brand) { const all = [...s2.brand.options].map(o => [o.value, o.textContent]); const fb = () => { const l = CAT_BRANDS[s2.cat.value]; s2.brand.innerHTML = all.filter(o => !o.at(0) || !l || l.includes(o[1])).map(o => `<option value="${o[0]}">${o[1]}</option>`).join('') }; s2.cat.addEventListener('change', fb); fb() }
  if (s2) { const t = () => { const ok = ['voiture', 'electrique'].includes(s2.cat.value); s2.fr.disabled = !ok; s2.pr.disabled = !ok; if (!ok) s2.fr.checked = false }; s2.cat.onchange = t; t() }
  const pf = $('#pf'); if (!pf) return;
  pf.onsubmit = async ev => {
    ev.preventDefault(); const m = $('#pm'), f = new FormData(pf); m.textContent = 'Envoi…';
    const row = { seller_id: user.id, seller_name: prof?.full_name, category: f.get('category'), title: f.get('title'), description: f.get('desc') || null, price_xaf: f.get('price') ? +f.get('price') : null, price_note: f.get('note') || null, condition: f.get('cond') || null, brand: f.get('brand') || null, compat: f.get('compat') || null, city: f.get('city') || 'Brazzaville' };
    if (String(f.get('phone') || '').replace(/\D/g, '').length < 8) return m.textContent = 'Indiquez un téléphone valide.';
    const ext = { stock: f.get('stock') ? +f.get('stock') : null, warranty: f.get('warranty') || null, reference: f.get('ref') || null, delivery_available: !!f.get('deliv'), contact_phone: String(f.get('phone')).trim() };
    let r = await sb.from('products').insert({ ...row, ...ext }).select('id').single();
    if (r.error && /column|schema cache|PGRST204/i.test((r.error.message || '') + (r.error.code || ''))) r = await sb.from('products').insert({ ...row, description: [row.description, 'Contact : ' + ext.contact_phone, ext.reference ? 'Référence : ' + ext.reference : '', ext.warranty ? 'Garantie : ' + ext.warranty : ''].filter(Boolean).join('\n') }).select('id').single();
    if (r.error) return m.textContent = 'Erreur : ' + r.error.message; const p = r.data;
    const paths = []; let i = 0;
    for (const file of pf.img.files) { const path = `${user.id}/p-${p.id}/${Date.now()}-${i++}.${file.name.split('.').pop().toLowerCase()}`; const up = await sb.storage.from('vehicle-media').upload(path, file); if (!up.error) paths.push(path) }
    if (paths.length) await sb.from('products').update({ images: paths }).eq('id', p.id);
    m.textContent = 'Annonce envoyée. Elle sera visible après validation.'; pf.reset(); toast('Annonce envoyée');
  };
}
