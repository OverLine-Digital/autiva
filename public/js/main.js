// Point d'entrée
// Si le logo d'une marque n'existe pas encore, on le retire : la pastille avec l'initiale reste affichée.
const ph = () => $('#sq').placeholder = innerWidth > 700 ? 'Rechercher un véhicule, une pièce, un service…' : 'Rechercher…'; ph(); window.addEventListener('resize', ph);
document.addEventListener('error', ev => { const t = ev.target; if (t && t.tagName === 'IMG' && t.closest && t.closest('.bl')) t.remove() }, true);
import { $, $$, toast } from './core/utils.js';
import { sb, user, favs, session } from './core/state.js';
import { initTheme } from './core/theme.js';
import { bindLoc, initLoc, openLoc } from './core/loc.js';
import { updateUnread } from './core/chatui.js';
import { route } from './core/router.js';
document.addEventListener('click', async ev => { const b = ev.target.closest('.fv'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); if (!user) { location.hash = '#/connexion'; return } const id = b.dataset.f; if (id.startsWith('d')) return toast('Annonce de démonstration');
  if (favs.has(id)) { await sb.from('favorites').delete().eq('user_id', user.id).eq('vehicle_id', id); favs.delete(id) } else { await sb.from('favorites').insert({ user_id: user.id, vehicle_id: id }); favs.add(id) } b.classList.toggle('on') });
$('#sf').onsubmit = ev => { ev.preventDefault(); location.hash = '#/liste?q=' + encodeURIComponent($('#sq').value) };
// Important : ne jamais appeler d'autre fonction Supabase directement dans onAuthStateChange (interblocage connu) : on diffère.
if (sb) sb.auth.onAuthStateChange(() => { setTimeout(async () => { const b = user?.id; try { await session() } catch (x) {} if (user?.id !== b) route() }, 0) });
let n = 0; const S = [['Le marché automobile près de chez vous', 'Voitures, électriques, motos, bus et camions : achetez ou louez en toute confiance.'], ['Roulez électrique', 'Découvrez nos voitures électriques : autonomie, batterie et prix clairs.'], ['Louez à la journée, avec livraison', 'Réservez en ligne et recevez votre véhicule où vous voulez.']];
setInterval(() => { const h = $('#bh'); if (!h) return; n = (n + 1) % 3; h.textContent = S[n][0]; $('#bp').textContent = S[n][1]; $$('.dots i').forEach((d, i) => d.classList.toggle('on', i === n)) }, 5000);
window.addEventListener('hashchange', route);
// On affiche tout de suite, sans attendre Supabase, puis on met à jour si l'utilisateur est connecté.
initTheme(); bindLoc(); route(); updateUnread(); setInterval(updateUnread, 30000); addEventListener('chat', updateUnread); addEventListener('hashchange', () => setTimeout(updateUnread, 500));
initLoc().then(l => { if (l.source !== 'default') route() });
document.addEventListener('click', ev => { if (ev.target.closest('[data-openloc]')) { ev.preventDefault(); openLoc() } });
$('#imb').onclick = () => { location.hash = '#/image' };
{ let ly = 0, tk = 0; const top = $('.top'); addEventListener('scroll', () => { if (tk) return; tk = requestAnimationFrame(() => { tk = 0; const y = scrollY; if (innerWidth < 900 && !document.body.classList.contains('rp')) { if (y > 100 && y > ly + 4) top.classList.add('cmp'); else if (y < ly - 4 || y < 30) top.classList.remove('cmp') } else top.classList.remove('cmp'); ly = y }) }, { passive: true }) }
session().then(() => { if (user) route() }).catch(() => {});
// Filet de sécurité : message clair si quelque chose casse ou prend trop de temps.
const fail = msg => { const a = $('#app'); if (a && !a.dataset.ok) a.innerHTML = `<div class="box" style="margin-top:20px"><b>Le chargement a rencontré un problème.</b><p class="mt">${String(msg).replace(/[<>&]/g, '')}</p><a class="btn p" href="#/diagnostic">Lancer le diagnostic</a> <button class="btn s" onclick="location.reload()">Recharger</button></div>` };
window.addEventListener('unhandledrejection', ev => fail(ev.reason?.message || ev.reason));
setTimeout(() => fail('Aucun contenu après 10 secondes. Vérifiez la connexion internet.'), 10000);
