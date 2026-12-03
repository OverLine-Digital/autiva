// Vue : recherche par photo
import { e } from '../core/utils.js';
import { CATS } from '../data/catalog.js';
import { ico } from '../components/ui.js';

export async function imageSearch() {
  return `<section class="isp2"><div class="sh"><h2>Recherche par photo</h2></div>
<p class="mt">Envoyez une photo de voiture, de moto, de bus ou de camion : nous affichons les annonces qui lui ressemblent le plus (couleurs, formes, contours).</p>
<div class="box isbox"><div id="isp" class="ispv">${ico('camera')}<span>Votre photo apparaîtra ici</span></div>
<div class="fl"><label class="btn p isb">${ico('camera')}Prendre une photo<input type="file" id="isf" accept="image/*" capture="environment" hidden></label><label class="btn s isb">${ico('bars')}Choisir une photo<input type="file" accept="image/*" hidden onchange="document.getElementById('isf').files=this.files;document.getElementById('isf').dispatchEvent(new Event('change'))"></label></div>
<p class="mt" id="iss">Astuce : photographiez le véhicule de profil ou de trois quarts, en entier, avec peu d'arrière-plan.</p></div>
<div class="chips" id="isc" aria-label="Type de véhicule" hidden><button type="button" class="chip on" data-ic="">Tous</button>${CATS.map(c => `<button type="button" class="chip" data-ic="${c[0]}">${e(c[1])}</button>`).join('')}</div>
<div class="grid" id="isr"></div>
<p class="wnote">${ico('help')}<span><b>À savoir :</b> cette recherche compare l'aspect visuel des photos. Elle ne reconnaît pas encore la marque ni le modèle exact : pour cela, une analyse par intelligence artificielle sera ajoutée.</span></p></section>`;
}
