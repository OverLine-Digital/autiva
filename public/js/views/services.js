// Vue : Services (fil des entreprises avec leurs photos)
import { e } from '../core/utils.js';
import { SVCTAGS } from '../data/catalog.js';
import { fetchServices, getService } from '../data/services.js';
import { scard, ico, contact, stars, locBar } from '../components/ui.js';
import { getLoc } from '../core/loc.js';
import { country, countryName, flag } from '../data/places.js';

export async function services(p) {
  const tag = p.get('tag') || '', q = p.get('q') || '', loc = getLoc(), rawCity = p.get('city'), city = rawCity === '*' ? '' : (rawCity ?? loc.city);
  let r = await fetchServices({ tag, q, city }), fb = false; if (!r.length && city) { r = await fetchServices({ tag, q }); fb = !!r.length }
  const chip = (h, l, on) => `<a class="chip ${on ? 'on' : ''}" href="${h}">${e(l)}</a>`;
  const hr = n => { const x = { tag, city: city || '*', ...n }, qs = new URLSearchParams(); for (const k in x) if (x[k]) qs.set(k, x[k]); return '#/services' + (qs.toString() ? '?' + qs : '') };
  return `<section><div class="sh"><h2>Services pour votre véhicule</h2><small class="mt">${r.length} entreprise(s)</small></div>
${locBar('Seuls les services de votre pays sont affichés. Vous pouvez choisir une autre ville de ce pays.')}
<div class="chips" aria-label="Ville">${chip(hr({ city: '*' }), 'Toutes les villes', !city)}${country(loc.country).cities.map(c => chip(hr({ city: c }), c, city === c)).join('')}</div>
<div class="chips" aria-label="Type de service">${chip(hr({ tag: '' }), 'Tous', !tag)}${SVCTAGS.map(t => chip(hr({ tag: t }), t, tag === t)).join('')}</div>
${fb ? `<p class="note">${ico('help')}<span>Aucune entreprise à ${e(city)} pour le moment : voici celles de ${e(countryName(loc.country))}.</span></p>` : ''}
<div class="sfeed">${r.map(scard).join('') || `<p class="empty">Aucune entreprise de ce type dans votre pays pour le moment.<br><a class="btn s sm" href="${hr({ city: '*', tag: '' })}">Voir tous les services du pays</a></p>`}</div>
<div class="fin"><div><h3>Vous avez une entreprise de services ?</h3><p>Présentez votre garage, votre lavage ou votre dépannage avec vos photos. Visible après validation.</p></div><a class="btn p" href="#/entreprise">Publier mon entreprise</a></div></section>`;
}
export async function serviceView(id) {
  const s = await getService(id), loc = getLoc();
  if (!s) return '<p class="empty">Entreprise introuvable.</p>';
  if ((s.country || 'CG') !== loc.country) return `<section><a href="#/services" class="btn s sm">← Services</a><div class="box" style="margin-top:12px"><h2>Cette entreprise n'est pas dans votre pays</h2><p>${e(s.name)} est située à ${e(s.city || '')} (${e(countryName(s.country))}). Les services affichés sont ceux de votre pays : ${flag(loc.country)} ${e(countryName(loc.country))}.</p><button class="btn p" type="button" data-openloc>Changer de localisation</button> <a class="btn s" href="#/services">Voir les services de mon pays</a></div></section>`;
  const i = s.info || {}, row = (ic, l, v) => v ? `<div class="sp3"><span class="ti2">${ico(ic)}</span><div><small>${l}</small><b>${v}</b></div></div>` : '', yn = b => b ? 'Oui' : 'Non';
  return `<section><a href="javascript:history.back()" class="btn s sm">← Retour</a>
${s.photos?.length ? `<div class="sgal">${s.photos.map(p => `<img loading="lazy" alt="${e(s.name)}" src="${e(p)}">`).join('')}</div>` : ''}
<div class="box"><h1 style="font-size:28px">${e(s.name)}</h1><p class="mt rowi">${s.verified ? 'Entreprise vérifiée · ' : ''}${ico('pin')}${e(s.city || '')}, ${e(countryName(s.country))}${s.address ? ' · ' + e(s.address) : ''} ${stars(s.rating)}</p>
<div class="tg2">${i.emergency ? '<span class="urg">Urgences 24h/24</span>' : ''}${i.home ? '<span class="hom">Se déplace à domicile</span>' : ''}${(s.tags || []).map(x => `<span>${e(x)}</span>`).join('')}</div><p>${e(s.desc || '')}</p>
<div class="fl"><a class="btn p" href="#/messages/new?t=shop&id=${e(s.id)}">${ico('msg')}Envoyer un message</a><a class="btn g" target="_blank" rel="noopener" href="${contact(s)}">${ico('msg')}WhatsApp</a>${s.phone ? `<a class="btn s" href="tel:${e(s.phone)}">${ico('phone')}Appeler</a>` : ''}</div>
<p class="wnote">${ico('shield')}<span>Gardez vos échanges sur la messagerie Autiva : si vous continuez sur WhatsApp ou par téléphone, Autiva ne peut pas vous protéger en cas d'arnaque ou de litige.</span></p></div>
<div class="box"><h3>${ico('bars')} Informations pratiques</h3><div class="sg">${row('clock', 'Horaires', e(i.hours || ''))}${row('truck', 'Déplacement à domicile', yn(i.home))}${row('clock', 'Urgences 24h/24', yn(i.emergency))}${row('doc', 'Devis gratuit', yn(i.quote))}${row('money', 'Tarifs indicatifs', e(i.price || ''))}${row('shield', 'Garantie', e(i.warranty || ''))}${row('money', 'Paiements acceptés', e((i.payments || []).join(', ')))}${row('user', 'Langues', e((i.langs || []).join(', ')))}${row('cal', 'Expérience', i.years ? i.years + ' ans' : '')}</div></div>
<div class="box"><h3>${ico('pin')} Pays et villes desservis</h3><p><b>${flag(s.country)} ${e(countryName(s.country))}</b></p><div class="optl">${(s.areas?.length ? s.areas : [s.city]).map(a => `<span class="opt ok">${ico('pin')}${e(a)}</span>`).join('')}</div></div></section>`;
}
