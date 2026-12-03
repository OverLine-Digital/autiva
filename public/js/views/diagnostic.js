// Vue : diagnostic de connexion (aide à comprendre pourquoi le site n'affiche pas les annonces)
import { e, tmo } from '../core/utils.js';
import { sb } from '../core/state.js';
import { DEMO, SUPABASE_URL, ADMIN_PATH } from '../config.js';

export async function diagnostic() {
  const rows = [], add = (n, ok, d) => rows.push([n, ok, d]);
  add('Le site se charge', true, 'Les fichiers du site s\'affichent correctement.');
  add('Bibliothèque Supabase chargée', !!sb, sb ? 'Oui.' : 'Non : le service cdn.jsdelivr.net n\'a pas répondu (réseau coupé ou bloqué).');
  if (sb) {
    const t = async (n, f, ok) => { try { const r = await tmo(f(), 8000); add(n, !r.error, r.error ? r.error.message : ok(r)) } catch (x) { add(n, false, x.message) } };
    await t('Base de données joignable', () => sb.from('categories').select('id', { count: 'exact', head: true }), r => (r.count ?? 0) + ' catégorie(s) trouvée(s).');
    await t('Annonces publiées lisibles', () => sb.from('vehicles').select('id', { count: 'exact', head: true }).eq('status', 'publie'), r => (r.count ?? 0) + ' annonce(s) publiée(s).' + (r.count ? '' : ' (aucune pour l\'instant : le site affiche des exemples si DEMO est activé)'));
    await t('Session de connexion', () => sb.auth.getSession(), r => r.data?.session ? 'Connecté : ' + r.data.session.user.email : 'Aucune session (normal si vous n\'êtes pas connecté).');
  }
  add('Adresse du projet Supabase', true, SUPABASE_URL);
  add('Annonces d\'exemple (DEMO)', true, DEMO ? 'Activées : à désactiver à la mise en production (js/config.js).' : 'Désactivées.');
  add('Adresse du tableau de bord', true, '/' + ADMIN_PATH);
  return `<section style="max-width:640px;margin:0 auto"><h2>Diagnostic</h2><p class="mt">Si le site ne s'affiche pas comme prévu, envoyez une capture de cette page.</p>${rows.map(r => `<div class="box"><b>${r[1] ? 'OK' : 'Problème'} : ${e(r[0])}</b><div class="mt">${e(String(r[2]))}</div></div>`).join('')}</section>`;
}
