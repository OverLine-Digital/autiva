# Autiva

Plateforme de vente et de location de véhicules (voitures, électriques, motos, bus, camions) pour Brazzaville.
Site statique (HTML, CSS, JavaScript) relié à **Supabase** (comptes, base de données, stockage des photos).

## Contenu

Voir `docs/ARCHITECTURE.md` pour le détail des dossiers. Commandes : `npm run dev` (serveur local), `npm run check` (vérification de syntaxe).

## Mettre en ligne (Cloudflare, gratuit)

Le projet se déploie avec Wrangler grâce à `wrangler.json` : les fichiers du dossier `public/` sont servis tels quels, et toute adresse inconnue (comme `/ntessa`) renvoie `index.html`.

```bash
npx wrangler login
npx wrangler deploy
```

Cloudflare donne une adresse en `.workers.dev`. Vous pouvez ensuite ajouter votre nom de domaine dans le tableau de bord Cloudflare.
Option : reliez le dépôt GitHub à Cloudflare (Workers & Pages > Create > Import a repository) pour déployer à chaque envoi.
Vérifiez les conditions d'usage commercial de l'offre gratuite avant le lancement.

## Réglages Supabase à faire une fois

1. Authentication > URL Configuration : ajoutez l'adresse de votre site (Site URL et Redirect URLs).
2. Authentication > Providers > Email : décidez si la confirmation par e-mail est obligatoire.
3. Créez votre compte sur le site, puis, dans le SQL Editor de Supabase, donnez-vous le rôle administrateur :

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'votre@email.com');
```

4. Pour activer un vendeur : même requête avec `role = 'vendeur'`.

## Fonctionnement

- Visiteur : voit les annonces **publiées**, envoie des demandes de contact.
- Client connecté : favoris, demandes de réservation (location).
- Vendeur : publie des annonces avec photos. Elles passent en attente.
- Administrateur : tableau de bord à l'adresse privée `https://votre-site/ntessa` (réglable avec `ADMIN_PATH` dans `js/config.js`). Elle fonctionne grâce à `not_found_handling` dans `wrangler.json`, rien d'autre à modifier si vous changez `ADMIN_PATH`.

## Avant la mise en production

- Remplacez le numéro dans `js/config.js` et mettez `DEMO = false` pour masquer les annonces d'exemple.
- Les sections « Concessionnaires sponsorisés » et « Feed » sont à finaliser : la table `shops` existe en base, mais l'affichage lit encore des exemples.
- Le paiement Mobile Money n'est pas branché.
- Offre gratuite Supabase : un projet sans activité est mis en pause. Prévoyez un test de visite régulier.

## Livraison en direct : à savoir

- Le livreur (compte vendeur) ouvre `#/livreur`, appuie sur « Démarrer la livraison » et garde l'écran allumé : la position est envoyée toutes les 8 secondes environ.
- Le client voit la position sur une carte (Leaflet + tuiles OpenStreetMap, chargés depuis internet). Les tuiles OpenStreetMap conviennent à un faible trafic ; pour un fort trafic, prenez un fournisseur de tuiles dédié.
- La position est supprimée à la fin de la livraison. Elle n'est visible que du client, du vendeur concerné et d'un administrateur.
- Le partage fonctionne tant que la page reste ouverte : un téléphone qui verrouille l'écran peut l'interrompre.

## Si le site affiche seulement le nom et la barre de recherche

1. Ouvrez `https://votre-site/#/diagnostic` : la page indique si la bibliothèque Supabase se charge, si la base répond et si la clé est acceptée.
2. Videz le cache du navigateur (ou ouvrez le site en navigation privée) après chaque déploiement.
3. Si le diagnostic signale la base : vérifiez `SUPABASE_URL` et `SUPABASE_KEY` dans `public/js/config.js`, puis l'adresse du site dans Supabase (Authentication, URL Configuration).
4. Le site s'affiche même si la base est inaccessible : il montre alors les annonces d'exemple (tant que `DEMO = true`).


## Mode sombre
Le mode sombre est généré automatiquement : après toute modification de `public/css/layout.css` ou `components.css`, lancez `python3 scripts/gen-dark.py` pour mettre à jour `public/css/dark.css`.

## Base de données : colonne « specs »
Exécutez une fois `supabase/specs-par-type.sql` dans l'éditeur SQL de Supabase. Tant que ce n'est pas fait, les annonces s'enregistrent quand même (les informations propres au type de véhicule sont alors ajoutées à la description).


## Localisation, messagerie, recherche par photo (déploiement)
1. **Base de données** : exécutez une fois `supabase/migration-localisation-messagerie.sql` (Supabase > SQL Editor). Sans cela le site fonctionne mais : la messagerie, les publications photo et le champ « pays » ne sont pas enregistrés.
2. **Détection par IP** : le Worker `src/worker.js` répond à `/api/geo` avec le pays et la ville vus par Cloudflare. Déployez avec `npx wrangler deploy`. Aucune adresse IP n'est enregistrée par Autiva.
3. **Recherche par photo (IA)** : `npx wrangler secret put ANTHROPIC_API_KEY` (modèle réglable avec la variable `IDENTIFY_MODEL`). Sans clé, la recherche garde la ressemblance visuelle. Pensez à limiter l'usage (règle de limitation de débit Cloudflare sur `/api/identify`) pour maîtriser les coûts.
4. **Tests** : `cd public && python3 -m http.server 8000 &` puis `python3 tests/audit.py 8000` ; `npm run test:worker`. Après toute modification des styles : `npm run dark` ; avant de publier la démo : `npm run demo`.
