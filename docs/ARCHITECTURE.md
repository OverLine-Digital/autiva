# Architecture

Site statique en JavaScript natif (modules ES), sans étape de compilation. Il parle directement à Supabase.

```
wrangler.json       Configuration Cloudflare (Workers + fichiers statiques)
public/             Le site : tout ce qui est servi aux visiteurs
  index.html          Page unique et icônes (sprite SVG)
  css/                tokens.css (couleurs) · layout.css (mise en page) · components.css (composants)
  js/main.js          Point d'entrée : session, routeur, événements globaux
  js/config.js        Adresse Supabase, numéro WhatsApp, mode démonstration
  js/core/            utils (aides) · state (Supabase, utilisateur) · router (hash) · forms (actions)
  js/data/            catalog (catégories, exemples) · vehicles (requêtes annonces)
  js/components/      ui (cartes, entêtes, liens WhatsApp)
  js/views/           une vue par page : home, list, detail, auth, space, sell, admin, feed, messages
.github/workflows/  ci (vérification de syntaxe) · keepalive (visite quotidienne de l'API)
```

## Données (Supabase)

Pages : Accueil, Acheter, Louer (voitures seulement), Pièces et accessoires, Services (entreprises avec photos), Reels (façon TikTok, onglets Pour vous / Suivis), Espace créateur (`#/profil/ID`) et Mon espace (`#/espace`), publication d'une vidéo (`#/video`) ou d'une entreprise (`#/entreprise`).

Outils : visite 360° (dans les fiches), comparateur (`#/comparer`), trouver ma voiture (`#/quiz`), crédit (`#/credit`), estimation de reprise (`#/reprise`), suivi de livraison (`#/livraison`).
Showroom couleur : le vendeur marque la carrosserie (vert) et le reste (rouge) sur sa photo ; un détourage par bassins versants (`core/showroom.js`) produit un masque PNG enregistré avec l'annonce (`vehicle_media.kind = 'mask'`). L'acheteur change ensuite la couleur en un geste. Sans masque, l'acheteur peut faire le détourage lui-même. Tout se passe dans le navigateur.
Livraison en direct : le livreur (vendeur) partage sa position (`#/livreur`, `data/delivery.js`), le client la voit sur une carte Leaflet / OpenStreetMap (`core/map.js`) via Supabase Realtime. Table `delivery_tracks`.
Reels : 4 rubriques (Louer, Acheter, Accessoires, Service), plein écran, un reel présente un véhicule, un article ou une entreprise.

Tables : products, shops (kind = vendeur ou service), reels (author_name), follows, reviews, profiles, categories, brands, vehicles, vehicle_media, bookings, favorites, reels, reel_likes, reel_comments, follows, inquiries, shops.
Toutes les tables ont des règles RLS. Les annonces d'un vendeur passent en attente et sont publiées par un administrateur.
Les migrations sont enregistrées dans le projet Supabase : exportez-les dans `supabase/migrations/` avec la CLI (`supabase db pull`).

## Ajouter une page

1. Créez `js/views/ma-page.js` qui exporte une fonction retournant du HTML.
2. Ajoutez la route dans `js/core/router.js`.
3. Ajoutez les actions de formulaire éventuelles dans `js/core/forms.js`.
