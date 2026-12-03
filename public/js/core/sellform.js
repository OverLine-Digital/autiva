// Formulaire « Publier une annonce » : questions selon le type de véhicule et le mode (vente / location), jauge, aperçus, envoi
import { $, $$, toast, e } from './utils.js';
import { sb, user, prof } from './state.js';
import { CATSPEC, BASEF, OPT_BY_CAT, ALL_OPTS, DOCS, RENT_DOCS, FUEL_POLICY, CATS } from '../data/catalog.js';
import { country, countryName } from '../data/places.js';
import { ico } from '../components/ui.js';

const EXT = ['country', 'condition', 'doors', 'engine_cc', 'power_hp', 'drivetrain', 'options', 'documents', 'negotiable', 'delivery_available', 'contact_phone', 'accident_free', 'rent_deposit_xaf', 'rent_km_included', 'rent_with_driver', 'specs'];
const num = v => v === '' || v == null ? null : +v;
export function bindSellForm() {
  const s2 = $('#sf2'); if (!s2) return;
  const cars = ['voiture', 'electrique'], val = n => String(new FormData(s2).get(n) || '').trim();
  // ----- champs communs et spécifiques selon le type
  const render = () => {
    const c = s2.cat.value, sp = CATSPEC[c] || [];
    $$('[data-f]', s2).forEach(el => { const ok = (BASEF[el.dataset.f] || []).includes(c); el.hidden = !ok });
    $$('[data-cats]', s2).forEach(el => { const ok = el.dataset.cats.split(' ').includes(c); el.hidden = !ok; if (!ok) $$('input[type=checkbox]', el).forEach(x => { x.checked = false }) });
    const csf = $('#csf'); csf.hidden = !sp.length; $('#cst').textContent = 'Informations spécifiques : ' + (CATS.find(x => x[0] === c)?.[1] || '').toLowerCase();
    $('#cspec').innerHTML = sp.map(([k, lab, ic, t, o]) => t === 'select' ? `<div><label>${ico(ic)}${lab}</label><select name="sp_${k}"><option value="">-</option>${Object.entries(o).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>` : t === 'bool' ? `<div><label class="ckb"><input type="checkbox" name="sp_${k}">${ico(ic)}${lab}</label></div>` : `<div><label>${ico(ic)}${lab}</label><input name="sp_${k}" ${t === 'number' ? 'type="number" step="any" min="0"' : 'maxlength="60"'}></div>`).join('');
    const checked = $$('[name=opt]:checked', s2).map(x => x.value);
    $('#optg').innerHTML = (OPT_BY_CAT[c] || []).map(o => `<label class="ckb"><input type="checkbox" name="opt" value="${o[0]}" ${checked.includes(o[0]) ? 'checked' : ''}>${ico(o[2])}${o[1]}</label>`).join('') || '<p class="mt">Aucun équipement à cocher pour ce type.</p>';
    if (c === 'electrique') s2.fuel.value = 'electrique';
    if (cars.includes(c) && !$$('[name=rdoc]:checked', s2).length) $$('[name=rdoc]', s2).forEach(x => { x.checked = x.value === 'permis' || x.value === 'identite' });
    toggles(); meter();
  };
  const toggles = () => { $('#rdf').hidden = !s2.rdrv?.checked; $('#dff').hidden = !s2.deliv.checked; $('#condq').textContent = s2.fs.checked ? '*' : '' };
  const files = (inp, box) => { box.innerHTML = [...inp.files].slice(0, 12).map(f => `<img alt="" src="${URL.createObjectURL(f)}">`).join('') + (inp.files.length ? `<small>${inp.files.length} photo(s)</small>` : '') };
  const cities = () => { $('#cities').innerHTML = country(s2.ctry.value).cities.map(c => `<option>${e(c)}</option>`).join('') };
  s2.ctry.addEventListener('change', () => { cities(); s2.city.value = country(s2.ctry.value).cities[0] || '' });
  let nc = 0; const addColor = () => { if ($$('.cvr').length >= 6) return toast('6 couleurs au maximum'); const i = ++nc, d = document.createElement('div'); d.className = 'cvr'; d.dataset.i = i;
    d.innerHTML = `<div class="fg"><div><label>${ico('palette')}Nom de la couleur *</label><input name="vc_name_${i}" maxlength="30" placeholder="Ex. Rouge"></div><div><label>Teinte</label><input type="color" name="vc_hex_${i}" value="#c81e2d"></div><div><label>${ico('money')}Supplément de prix (FCFA)</label><input type="number" name="vc_delta_${i}" min="0" placeholder="0"></div></div><label class="ckb"><input type="checkbox" name="vc_av_${i}" checked>Disponible</label><label>${ico('camera')}Photos de cette couleur * (de vraies photos de ce véhicule)</label><input type="file" name="vc_img_${i}" accept="image/*" multiple><div class="pv"></div><button type="button" class="btn s sm">Retirer cette couleur</button>`;
    $('#cvars').append(d); const fi = d.querySelector('input[type=file]'); fi.onchange = () => files(fi, d.querySelector('.pv')); d.querySelector('button').onclick = () => d.remove() };
  $('#addcol').onclick = addColor;
  s2.img.onchange = () => { files(s2.img, $('#pv1')); meter() }; s2.int.onchange = () => files(s2.int, $('#pv2'));
  const meter = () => {
    const f = new FormData(s2), has = k => String(f.get(k) || '').trim() !== '', c = s2.cat.value, isCar = cars.includes(c), hasSp = $$('#cspec [name^=sp_]', s2).some(x => x.type === 'checkbox' ? x.checked : x.value !== '');
    const checks = [['un titre', has('title')], ['l\'année', has('year')], ['l\'état (neuf ou occasion)', !f.get('fs') || has('cond')], ['le kilométrage', has('km') || !(BASEF.km || []).includes(c)], ['les informations propres à ce véhicule', !(CATSPEC[c] || []).length || hasSp], ['la couleur', has('color') || !(BASEF.color || []).includes(c)], ['le prix', (f.get('fs') && has('ps')) || (f.get('fr') && has('pr'))], ['les conditions de location', !f.get('fr') || (has('rdep') && has('rkm'))], ['la ville', has('city')], ['le téléphone', has('phone')], ['une description de 40 caractères', String(f.get('desc') || '').length >= 40], ['au moins 3 photos', s2.img.files.length >= 3], ['des équipements', !(OPT_BY_CAT[c] || []).length || f.getAll('opt').length > 0], ['les documents', f.getAll('doc').length > 0]];
    const done = checks.filter(x => x[1]).length, pct = Math.round(done / checks.length * 100), miss = checks.filter(x => !x[1]).map(x => x[0]);
    $('#cmp').textContent = pct; $('#cmb').style.width = pct + '%'; $('#cmb').className = pct >= 80 ? 'g' : pct >= 50 ? 'o' : '';
    $('#cmt').textContent = miss.length ? 'À ajouter : ' + miss.slice(0, 3).join(', ') + (miss.length > 3 ? '…' : '') : 'Annonce complète, bravo !';
    $('#dcn').textContent = String(f.get('desc') || '').length;
  };
  s2.addEventListener('input', () => { toggles(); meter() }); s2.addEventListener('change', () => { toggles(); meter() }); s2.cat.addEventListener('change', render); render();
  // ----- résumé en texte (si la base n'a pas encore les nouvelles colonnes, rien n'est perdu)
  const summary = (specs, ext, opts, docs) => {
    const L = [], sp = CATSPEC[s2.cat.value] || [];
    sp.forEach(([k, lab, , t, o]) => { const x = specs[k]; if (x != null && x !== '' && x !== false) L.push(`${lab} : ${t === 'select' ? o[x] : t === 'bool' ? 'oui' : x}`) });
    if (opts.length) L.push('Équipements : ' + opts.map(k => ALL_OPTS.find(o => o[0] === k)?.[1]).filter(Boolean).join(', '));
    if (docs.length) L.push('Documents : ' + DOCS.filter(o => docs.includes(o[0])).map(o => o[1]).join(', '));
    const sl = specs.sale, rt = specs.rent;
    if (sl) L.push(`Vente : garantie ${sl.warranty_m ? sl.warranty_m + ' mois' : 'aucune'}, reprise ${sl.tradein ? 'acceptée' : 'non'}, essai ${sl.testdrive ? 'possible' : 'non'}`);
    if (rt) L.push(`Location : caution ${rt.deposit ?? '?'} FCFA, ${rt.week ? 'semaine ' + rt.week + ', ' : ''}${rt.month ? 'mois ' + rt.month + ', ' : ''}âge minimum ${rt.min_age ?? '?'} ans, permis ${rt.license_years ?? '?'} ans, assurance ${rt.insurance ? 'incluse' : 'non incluse'}`);
    L.push('Localisation : ' + (s2.city.value || '') + ', ' + countryName(ext.country)); if (specs.colors?.length > 1) L.push('Couleurs proposées : ' + specs.colors.map(c => c.name).join(', ')); if (specs.delivery) L.push('Livraison : ' + (specs.delivery.zone || 'oui'));
    L.push('Contact : ' + ext.contact_phone); return L.join('\n');
  };
  s2.onsubmit = async ev => {
    ev.preventDefault(); const m = $('#sm'), f = new FormData(s2), c = f.get('cat'), isCar = cars.includes(c), err = [];
    if (String(f.get('title')).trim().length < 3) err.push('un titre'); if (!f.get('year')) err.push('l\'année');
    if (!f.get('fs') && !f.get('fr')) err.push('« À vendre » ou « À louer »');
    if (f.get('fs') && !f.get('ps')) err.push('le prix de vente'); if (f.get('fs') && !f.get('cond')) err.push('l\'état : neuf ou occasion');
    if (f.get('fr') && !f.get('pr')) err.push('le prix par jour'); if (f.get('fr') && !f.get('rdep')) err.push('la caution');
    if (!String(f.get('city')).trim()) err.push('la ville'); if (String(f.get('phone')).replace(/\D/g, '').length < 8) err.push('un téléphone valide');
    if (!s2.img.files.length) err.push('au moins 1 photo du véhicule');
    const rows = $$('.cvr', s2), vrows = rows.filter(r => { const n = r.querySelector('[name^=vc_name]').value.trim(), k = r.querySelector('input[type=file]').files.length; if (n && !k) err.push('les photos de la couleur « ' + n + ' »'); if (!n && k) err.push('le nom d\'une couleur'); return n && k });
    if (err.length) { m.textContent = 'Il manque : ' + err.join(', ') + '.'; m.scrollIntoView({ block: 'center' }); return }
    m.textContent = 'Envoi en cours…';
    const { data: cr } = await sb.from('categories').select('id').eq('slug', c).single();
    const opts = f.getAll('opt'), docs = f.getAll('doc'), specs = {}, rid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())).slice(0, 12);
    // couleurs proposées : on envoie d'abord les photos de chaque couleur
    if (vrows.length) { const list = [{ name: String(f.get('color') || 'Couleur principale').trim() || 'Couleur principale', hex: f.get('chex') || '#111827', available: true, delta: 0, photos: [] }];
      for (const r of vrows) { const n = r.querySelector('[name^=vc_name]').value.trim(), paths = []; let k = 0; for (const file of r.querySelector('input[type=file]').files) { const path = `${user.id}/c-${rid}/${r.dataset.i}-${k++}.${file.name.split('.').pop().toLowerCase()}`; if (!(await sb.storage.from('vehicle-media').upload(path, file)).error) paths.push(path) }
        list.push({ name: n, hex: r.querySelector('[name^=vc_hex]').value, available: r.querySelector('[name^=vc_av]').checked, delta: num(r.querySelector('[name^=vc_delta]').value) || 0, photos: paths }) }
      specs.colors = list }
    if (f.get('deliv')) specs.delivery = { fee: num(f.get('dfee')), zone: String(f.get('dzone') || '').trim() };
    (CATSPEC[c] || []).forEach(([k, , , t]) => { const x = t === 'bool' ? !!f.get('sp_' + k) : String(f.get('sp_' + k) || '').trim(); if (x !== '' && x !== false) specs[k] = t === 'number' ? +x : x });
    if (f.get('fs')) specs.sale = { warranty_m: num(f.get('warranty')) || 0, tradein: !!f.get('tradein'), testdrive: !!f.get('testdrive') };
    if (isCar && f.get('fr')) specs.rent = { deposit: num(f.get('rdep')), week: num(f.get('rweek')), month: num(f.get('rmonth')), extra_km: num(f.get('rxkm')), min_age: num(f.get('rage')), license_years: num(f.get('rlic')), min_days: num(f.get('rmin')) || 1, insurance: !!f.get('rins'), fuel: f.get('rfuel'), out_of_town: !!f.get('rout'), driver_fee: f.get('rdrv') ? num(f.get('rdfee')) : null, deliver_fee: f.get('deliv') ? num(f.get('dfee')) : null, docs: f.getAll('rdoc') };
    const base = { seller_id: user.id, seller_name: prof?.full_name, category_id: cr.id, title: String(f.get('title')).trim(), brand_id: num(f.get('brand')), model: f.get('model') || null, year: num(f.get('year')), mileage_km: num(f.get('km')), fuel: c === 'electrique' ? 'electrique' : f.get('fuel'), transmission: f.get('tr') || null, seats: num(f.get('seats')), color: f.get('color') || null, battery_kwh: num(f.get('kwh')), range_km: num(f.get('rng')), city: String(f.get('city')).trim(), for_sale: !!f.get('fs'), sale_price_xaf: f.get('fs') ? num(f.get('ps')) : null, old_price_xaf: f.get('fs') ? num(f.get('old')) : null, for_rent: isCar && !!f.get('fr'), rent_price_day_xaf: isCar && f.get('fr') ? num(f.get('pr')) : null, description: f.get('desc') || null };
    const ext = { condition: f.get('cond') || null, doors: num(f.get('doors')), engine_cc: num(f.get('cc')), power_hp: num(f.get('hp')), drivetrain: f.get('drive') || null, options: opts, documents: docs, negotiable: !!f.get('nego'), delivery_available: !!f.get('deliv'), contact_phone: String(f.get('phone')).trim(), country: f.get('ctry') || 'CG', accident_free: f.get('accfree') ? true : null, rent_deposit_xaf: isCar && f.get('fr') ? num(f.get('rdep')) : null, rent_km_included: isCar && f.get('fr') ? num(f.get('rkm')) : null, rent_with_driver: isCar && !!f.get('rdrv'), specs };
    let r = await sb.from('vehicles').insert({ ...base, ...ext }).select('id').single();
    if (r.error && /column|schema cache|PGRST204/i.test((r.error.message || '') + (r.error.code || ''))) {
      // La base n'a pas encore toutes les colonnes : on essaie sans « specs », puis sans rien, en gardant tout dans la description
      const { specs: _s, ...ext2 } = ext; r = await sb.from('vehicles').insert({ ...base, ...ext2, description: [base.description, summary(specs, ext, opts, docs)].filter(Boolean).join('\n\n') }).select('id').single();
      if (r.error && /column|schema cache|PGRST204/i.test((r.error.message || '') + (r.error.code || ''))) r = await sb.from('vehicles').insert({ ...base, description: [base.description, summary(specs, ext, opts, docs)].filter(Boolean).join('\n\n') }).select('id').single();
    }
    if (r.error) return m.textContent = 'Erreur : ' + r.error.message;
    const v = r.data; let i = 0;
    for (const file of s2.img.files) { const path = `${user.id}/${v.id}/${Date.now()}-${i}.${file.name.split('.').pop().toLowerCase()}`; if (!(await sb.storage.from('vehicle-media').upload(path, file)).error) await sb.from('vehicle_media').insert({ vehicle_id: v.id, kind: 'image', path, position: i++ }) }
    i = 0; for (const file of s2.int.files) { const path = `${user.id}/${v.id}/int-${Date.now()}-${i}.${file.name.split('.').pop().toLowerCase()}`; if (!(await sb.storage.from('vehicle-media').upload(path, file)).error) await sb.from('vehicle_media').insert({ vehicle_id: v.id, kind: '360', path, position: i++ }) }
    m.textContent = 'Annonce envoyée. Elle sera visible après validation.'; toast('Annonce envoyée'); s2.reset(); $('#cvars').innerHTML = ''; render(); $('#pv1').innerHTML = $('#pv2').innerHTML = '';
  };
}
