// Vue : connexion / inscription
import { $, $$, e, fmt, toast } from '../core/utils.js';
import { sb, user, prof, favs } from '../core/state.js';
import { CATS, cat, DEMOV, SHOPS } from '../data/catalog.js';
import { fetchV, norm, pub } from '../data/vehicles.js';
import { wa, vis, price, card, head } from '../components/ui.js';
import { WHATSAPP as WA, DEMO } from '../config.js';
export function authView(mode) {
  const up = mode === 'inscription';
  return `<section style="max-width:460px;margin:30px auto"><h2>${up ? 'Créer un compte' : 'Connexion'}</h2><form class="box" id="af" data-m="${mode}">${up ? '<label>Nom complet</label><input name="n" required><label>Téléphone / WhatsApp</label><input name="t" required>' : ''}<label>E-mail</label><input type="email" name="e" required><label>Mot de passe</label><input type="password" name="p" minlength="8" required><br><br><button class="btn p" style="width:100%">${up ? 'Créer mon compte' : 'Me connecter'}</button><p class="msg" id="am"></p><p class="mt">${up ? 'Déjà inscrit ? <a href="#/connexion" style="color:var(--blue);font-weight:700;text-decoration:underline">Connexion</a>' : 'Pas de compte ? <a href="#/inscription" style="color:var(--blue);font-weight:700;text-decoration:underline">Inscription</a>'}</p></form></section>`;
}
