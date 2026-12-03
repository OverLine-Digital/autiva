// Routeur par hash (#/liste, #/v/ID, ...)
import { $, $$, e, fmt, toast, runLeave, tmo } from '../core/utils.js';
import { sb, user, prof, favs } from '../core/state.js';
import { CATS, cat, DEMOV, SHOPS } from '../data/catalog.js';
import { fetchV, norm, pub } from '../data/vehicles.js';
import { wa, vis, price, card, head } from '../components/ui.js';
import { WHATSAPP as WA, DEMO, ADMIN_PATH } from '../config.js';
import { home } from '../views/home.js';
import { list } from '../views/list.js';
import { pieces, productView } from '../views/pieces.js';
import { sellProduct } from '../views/sell-product.js';
import { detail } from '../views/detail.js';
import { authView } from '../views/auth.js';
import { espace, profile } from '../views/space.js';
import { services, serviceView } from '../views/services.js';
import { videoForm, companyForm } from '../views/media.js';
import { vendre } from '../views/sell.js';
import { admin } from '../views/admin.js';
import { feed } from '../views/feed.js';
import { messages } from '../views/messages.js';
import { credit } from '../views/credit.js';
import { marques } from '../views/marques.js';
import { diagnostic } from '../views/diagnostic.js';
import { compare, quiz, reprise, livraison, livreur } from '../views/tools.js';
import { imageSearch } from '../views/imagesearch.js';
import { bind } from './forms.js';
let rid = 0;
export async function route() {
  const my = ++rid;
  const [path, qs] = (location.hash.slice(1) || (location.pathname.toLowerCase().endsWith('/' + ADMIN_PATH) ? '/' + ADMIN_PATH : '/')).split('?'), p = new URLSearchParams(qs || ''), a = $('#app');
  runLeave();
  a.innerHTML = '<div class="grid" style="margin-top:20px"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>';
  let h = '';
  try {
    h = await tmo((async () => {
    let h = '';
    if (path === '/' || path === '') h = await home();
    else if (path === '/acheter') h = await list(p, 'vente'); else if (path === '/louer') h = await list(p, 'location'); else if (path === '/liste') h = await list(p);
    else if (path === '/pieces') h = await pieces(p); else if (path.startsWith('/p/')) h = await productView(decodeURIComponent(path.slice(3)));
    else if (path.startsWith('/v/')) h = await detail(decodeURIComponent(path.slice(3)), p);
    else if (path === '/connexion' || path === '/inscription') h = authView(path.slice(1)); else if (path === '/espace') h = await espace(p); else if (path.startsWith('/profil/')) h = await profile(decodeURIComponent(path.slice(8)), p);
    else if (path === '/services') h = await services(p); else if (path.startsWith('/e/')) h = await serviceView(decodeURIComponent(path.slice(3)));
    else if (path === '/video') h = await videoForm(); else if (path === '/entreprise') h = await companyForm();
    else if (path === '/vendre') h = p.get('type') === 'produit' ? await sellProduct() : await vendre();
    else if (path.toLowerCase() === '/' + ADMIN_PATH) h = (!user && !(DEMO && p.get('demo') === '1')) ? authView('connexion') : await admin(p);
    else if (path === '/feed') h = await feed(p); else if (path === '/image') h = await imageSearch();
    else if (path === '/messages' || path.startsWith('/messages/')) h = await messages(p, path.slice(10)); else if (path === '/credit') h = credit(); else if (path === '/marques') h = marques(); else if (path === '/diagnostic') h = await diagnostic(); else if (path === '/comparer') h = await compare(p); else if (path === '/quiz') h = quiz(); else if (path === '/reprise') h = reprise(); else if (path === '/livraison') h = await livraison(); else if (path === '/livreur') h = await livreur(); else h = '<p class="empty">Page introuvable.</p>';
    return h;
    })(), 20000);
  } catch (x) { console.error(x); h = '<p class="empty">Une erreur est survenue. Réessayez.</p>' }
  if (my !== rid) return;
  a.innerHTML = h; a.dataset.ok = '1';
  let rb = $('meta[name=robots]'); if (!rb) { rb = document.createElement('meta'); rb.name = 'robots'; document.head.append(rb) }
  rb.content = path.toLowerCase() === '/' + ADMIN_PATH ? 'noindex, nofollow' : 'index, follow';
  document.body.classList.toggle('rp', path === '/feed');
  document.documentElement.style.setProperty('--hh', ($('.top')?.offsetHeight || 60) + 'px'); document.documentElement.style.setProperty('--bh', ($('.bb')?.offsetHeight || 70) + 'px');
  window.scrollTo(0, 0); bind();
  const k = path === '/' ? 'home' : path === '/acheter' || path === '/liste' || path.startsWith('/v/') ? 'acheter' : path === '/louer' ? 'louer' : path === '/feed' || path.startsWith('/profil/') ? 'feed' : path === '/pieces' || path.startsWith('/p/') ? 'pieces' : path === '/services' || path.startsWith('/e/') ? 'services' : '';
  $$('.bb a').forEach(x => x.classList.toggle('on', x.dataset.r === k));
}
