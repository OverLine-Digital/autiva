# Historique des versions

## Version actuelle
- Accueil : retrait du bloc de quatre tuiles (Acheter, Louer, Pièces, Services) qui répétait « Que voulez-vous faire ? ».
- En-tête : thème clair / sombre en haut (aussi sur téléphone), ville de la personne, messages (avec pastille), recherche par photo ; la barre de recherche passe sur sa propre ligne sur téléphone (264 px de large au lieu de 170) et se masque au défilement.
- Localisation : pays et ville détectés par l'adresse IP (Worker `/api/geo`), modifiables dans le même pays. Les LOCATIONS et les SERVICES sont limités au pays de la personne (filtre de ville facultatif) ; les VENTES sont mondiales (filtres pays et ville facultatifs). Les annonces ont un pays et une ville (ex. Chine · Hong Kong) ; un avis d'importation s'affiche pour un véhicule situé à l'étranger.
- Messagerie interne (base de la discussion) : boîte de réception, conversations, réponses rapides, direct, pastille de non lus, conseils de sécurité. WhatsApp et téléphone restent en option, avec l'avertissement qu'Autiva se tient à l'écart de ces échanges.
- Couleurs : le vendeur ajoute les couleurs qu'il propose, chacune avec ses vraies photos ; l'acheteur choisit la couleur et voit ses photos (disponibilité et supplément de prix par couleur). La simulation de couleur est retirée.
- Recherche par photo : ressemblance visuelle dans le navigateur ; reconnaissance de la marque et du modèle par IA via le Worker `/api/identify` (secret ANTHROPIC_API_KEY).
- Reels : publications photo en carrousel (comme Instagram), double-tap pour aimer, publication de photos.
- Services : pays, ville, villes desservies, horaires, urgences 24h/24, domicile, devis, paiements, langues, tarifs, garantie.
- Outils : tests/audit.py (36 pages, clair/sombre, mobile/ordinateur), tests/worker.test.mjs, garde-fou dans scripts/build-demo.py (noms en double, script invalide).
- SQL à exécuter une fois : `supabase/migration-localisation-messagerie.sql`.
- Fiche d'annonce en deux versions : « À vendre » (état Neuf / Occasion, négociable, garantie, reprise, essai, documents) et « À louer » (prix jour / semaine / mois, caution, kilomètres inclus, âge minimum, permis, assurance, carburant, sortie hors ville, documents du locataire, réservation). Un sélecteur apparaît si l'annonce est à vendre ET à louer.
- Caractéristiques et équipements propres à chaque type (voiture, électrique, moto, autobus, semi-remorque, remorque, transport de voitures, municipal), dans la fiche ET dans le formulaire d'annonce.
- Neuf / Occasion visible sur les cartes et filtrable ; filtres de prix et d'année ; tri ; annonces similaires ; bouton Partager.
- Visite 360° : plusieurs vues (légende « Vue 2 sur 3 », miniatures numérotées) ; la démo en montre 3.
- Mode sombre complet (Auto / Clair / Sombre, bouton dans l'en-tête sur ordinateur, choix en bas de page). La feuille `public/css/dark.css` est générée par `python3 scripts/gen-dark.py` : à relancer après toute modification des feuilles de style.
- SQL à exécuter une fois : `supabase/specs-par-type.sql` (colonne `specs`).
- Reels : plus de numérotation, ordre aléatoire à chaque ouverture (la vidéo choisie dans un espace vendeur passe en premier).
- Thème clair uniquement : plus de texte blanc sur fond clair quand le téléphone est en mode sombre. Cartes de pièces : fond rouge corrigé (conflit de nom de style). Liens Inscription / Connexion lisibles.
- Fiche d'annonce : photo d'abord (avec flèches), panneau d'infos fixe à droite sur ordinateur, barre de contact fixe (prix, WhatsApp, appel) sur téléphone.
- Fiche véhicule complète : onglets séparés Photos / Visite 360° / Essai de couleurs avec une note qui explique la différence, caractéristiques avec icônes (année, kilométrage, carburant, boîte, places, portes, couleur, cylindrée, puissance, transmission, état), équipements, documents, conditions de location, vendeur, badges (Vérifié, négociable, livraison, sans accident). Cartes : nombre de photos et badge 360°.
- Formulaire d'annonce complet : 8 sections, champs adaptés à la catégorie, jauge de complétude, aperçus des photos (véhicule et 360° séparés). Formulaire pièces et accessoires complété. SQL : `supabase/fiche-complete.sql` (déjà appliqué).
- Accueil : accessoires, pièces et services au même niveau que les véhicules dans les catégories ; tableau de bord administrateur : cartes accessoires et services.
- Mode ordinateur : bouton Connexion corrigé dans les Reels (forme normale, texte centré), barre des Reels élargie (toutes les rubriques visibles), flèches gauche/droite sur les rangées d'annonces.
- Le site s'appelle maintenant « Autiva » (logo, titre, pied de page, messages). La bande de chiffres de l'accueil est retirée.
- Bouton Connexion : bouton jaune avec le texte « Connexion » (« Mon espace » une fois connecté), bien visible sur tous les écrans ; barre de recherche gardée large.
- Reels refaits : en-tête et rubriques nets en haut (Tous, Louer, Acheter, Accessoires, Service, bouton Filtres), vidéo en dessous sans rien par-dessus, compteur « 1 / 11 », boutons Voir la fiche et WhatsApp. Filtres (type, marque) dans un panneau, repère « Vous êtes ici » avec croix pour revenir. Démo : seulement des reels avec de vraies images.
- Photos de catégories : découpe refaite (plus de granulés sur la moto, plus de halo).
- Reels : photo grande en haut (cadrée en plein, elle bouge doucement), texte dessous sans chevauchement, étiquettes visibles, en-tête compact.
- Reels en plein écran : la vidéo occupe tout l'écran (environ 790 px sur un téléphone de 844 px au lieu de 545), l'en-tête et les boutons passent par-dessus, lisibles en pastilles blanches.
- Le bouton choisi est jaune : « Tous » par défaut, puis Louer, Acheter, Autobus, Yamaha… sur toutes les lignes (reels et pages d'annonces).
- Marques par catégorie : motos, autobus, camions (tracteurs), remorques, porte-voitures, véhicules municipaux et voitures ont chacun leur liste de marques, comme les électriques. Nouvelles sections dans la page Marques. SQL des nouvelles marques : `supabase/marques-motos-bus-camions.sql` (à exécuter une fois).
- Repère « Vous êtes ici » (Acheter › Motos › Yamaha) sur les pages d'annonces et dans les reels.
- Reels : choix du type de véhicule puis de la marque ; l'onglet « Suivis » et le bouton « Suivre » sont retirés.
- Catégorie Électriques : seules les marques qui fabriquent des voitures électriques sont proposées (Tesla, BYD, Nissan, Hyundai, Kia, BMW…), avec le nombre de voitures par marque ; plus de filtre essence / diesel. Section dédiée dans la page Marques.
- Accueil plus vaste : chiffres, meilleures affaires, une rangée par type de véhicule, « Pourquoi Autiva », hero et cartes plus grands, page plus large sur grand écran.
- Petit signe électrique (éclair vert) sur l'image des voitures électriques et sur leurs annonces.
- Catégories : panneau « Toutes les catégories » avec de vraies photos (voitures, électriques, motos, autobus, semi-remorques, remorques). Transport de voitures et Municipaux gardent leurs illustrations.
- Logos des marques : 54 marques de votre infographie (page « Les marques » avec pays, rangée sur l'accueil). BYD, Scania et Yamaha n'ont pas encore de logo.
- Correctif : le tableau de bord pouvait rester vide après le déploiement (blocage connu de supabase-js lors de la lecture de la session). Le site s'affiche maintenant sans attendre Supabase.
- Délais maximum sur toutes les requêtes, avec repli sur les annonces d'exemple.
- Page de diagnostic (`#/diagnostic`) et messages d'erreur clairs.
- Showroom couleur par détourage (vendeur : masque enregistré avec l'annonce).
- Livraison avec position réelle du livreur (Supabase Realtime, carte Leaflet / OpenStreetMap).
- Reels plein écran avec rubriques Louer, Acheter, Accessoires, Service.
- Services : fil d'entreprises avec photos. Pièces et accessoires. Visite 360°, comparateur, quiz, reprise, crédit.

## Version 2
- Organisation du code par rôle, contrôle automatique, tableau de bord administrateur `/ntessa`, notes des vendeurs, logos de marques.

## Version 1
- Premier site noir et or : accueil, annonces, connexion, formulaire vendeur, feed.
