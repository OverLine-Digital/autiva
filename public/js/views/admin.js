// Vue : tableau de bord administrateur (annonces, utilisateurs, réservations, demandes, avis, boutiques, reels)
import { e, fmt } from '../core/utils.js';
import { sb, prof } from '../core/state.js';
import { DEMO, ADMIN_PATH } from '../config.js';
const A = '#/' + ADMIN_PATH;

const TABS = [['resume', 'Résumé'], ['annonces', 'Annonces'], ['utilisateurs', 'Utilisateurs'], ['reservations', 'Réservations'], ['demandes', 'Demandes'], ['avis', 'Avis'], ['produits', 'Pièces et services'], ['boutiques', 'Boutiques'], ['reels', 'Reels']];
const ST = { en_attente: 'En attente', publie: 'Publiée', brouillon: 'Brouillon', vendu: 'Vendue', archive: 'Archivée', demande: 'Demande', confirmee: 'Confirmée', en_cours: 'En cours', terminee: 'Terminée', annulee: 'Annulée' };
const cnt = async (t, f) => { let q = sb.from(t).select('*', { count: 'exact', head: true }); if (f) q = f(q); return (await q).count ?? 0 };
const dt = s => s ? new Date(s).toLocaleDateString('fr-FR') : '';
const act = (a, id, label, v = '') => `<button class="btn s sm" data-act="${a}" data-id="${id}" data-v="${v}">${label}</button>`;
const table = (cols, rows) => `<div class="tb"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}" class="mt">Rien à afficher.</td></tr>`}</tbody></table></div>`;
const pill = s => `<span class="pill ${s}">${e(ST[s] || s)}</span>`;

const SAMPLE = {
  resume: { prods: 15, svcs: 6, prodsPub: 13, prodAttente: 2, annonces: 19, attente: 3, publiees: 14, clients: 128, vendeurs: 9, admins: 1, resa: 6, confirmees: 4, demandes: 23, avis: 17, reels: 5, boutiques: 4 },
  annonces: [{ id: 'x1', title: 'Toyota Prado 2022', seller_name: 'Autiva Premium', status: 'en_attente', verified: false, sale_price_xaf: 42e6, created_at: '2026-10-04' }, { id: 'x2', title: 'Tesla Model 3 2023', seller_name: 'EV Congo', status: 'publie', verified: true, sale_price_xaf: 38e6, created_at: '2026-10-02' }],
  utilisateurs: [{ id: 'u1', full_name: 'Ntessa', email: 'ntessa@exemple.com', phone: '+242 06 000 00 00', role: 'admin', created_at: '2026-10-01' }, { id: 'u2', full_name: 'Prestige Motors', email: 'vendeur@exemple.com', phone: '+242 05 000 00 00', role: 'vendeur', created_at: '2026-10-03' }],
  reservations: [{ id: 'b1', start_date: '2026-10-12', end_date: '2026-10-15', total_xaf: 450000, status: 'demande', vehicles: { title: 'Toyota Prado' }, customer: { full_name: 'Client exemple', phone: '+242 06 111 11 11' } }],
  demandes: [{ id: 'q1', name: 'Client exemple', phone: '+242 06 222 22 22', message: 'Est-elle toujours disponible ?', created_at: '2026-10-05', vehicles: { title: 'BMW X5' } }],
  avis: [{ id: 'r1', rating: 5, comment: 'Vendeur sérieux.', created_at: '2026-10-04', seller: { full_name: 'EV Congo' }, author: { full_name: 'Client exemple' } }],
  produits: [{ id: 'z1', title: 'Pneus 265/65 R17 (jeu de 4)', seller_name: 'Pneus Congo', category: 'pneus-roues', status: 'en_attente', price_xaf: 380000, created_at: '2026-10-05' }],
  boutiques: [{ id: 's1', name: 'EV Congo', city: 'Brazzaville', sponsored: true, verified: true }],
  reels: [{ id: 'l1', caption: 'Nouvelle arrivée', published: false, vehicles: { title: 'Tesla Model 3' } }]
};
async function load(tab, p) {
  if (tab === 'resume') {
    const [annonces, attente, publiees, clients, vendeurs, admins, resa, confirmees, demandes, avis, reels, boutiques, prodAttente, prods, svcs, prodsPub] = await Promise.all([
      cnt('vehicles'), cnt('vehicles', q => q.eq('status', 'en_attente')), cnt('vehicles', q => q.eq('status', 'publie')),
      cnt('profiles', q => q.eq('role', 'client')), cnt('profiles', q => q.eq('role', 'vendeur')), cnt('profiles', q => q.eq('role', 'admin')),
      cnt('bookings'), cnt('bookings', q => q.eq('status', 'confirmee')), cnt('inquiries'), cnt('reviews'), cnt('reels'), cnt('shops'), cnt('products', q => q.eq('status', 'en_attente')), cnt('products'), cnt('shops', q => q.eq('kind', 'service')), cnt('products', q => q.eq('status', 'publie'))]);
    return { prods, svcs, prodsPub, prodAttente, annonces, attente, publiees, clients, vendeurs, admins, resa, confirmees, demandes, avis, reels, boutiques };
  }
  const L = { annonces: () => { let q = sb.from('vehicles').select('id,title,seller_name,status,verified,sale_price_xaf,rent_price_day_xaf,created_at').order('created_at', { ascending: false }).limit(100); if (p.get('status')) q = q.eq('status', p.get('status')); return q },
    utilisateurs: () => sb.from('profiles').select('id,full_name,email,phone,role,created_at').order('created_at', { ascending: false }).limit(200),
    reservations: () => sb.from('bookings').select('id,start_date,end_date,total_xaf,status,vehicles(title),customer:profiles!customer_id(full_name,phone)').order('created_at', { ascending: false }).limit(100),
    demandes: () => sb.from('inquiries').select('id,name,phone,message,created_at,vehicles(title)').order('created_at', { ascending: false }).limit(100),
    avis: () => sb.from('reviews').select('id,rating,comment,created_at,seller:profiles!seller_id(full_name),author:profiles!author_id(full_name)').order('created_at', { ascending: false }).limit(100),
    produits: () => sb.from('products').select('id,title,seller_name,category,status,price_xaf,created_at').order('created_at', { ascending: false }).limit(100),
    boutiques: () => sb.from('shops').select('id,name,city,sponsored,verified').order('created_at', { ascending: false }).limit(100),
    reels: () => sb.from('reels').select('id,caption,published,vehicles(title)').order('created_at', { ascending: false }).limit(100) }[tab];
  const { data, error } = await L(); if (error) throw error; return data;
}
const VIEWS = {
  resume: s => `<div class="stats">${[['Annonces', s.annonces, `${s.attente} en attente · ${s.publiees} publiées`, '?tab=annonces&status=en_attente'], ['Utilisateurs', s.clients + s.vendeurs + s.admins, `${s.vendeurs} vendeurs · ${s.admins} admin`, '?tab=utilisateurs'], ['Réservations', s.resa, `${s.confirmees} confirmées`, '?tab=reservations'], ['Demandes de contact', s.demandes, 'Messages des visiteurs', '?tab=demandes'], ['Avis', s.avis, 'Notes des vendeurs', '?tab=avis'], ['Accessoires et pièces', s.prods, `${s.prodAttente} en attente · ${s.prodsPub} publiés`, '?tab=produits'], ['Entreprises de services', s.svcs, 'Garages, lavage, dépannage…', '?tab=boutiques'], ['Boutiques', s.boutiques, 'Concessionnaires et entreprises', '?tab=boutiques'], ['Reels', s.reels, 'Vidéos des vendeurs', '?tab=reels']].map(c => `<a class="stat" href="${A}${c[3]}"><small>${c[0]}</small><b>${c[1]}</b><span>${c[2]}</span></a>`).join('')}</div>${s.prodAttente ? `<div class="box"><b>${s.prodAttente} pièce(s) ou service(s) à valider.</b> <a class="btn p sm" href="${A}?tab=produits">Les voir</a></div>` : ''}${s.attente ? `<div class="box"><b>${s.attente} annonce(s) à valider.</b> <a class="btn p sm" href="${A}?tab=annonces&status=en_attente">Les voir</a></div>` : ''}`,
  annonces: r => `<div class="fl"><a class="btn s sm" href="${A}?tab=annonces">Toutes</a><a class="btn s sm" href="${A}?tab=annonces&status=en_attente">En attente</a><a class="btn s sm" href="${A}?tab=annonces&status=publie">Publiées</a></div>` + table(['Annonce', 'Vendeur', 'Prix', 'État', 'Date', 'Actions'], r.map(v => [`<b>${e(v.title)}</b>`, e(v.seller_name || ''), v.sale_price_xaf ? fmt(v.sale_price_xaf) : v.rent_price_day_xaf ? fmt(v.rent_price_day_xaf) + '/j' : '', pill(v.status) + (v.verified ? ' <span class="pill ok">Vérifiée</span>' : ''), dt(v.created_at), (v.status !== 'publie' ? act('veh-pub', v.id, 'Publier et vérifier') : act('veh-unver', v.id, 'Retirer le badge')) + ' ' + act('veh-arc', v.id, 'Archiver')])),
  utilisateurs: r => table(['Nom', 'E-mail', 'Téléphone', 'Rôle', 'Inscrit le'], r.map(u => [`<b>${e(u.full_name || '-')}</b>`, e(u.email || ''), e(u.phone || ''), `<select data-role="${u.id}" aria-label="Rôle">${['client', 'vendeur', 'admin'].map(x => `<option ${u.role === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`, dt(u.created_at)])),
  reservations: r => table(['Véhicule', 'Client', 'Dates', 'Total', 'État', 'Actions'], r.map(b => [e(b.vehicles?.title || ''), e((b.customer?.full_name || '') + ' ' + (b.customer?.phone || '')), `${b.start_date} → ${b.end_date}`, b.total_xaf ? fmt(b.total_xaf) : '', pill(b.status), act('bk-ok', b.id, 'Confirmer') + ' ' + act('bk-end', b.id, 'Terminer') + ' ' + act('bk-no', b.id, 'Annuler')])),
  demandes: r => table(['Date', 'Nom', 'Téléphone', 'Véhicule', 'Message'], r.map(q => [dt(q.created_at), e(q.name), `<a href="tel:${e(q.phone)}">${e(q.phone)}</a>`, e(q.vehicles?.title || ''), e(q.message || '')])),
  avis: r => table(['Vendeur', 'Auteur', 'Note', 'Commentaire', 'Action'], r.map(v => [e(v.seller?.full_name || ''), e(v.author?.full_name || ''), '★'.repeat(v.rating), e(v.comment || ''), act('rev-del', v.id, 'Supprimer')])),
  produits: r => table(['Article', 'Vendeur', 'Catégorie', 'Prix', 'État', 'Actions'], r.map(x => [`<b>${e(x.title)}</b>`, e(x.seller_name || ''), e(x.category), x.price_xaf != null ? fmt(x.price_xaf) : 'Sur devis', pill(x.status), (x.status !== 'publie' ? act('prod-pub', x.id, 'Publier') : '') + ' ' + act('prod-arc', x.id, 'Archiver')])),
  boutiques: r => table(['Boutique', 'Ville', 'Sponsorisée', 'Vérifiée'], r.map(s => [`<b>${e(s.name)}</b>`, e(s.city), act('shop-spon', s.id, s.sponsored ? 'Oui, retirer' : 'Non, activer', s.sponsored), act('shop-ver', s.id, s.verified ? 'Oui, retirer' : 'Non, activer', s.verified)])),
  reels: r => table(['Véhicule', 'Légende', 'État', 'Action'], r.map(l => [e(l.vehicles?.title || ''), e(l.caption || ''), l.published ? pill('publie') : pill('en_attente'), act('reel-pub', l.id, l.published ? 'Dépublier' : 'Publier', l.published)]))
};
export async function admin(p) {
  const demo = DEMO && p.get('demo') === '1' && prof?.role !== 'admin';
  if (!demo && prof?.role !== 'admin') return '<p class="empty">Accès réservé aux administrateurs.</p>';
  const tab = VIEWS[p.get('tab')] ? p.get('tab') : 'resume', q = demo ? '&demo=1' : '';
  let body; try { body = VIEWS[tab](demo ? SAMPLE[tab] : await load(tab, p)) } catch (x) { body = `<p class="empty">Erreur de chargement : ${e(x.message)}</p>` }
  return `<section><div class="sh"><h2>Tableau de bord</h2><small class="mt">${demo ? 'Aperçu avec données d\'exemple' : 'Bonjour ' + e(prof?.full_name || '')}</small></div>
  <div class="tabs">${TABS.map(t => `<a class="${t[0] === tab ? 'on' : ''}" href="${A}?tab=${t[0]}${q}">${t[1]}</a>`).join('')}</div>${body}</section>`;
}
