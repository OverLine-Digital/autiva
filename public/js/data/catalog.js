// Catégories et données de démonstration
// Marques : [nom, pays, groupe] — u = les plus utilisées en Afrique, c = marques chères (moins utilisées), a = autres (camions, motos, électriques)
export const BRAND_DATA = [
  ['Toyota', 'Japon', 'u'], ['Hyundai', 'Corée du Sud', 'u'], ['Nissan', 'Japon', 'u'], ['Suzuki', 'Japon', 'u'], ['Kia', 'Corée du Sud', 'u'], ['Volkswagen', 'Allemagne', 'u'], ['Renault', 'France', 'u'], ['Peugeot', 'France', 'u'], ['Citroën', 'France', 'u'],
  ['Ford', 'États-Unis', 'u'], ['Chevrolet', 'États-Unis', 'u'], ['Mercedes-Benz', 'Allemagne', 'u'], ['BMW', 'Allemagne', 'u'], ['Mitsubishi', 'Japon', 'u'], ['Isuzu', 'Japon', 'u'], ['Land Rover', 'Royaume-Uni', 'u'], ['Mazda', 'Japon', 'u'], ['Honda', 'Japon', 'u'],
  ['Fiat', 'Italie', 'u'], ['Jeep', 'États-Unis', 'u'], ['Range Rover', 'Royaume-Uni', 'u'], ['Skoda', 'République tchèque', 'u'], ['Subaru', 'Japon', 'u'], ['Daihatsu', 'Japon', 'u'], ['Opel', 'Allemagne', 'u'], ['Iveco', 'Italie', 'u'], ['Tata', 'Inde', 'u'],
  ['Lexus', 'Japon', 'c'], ['Porsche', 'Allemagne', 'c'], ['Maserati', 'Italie', 'c'], ['Ferrari', 'Italie', 'c'], ['Lamborghini', 'Italie', 'c'], ['Bentley', 'Royaume-Uni', 'c'], ['Rolls-Royce', 'Royaume-Uni', 'c'], ['Aston Martin', 'Royaume-Uni', 'c'], ['McLaren', 'Royaume-Uni', 'c'],
  ['Cadillac', 'États-Unis', 'c'], ['Lincoln', 'États-Unis', 'c'], ['Tesla', 'États-Unis', 'c'], ['Volvo', 'Suède', 'c'], ['Jaguar', 'Royaume-Uni', 'c'], ['Alfa Romeo', 'Italie', 'c'], ['Polestar', 'Suède', 'c'], ['Mini', 'Royaume-Uni', 'c'], ['Buick', 'États-Unis', 'c'],
  ['Acura', 'États-Unis', 'c'], ['Infiniti', 'Japon', 'c'], ['Genesis', 'Corée du Sud', 'c'], ['Audi', 'Allemagne', 'c'], ['Borgward', 'Allemagne', 'c'], ['Morgan', 'Royaume-Uni', 'c'], ['Lotus', 'Royaume-Uni', 'c'], ['Rimac', 'Croatie', 'c'], ['Koenigsegg', 'Suède', 'c'],
  ['BYD', 'Chine', 'a'], ['Scania', 'Suède', 'a'], ['Yamaha', 'Japon', 'a']];
export const BRANDS = BRAND_DATA.map(b => b[0]);
export const CATS = [['voiture', 'Voitures', 'car', '#e8472b'], ['electrique', 'Électriques', 'v-elec', '#0f766e'], ['moto', 'Motos', 'v-moto', '#e8472b'], ['autobus', 'Autobus', 'v-bus', '#f59e0b'], ['semi-remorque', 'Semi-remorques', 'v-semi', '#1d4ed8'], ['remorque', 'Remorques', 'v-rem', '#4b5563'], ['transport-voitures', 'Transport de voitures', 'v-porte', '#e8472b'], ['municipal', 'Municipaux', 'v-muni', '#2f7d4f']];
export const cat = s => CATS.find(c => c[0] === s) || CATS[0];
const D = (id, title, year, km, fuel, sale, rent, cat, img, color, seller, x = {}) => ({ id, title, year, km, fuel, sale, rent, cat, img, color, seller, verified: true, city: 'Brazzaville', demo: true, ...x });
export const DEMOV = [
  D('d1', 'Toyota Prado', 2022, 12000, 'diesel', 42e6, 120000, 'voiture', 'assets/prado.jpg', '#222', 'Autiva Premium'),
  D('d2', 'Mercedes-Benz C300', 2021, 28000, 'essence', 35e6, 150000, 'voiture', 'assets/merc.jpg', '#222', 'Prestige Motors'),
  D('d3', 'BMW X5', 2020, 50000, 'diesel', 48e6, 200000, 'voiture', 'assets/bmw.jpg', '#222', 'Prestige Motors'),
  D('d4', 'Land Rover Defender', 2021, 40000, 'diesel', 52e6, 250000, 'voiture', 'assets/def.jpg', '#334155', 'Autiva Premium'),
  D('d5', 'Tesla Model 3', 2023, 15000, 'electrique', 38e6, 150000, 'electrique', '', '#e8472b', 'EV Congo'),
  D('d6', 'BYD Atto 3', 2023, 9000, 'electrique', 24e6, 110000, 'electrique', '', '#1d4ed8', 'EV Congo'),
  D('d7', 'Honda CB500X', 2023, 8000, 'essence', 4.5e6, 25000, 'moto', '', '#e8472b', 'Moto Express'),
  D('d8', 'Toyota Coaster 30 places', 2020, 90000, 'diesel', 32e6, 180000, 'autobus', '', '#f59e0b', 'Transports Mfoa'),
  D('d9', 'Mercedes Actros 1845', 2019, 280000, 'diesel', 45e6, 350000, 'semi-remorque', '', '#1d4ed8', 'TransAfrica Logistics'),
  D('d10', 'Porte-voitures 8 places', 2020, 140000, 'diesel', 48e6, 380000, 'transport-voitures', '', '#e8472b', 'TransAfrica Logistics'),
  D('d11', 'Camion benne à ordures', 2020, 85000, 'diesel', 38e6, 250000, 'municipal', '', '#2f7d4f', 'Services Urbains')];
export const SHOPS = [
  { name: 'Autiva Premium', cat: 'SUV & 4x4', rating: 4.8, count: 320 },
  { name: 'Prestige Motors', cat: 'Berlines de luxe', rating: 4.7, count: 214 },
  { name: 'EV Congo', cat: 'Voitures électriques', rating: 4.9, count: 156 },
  { name: 'TransAfrica Logistics', cat: 'Camions & transport', rating: 4.6, count: 98 },
  { name: 'Moto Express', cat: 'Motos', rating: 4.5, count: 71 }];

// Exemples supplémentaires (démonstration uniquement)
DEMOV.push(
  D('d12', 'Hyundai Tucson', 2022, 27000, 'essence', 18.5e6, 70000, 'voiture', '', '#0f766e', 'Prestige Motors', { old: 22e6 }),
  D('d13', 'Kia Sportage', 2023, 9000, 'essence', 21e6, 75000, 'voiture', '', '#f59e0b', 'Autiva Premium'),
  D('d14', 'Nissan Leaf', 2021, 32000, 'electrique', 14.5e6, 80000, 'electrique', '', '#e8e4da', 'EV Congo', { old: 17e6 }),
  D('d15', 'Hyundai Ioniq 5', 2023, 12000, 'electrique', 34e6, 140000, 'electrique', '', '#9aa5b1', 'EV Congo'),
  D('d16', 'Yamaha MT-07', 2022, 14000, 'essence', 5.2e6, 30000, 'moto', '', '#1d4ed8', 'Moto Express'),
  D('d17', 'Mercedes Sprinter 18 places', 2021, 60000, 'diesel', 26e6, 150000, 'autobus', '', '#9aa5b1', 'TransAfrica Logistics'),
  D('d18', 'Remorque plateau 3 t', 2022, null, 'autre', 3.8e6, 25000, 'remorque', '', '#4b5563', 'TransAfrica Logistics'),
  D('d19', 'Scania R450', 2018, 350000, 'diesel', 40e6, 320000, 'semi-remorque', '', '#0f766e', 'TransAfrica Logistics', { old: 46e6 }));
Object.assign(DEMOV.find(v => v.id === 'd1'), { old: 46e6 });
Object.assign(DEMOV.find(v => v.id === 'd5'), { old: 42e6 });
DEMOV.forEach(v => { const s = SHOPS.find(s => s.name === v.seller); if (s) v.rating = { avg: s.rating, n: s.count } });

// Règle métier : la location est réservée aux voitures (thermiques et électriques)
export const RENT_CATS = ['voiture', 'electrique'];
DEMOV.forEach(v => { if (!RENT_CATS.includes(v.cat)) v.rent = null });

// Pièces, accessoires et services
export const PCATS = [
  ['accessoires', 'Accessoires', 'bag', 'Tapis, housses, caméras de recul…'],
  ['equipement', 'Équipement', 'gear', 'Cric, extincteur, compresseur…'],
  ['pneus-roues', 'Pneus et roues', 'tire', 'Pneus, jantes et roues'],
  ['pieces', 'Pièces détachées', 'wrench', 'Pièces de rechange : freins, batteries…']];
export const pcat = s => PCATS.find(c => c[0] === s) || PCATS[0];
const P = (id, title, cat, price, note, cond, brand, compat, seller) => ({ id, title, cat, price, note, cond, brand, compat, seller, city: 'Brazzaville', demo: true });
export const DEMOP = [
  P('p1', 'Tapis de sol universels (jeu de 4)', 'accessoires', 25000, '', 'neuf', '', 'Toutes voitures', 'AutoParts Brazza'),
  P('p2', 'Housses de sièges en cuir', 'accessoires', 60000, '', 'neuf', '', 'Berlines et SUV', 'AutoParts Brazza'),
  P('p3', 'Caméra de recul sans fil', 'accessoires', 45000, '', 'neuf', '', 'Toutes voitures', 'AutoParts Brazza'),
  P('p4', 'Support téléphone voiture', 'accessoires', 8000, '', 'neuf', '', '', 'AutoParts Brazza'),
  P('p5', 'Cric hydraulique 2 tonnes', 'equipement', 35000, '', 'neuf', '', 'Voitures et SUV', 'Garage Central'),
  P('p6', 'Extincteur 2 kg', 'equipement', 12000, '', 'neuf', '', '', 'Garage Central'),
  P('p7', 'Compresseur d\'air 12 V', 'equipement', 22000, '', 'neuf', '', '', 'Garage Central'),
  P('p8', 'Kit de dépannage (câbles, triangle, gilet)', 'equipement', 18000, '', 'neuf', '', '', 'Garage Central'),
  P('p9', 'Pneus 265/65 R17 (jeu de 4)', 'pneus-roues', 380000, '', 'neuf', 'Michelin', 'Toyota Prado, Hilux', 'Pneus Congo'),
  P('p10', 'Jantes alu 18 pouces (jeu de 4)', 'pneus-roues', 520000, '', 'occasion', '', 'SUV 5 trous', 'Pneus Congo'),
  P('p11', 'Pneu moto 120/80-17', 'pneus-roues', 45000, '', 'neuf', '', 'Motos', 'Pneus Congo'),
  P('p12', 'Plaquettes de frein avant', 'pieces', 38000, '', 'neuf', '', 'Toyota Prado', 'AutoParts Brazza'),
  P('p13', 'Batterie 12 V 70 Ah', 'pieces', 85000, '', 'neuf', '', 'Voitures essence et diesel', 'AutoParts Brazza'),
  P('p14', 'Amortisseurs avant (paire)', 'pieces', 120000, '', 'neuf', '', 'SUV 4x4', 'AutoParts Brazza'),
  P('p15', 'Filtre à huile', 'pieces', 6000, '', 'neuf', '', 'Universel', 'AutoParts Brazza')];

// Entreprises de services (garages, lavage, dépannage…)
export const SVCTAGS = ['Mécanique', 'Carrosserie', 'Lavage', 'Dépannage', 'Pneus', 'Électricité auto', 'Inspection', 'Climatisation'];
const SV = (id, name, tags, desc, rating) => ({ id, name, tags, desc, city: 'Brazzaville', phone: '', photos: [], verified: true, sponsored: true, rating, demo: true });
export const DEMOS = [
  SV('s1', 'Garage Central', ['Mécanique', 'Inspection', 'Climatisation'], 'Entretien complet, vidange, diagnostic électronique et contrôle avant achat. Toutes marques.', { avg: 4.8, n: 210 }),
  SV('s2', 'Lavage Express', ['Lavage'], 'Lavage intérieur et extérieur, au centre ou à domicile. Résultat soigné.', { avg: 4.6, n: 134 }),
  SV('s3', 'Pneus Congo', ['Pneus', 'Mécanique'], 'Vente et pose de pneus, équilibrage et géométrie. Devis gratuit.', { avg: 4.7, n: 98 }),
  SV('s4', 'Dépannage Brazza 24/7', ['Dépannage'], 'Remorquage et dépannage de jour comme de nuit à Brazzaville.', { avg: 4.5, n: 76 }),
  SV('s5', 'Carrosserie Moderne', ['Carrosserie'], 'Réparation de carrosserie, peinture et débosselage après accident.', { avg: 4.7, n: 59 }),
  SV('s6', 'Auto Électrique Plus', ['Électricité auto', 'Climatisation'], 'Batteries, alternateurs, démarreurs, diagnostic et recharge de climatisation.', { avg: 4.6, n: 41 })];

// Détails de démonstration : visite 360° de l'intérieur, places, autonomie
[['d1', 7], ['d2', 5], ['d3', 5], ['d4', 5], ['d5', 5], ['d6', 5], ['d12', 5], ['d13', 5], ['d14', 5], ['d15', 5]].forEach(([id, s]) => { const v = DEMOV.find(x => x.id === id); if (v) v.seats = s });
[['d5', 500, 60], ['d6', 420, 60], ['d14', 270, 40], ['d15', 450, 77]].forEach(([id, r, b]) => { const v = DEMOV.find(x => x.id === id); if (v) { v.range = r; v.battery = b } });
['d1', 'd2', 'd3', 'd4'].forEach(id => { const v = DEMOV.find(x => x.id === id); if (v) v.int = ['assets/interior.jpg'] });

// Showroom couleur préparé par le vendeur (masque de la carrosserie)
[['d1', 'assets/mask-prado.png'], ['d2', 'assets/mask-merc.png'], ['d3', 'assets/mask-bmw.png'], ['d4', 'assets/mask-def.png']].forEach(([id, m]) => { const v = DEMOV.find(x => x.id === id); if (v) v.mask = m });

// Photos des catégories (Transport de voitures et Municipaux gardent leurs illustrations)
export const CATIMG = { 'voiture': 'assets/cat-voiture.png', 'electrique': 'assets/cat-electrique.png', 'moto': 'assets/cat-moto.png', 'autobus': 'assets/cat-autobus.png', 'semi-remorque': 'assets/cat-semi.png', 'remorque': 'assets/cat-remorque.png' };

// Marques qui proposent des voitures électriques (affichées quand on ouvre la catégorie Électriques)
export const EV_BRANDS = ['Tesla', 'BYD', 'Polestar', 'Rimac', 'Nissan', 'Hyundai', 'Kia', 'BMW', 'Mercedes-Benz', 'Volkswagen', 'Renault', 'Peugeot', 'Audi', 'Porsche', 'Volvo', 'Jaguar', 'Mini', 'Lotus', 'Genesis', 'Ford', 'Chevrolet', 'Cadillac', 'Lexus', 'Mazda', 'Fiat', 'Citroën', 'Opel', 'Skoda'];

// Marques proposées dans chaque catégorie (quand on ouvre une catégorie, seules ces marques s'affichent)
export const CAT_BRANDS = {
  'voiture': BRAND_DATA.filter(b => b[2] === 'u' || b[2] === 'c').map(b => b[0]),
  'electrique': EV_BRANDS,
  'moto': ['Yamaha', 'Honda', 'Suzuki', 'Kawasaki', 'Bajaj', 'TVS', 'KTM', 'Ducati', 'Harley-Davidson', 'Triumph', 'Royal Enfield', 'BMW', 'Piaggio'],
  'autobus': ['Toyota', 'Mercedes-Benz', 'Yutong', 'King Long', 'Higer', 'Golden Dragon', 'Hyundai', 'Isuzu', 'Iveco', 'Scania', 'Volvo', 'MAN', 'Tata', 'Ashok Leyland', 'Marcopolo', 'Zhongtong'],
  'semi-remorque': ['Mercedes-Benz', 'Scania', 'Volvo', 'MAN', 'DAF', 'Iveco', 'Renault Trucks', 'Sinotruk', 'Shacman', 'FAW', 'Dongfeng', 'Isuzu', 'Hino', 'Tata', 'Mack', 'Freightliner', 'Ashok Leyland', 'Foton'],
  'remorque': ['Schmitz Cargobull', 'Krone', 'Kögel', 'Fruehauf', 'Trailor', 'Wielton', 'CIMC', 'Faymonville', 'Fliegl'],
  'transport-voitures': ['Lohr', 'Rolfo', 'Cottrell', 'Kässbohrer', 'Mercedes-Benz', 'Scania', 'Volvo', 'MAN', 'Iveco', 'Isuzu', 'DAF', 'Renault Trucks'],
  'municipal': ['Isuzu', 'Mercedes-Benz', 'Renault Trucks', 'Volvo', 'Scania', 'Iveco', 'MAN', 'Faun', 'Dennis Eagle', 'Bucher Municipal', 'Rosenbauer', 'Mitsubishi Fuso', 'Hino', 'Toyota']
};
export const CAT_BRAND_TITLES = {
  'voiture': ['Marques de voitures', 'Choisissez une marque pour ne voir que ses voitures.'],
  'electrique': ['Marques de voitures électriques', 'Choisissez une marque : seules les voitures électriques s\'affichent.'],
  'moto': ['Marques de motos', 'Choisissez une marque pour ne voir que ses motos.'],
  'autobus': ['Marques d\'autobus', 'Choisissez une marque pour ne voir que ses autobus et minibus.'],
  'semi-remorque': ['Marques de camions (tracteurs)', 'Choisissez une marque pour ne voir que ses semi-remorques.'],
  'remorque': ['Marques de remorques', 'Choisissez une marque pour ne voir que ses remorques.'],
  'transport-voitures': ['Marques de porte-voitures et de camions', 'Choisissez une marque pour ne voir que ses véhicules de transport de voitures.'],
  'municipal': ['Marques de véhicules municipaux', 'Choisissez une marque pour ne voir que ses véhicules municipaux.']
};

// Équipements et documents d'une annonce (clé, libellé, icône)
export const OPTIONS = [['clim', 'Climatisation', 'snow'], ['gps', 'GPS', 'nav'], ['camera', 'Caméra de recul', 'camera'], ['cuir', 'Sièges en cuir', 'sofa'], ['bluetooth', 'Bluetooth / USB', 'bt'], ['toit', 'Toit ouvrant', 'sun'], ['jantes', 'Jantes alu', 'tire'], ['regulateur', 'Régulateur de vitesse', 'cruise'], ['cle', 'Démarrage sans clé', 'key'], ['abs', 'ABS et airbags', 'shield'], ['recharge', 'Recharge rapide (électrique)', 'plug']];
export const DOCS = [['carte_grise', 'Carte grise', 'doc'], ['visite', 'Visite technique à jour', 'shield'], ['assurance', 'Assurance en cours', 'shield'], ['vignette', 'Vignette payée', 'doc'], ['facture', 'Facture ou certificat de vente', 'doc']];
export const DRIVES = { traction: 'Traction avant', propulsion: 'Propulsion arrière', '4x4': '4x4 / intégrale' };
export const TRANS = { auto: 'Automatique', manuelle: 'Manuelle' };

// Détails de démonstration (exemples) : fiche complète
const D1 = (id, o) => { const v = DEMOV.find(x => x.id === id); if (v) Object.assign(v, o) };
const OPT_FULL = ['clim', 'gps', 'camera', 'cuir', 'bluetooth', 'jantes', 'regulateur', 'abs', 'cle'];
const DOC_FULL = ['carte_grise', 'visite', 'assurance', 'vignette'];
D1('d1', { cond: 'occasion', trans: 'auto', colorName: 'Noir', doors: 5, seats: 7, cc: 2755, hp: 204, drive: '4x4', opts: OPT_FULL, docs: DOC_FULL, nego: true, deliv: true, accfree: true, phone: '+242 06 000 00 00', rdep: 300000, rkm: 150, rdrv: false });
D1('d2', { cond: 'occasion', trans: 'auto', colorName: 'Noir', doors: 4, seats: 5, cc: 1991, hp: 258, drive: 'propulsion', opts: ['clim', 'gps', 'camera', 'cuir', 'bluetooth', 'toit', 'abs'], docs: DOC_FULL, nego: true, deliv: true, accfree: true, phone: '+242 06 000 00 00', rdep: 400000, rkm: 150, rdrv: true });
D1('d3', { cond: 'occasion', trans: 'auto', colorName: 'Gris foncé', doors: 5, seats: 5, cc: 2993, hp: 265, drive: '4x4', opts: OPT_FULL, docs: DOC_FULL, nego: false, deliv: true, accfree: true, phone: '+242 06 000 00 00', rdep: 500000, rkm: 200, rdrv: false });
D1('d4', { cond: 'occasion', trans: 'auto', colorName: 'Gris et noir', doors: 5, seats: 5, cc: 2996, hp: 300, drive: '4x4', opts: ['clim', 'gps', 'camera', 'bluetooth', 'jantes', 'abs'], docs: DOC_FULL, nego: true, deliv: false, accfree: true, phone: '+242 06 000 00 00', rdep: 600000, rkm: 200, rdrv: false });
D1('d5', { cond: 'occasion', trans: 'auto', colorName: 'Rouge', doors: 4, seats: 5, hp: 283, drive: 'propulsion', opts: ['clim', 'gps', 'camera', 'bluetooth', 'recharge', 'abs'], docs: DOC_FULL, nego: true, deliv: true, accfree: true, phone: '+242 06 000 00 00', rdep: 400000, rkm: 200, rdrv: false });
D1('d6', { cond: 'occasion', trans: 'auto', colorName: 'Bleu', doors: 5, seats: 5, hp: 204, drive: 'traction', opts: ['clim', 'gps', 'camera', 'bluetooth', 'recharge', 'abs'], docs: DOC_FULL, nego: false, deliv: true, accfree: true, phone: '+242 06 000 00 00', rdep: 300000, rkm: 200, rdrv: false });
DEMOV.forEach(v => { if (!v.docs) Object.assign(v, { cond: v.km < 1 ? 'neuf' : 'occasion', trans: v.cat === 'moto' ? 'manuelle' : 'auto', colorName: v.colorName || 'Selon photo', docs: ['carte_grise', 'assurance'], opts: [], nego: true, deliv: false, phone: '+242 06 000 00 00', accfree: true }); if (v.cat === 'voiture' || v.cat === 'electrique') { v.rdep = v.rdep ?? 300000; v.rkm = v.rkm ?? 150 } });

D1('d1', { desc: "Prado 7 places en très bon état, entretien régulier chez le concessionnaire. Intérieur propre, climatisation à deux zones, caméra de recul et GPS. Livraison possible à Brazzaville. Visite et essai sur rendez-vous.", imgs: ['assets/prado.jpg', 'assets/prado-large.jpg'] });
D1('d2', { desc: "Classe C 300 essence, boîte automatique, intérieur cuir. Un seul propriétaire. Contrôle technique à jour. Essai possible." });
D1('d3', { desc: "BMW X5 diesel 4x4, pack confort, toit ouvrant. Entretien complet, factures disponibles." });
D1('d4', { desc: "Land Rover Defender 110, parfait pour la route et la piste. Pneus récents, aucun défaut mécanique." });
D1('d5', { desc: "Tesla Model 3, recharge rapide, autonomie annoncée 500 km. Batterie en excellent état." });
D1('d6', { desc: "BYD Atto 3, SUV électrique familial, très économique à l'usage." });

// ===== Informations propres à chaque type de véhicule : [clé, libellé, icône, type, options] =====
export const CATSPEC = {
  moto: [['type', 'Type de moto', 'tag', 'select', { sport: 'Sportive', routiere: 'Routière', trail: 'Trail / aventure', cross: 'Cross / enduro', scooter: 'Scooter', cruiser: 'Custom / cruiser', tricycle: 'Tricycle / moto-taxi' }], ['start', 'Démarrage', 'key', 'select', { electrique: 'Électrique', kick: 'Kick (pédale)', both: 'Électrique et kick' }], ['abs', 'ABS', 'shield', 'bool'], ['weight', 'Poids (kg)', 'bars', 'number']],
  autobus: [['kind', 'Type de bus', 'tag', 'select', { minibus: 'Minibus', midibus: 'Midibus', autocar: 'Autocar', urbain: 'Bus urbain' }], ['standing', 'Places debout', 'user', 'number'], ['length_m', 'Longueur (m)', 'ruler', 'number'], ['clim', 'Climatisation', 'snow', 'bool'], ['luggage', 'Soute à bagages', 'box', 'bool'], ['belts', 'Ceintures de sécurité', 'shield', 'bool']],
  'semi-remorque': [['axles', 'Configuration', 'gear', 'select', { '4x2': '4x2', '6x2': '6x2', '6x4': '6x4', '8x4': '8x4' }], ['ptac_t', 'PTRA / PTAC (tonnes)', 'bars', 'number'], ['cab', 'Cabine', 'sofa', 'select', { jour: 'Cabine jour', couchette: 'Cabine couchette' }], ['euro', 'Norme Euro', 'shield', 'select', { euro3: 'Euro 3', euro4: 'Euro 4', euro5: 'Euro 5', euro6: 'Euro 6' }], ['retarder', 'Ralentisseur', 'gear', 'bool']],
  remorque: [['kind', 'Type de remorque', 'tag', 'select', { plateau: 'Plateau', baches: 'Bâchée', citerne: 'Citerne', frigo: 'Frigorifique', benne: 'Benne', conteneur: 'Porte-conteneur', surbaissee: 'Surbaissée' }], ['payload_t', 'Charge utile (tonnes)', 'bars', 'number'], ['length_m', 'Longueur (m)', 'ruler', 'number'], ['width_m', 'Largeur (m)', 'ruler', 'number'], ['axles', 'Nombre d\'essieux', 'gear', 'number'], ['ptac_t', 'PTAC (tonnes)', 'bars', 'number'], ['brakes', 'Freins', 'shield', 'select', { air: 'À air', hydraulique: 'Hydrauliques' }]],
  'transport-voitures': [['capacity', 'Voitures transportées', 'car', 'number'], ['decks', 'Plateaux', 'box', 'select', { 1: '1 plateau', 2: '2 étages', 3: '3 étages' }], ['kind', 'Type', 'tag', 'select', { camion: 'Camion porte-voitures', remorque: 'Remorque porte-voitures' }], ['length_m', 'Longueur (m)', 'ruler', 'number'], ['ptac_t', 'PTAC (tonnes)', 'bars', 'number'], ['winch', 'Treuil et rampes', 'gear', 'bool']],
  municipal: [['kind', 'Type de véhicule', 'tag', 'select', { benne: 'Benne à ordures', balayeuse: 'Balayeuse', citerne: 'Citerne (eau / vidange)', pompier: 'Incendie / secours', nacelle: 'Nacelle / élévateur', pelle: 'Chargeuse / tractopelle', autre: 'Autre' }], ['capacity', 'Capacité (m³ ou litres)', 'box', 'text'], ['ptac_t', 'PTAC (tonnes)', 'bars', 'number'], ['hours', 'Heures de fonctionnement', 'clock', 'number']]
};
// Champs communs : à quelles catégories ils s'appliquent
export const BASEF = { km: ['voiture', 'electrique', 'moto', 'autobus', 'semi-remorque', 'transport-voitures', 'municipal'], fuel: ['voiture', 'electrique', 'moto', 'autobus', 'semi-remorque', 'transport-voitures', 'municipal'], tr: ['voiture', 'electrique', 'moto', 'autobus', 'semi-remorque', 'transport-voitures', 'municipal'], seats: ['voiture', 'electrique', 'moto', 'autobus'], doors: ['voiture', 'electrique'], cc: ['voiture', 'moto', 'autobus', 'semi-remorque', 'transport-voitures', 'municipal'], hp: ['voiture', 'electrique', 'moto', 'autobus', 'semi-remorque', 'transport-voitures', 'municipal'], drive: ['voiture', 'electrique'], ev: ['electrique'], color: ['voiture', 'electrique', 'moto', 'autobus', 'semi-remorque', 'remorque', 'transport-voitures', 'municipal'] };
export const OPTIONS_MORE = [['abs_moto', 'ABS', 'shield'], ['topcase', 'Top-case / valises', 'box'], ['bequille', 'Béquille centrale', 'gear'], ['chauffantes', 'Poignées chauffantes', 'sun'], ['wifi', 'Wi-Fi à bord', 'bt'], ['usb', 'Prises USB', 'plug'], ['tv', 'Écrans / vidéo', 'camera'], ['couchette', 'Couchette', 'sofa'], ['frigo', 'Mini-frigo', 'snow'], ['baches', 'Bâche', 'box'], ['rampes', 'Rampes de chargement', 'ruler'], ['feux_led', 'Feux LED', 'sun'], ['treuil', 'Treuil', 'gear'], ['gyro', 'Gyrophare', 'sun'], ['pompe', 'Pompe / citerne', 'fuel'], ['roue_secours', 'Roue de secours', 'tire']];
export const ALL_OPTS = [...OPTIONS, ...OPTIONS_MORE];
const pick = ks => ks.map(k => ALL_OPTS.find(o => o[0] === k)).filter(Boolean);
const CAROPT = ['clim', 'gps', 'camera', 'cuir', 'bluetooth', 'toit', 'jantes', 'regulateur', 'cle', 'abs'];
export const OPT_BY_CAT = { voiture: pick(CAROPT), electrique: pick([...CAROPT, 'recharge']), moto: pick(['abs_moto', 'gps', 'bluetooth', 'topcase', 'bequille', 'chauffantes', 'cle']), autobus: pick(['clim', 'wifi', 'usb', 'tv', 'camera', 'gps', 'abs', 'bluetooth']), 'semi-remorque': pick(['clim', 'couchette', 'frigo', 'gps', 'camera', 'abs', 'bluetooth', 'regulateur']), remorque: pick(['baches', 'rampes', 'feux_led', 'treuil', 'abs', 'roue_secours']), 'transport-voitures': pick(['rampes', 'treuil', 'feux_led', 'gps', 'abs', 'camera']), municipal: pick(['gyro', 'pompe', 'clim', 'camera', 'gps', 'feux_led']) };
export const RENT_DOCS = [['permis', 'Permis de conduire valide', 'key'], ['identite', 'Pièce d\'identité (CNI ou passeport)', 'doc'], ['domicile', 'Justificatif de domicile', 'doc'], ['caution', 'Caution versée à la remise', 'money']];
export const FUEL_POLICY = { plein: 'Plein fait, à rendre plein', locataire: 'Carburant à la charge du locataire', inclus: 'Carburant inclus' };

// ===== Démonstration : détails par type, conditions de vente et de location, 3 vues 360° =====
const SALE = (o = {}) => ({ warranty_m: 6, tradein: true, testdrive: true, ...o });
const RENT = (o = {}) => ({ week: null, month: null, extra_km: 500, min_age: 25, license_years: 3, insurance: true, fuel: 'plein', out_of_town: true, min_days: 1, driver_fee: 25000, deliver_fee: 15000, docs: ['permis', 'identite', 'domicile'], ...o });
const INT3 = ['assets/interior.jpg', 'assets/interior-2.jpg', 'assets/interior-3.jpg'];
['d1', 'd2', 'd3', 'd4'].forEach(id => D1(id, { int: INT3 }));
D1('d1', { specs: { sale: SALE({ warranty_m: 6 }), rent: RENT({ week: 700000, month: 2400000 }) } });
D1('d2', { specs: { sale: SALE({ warranty_m: 3 }), rent: RENT({ week: 850000, month: 3000000, driver_fee: 30000 }) } });
D1('d3', { specs: { sale: SALE({ testdrive: true, tradein: false }), rent: RENT({ week: 1000000, month: 3600000, min_age: 28, license_years: 5 }) } });
D1('d4', { specs: { sale: SALE({ warranty_m: 0 }), rent: RENT({ week: 1150000, month: 4000000, out_of_town: false, min_age: 28 }) } });
D1('d5', { specs: { sale: SALE({ warranty_m: 12 }), rent: RENT({ week: 800000, month: 2800000, out_of_town: false }) } });
D1('d6', { specs: { sale: SALE({ warranty_m: 12 }), rent: RENT({ week: 600000, month: 2000000, out_of_town: false }) } });
D1('d12', { specs: { sale: SALE(), rent: RENT({ week: 500000, month: 1800000 }) } }); D1('d13', { specs: { sale: SALE(), rent: RENT({ week: 480000, month: 1700000 }) } });
D1('d14', { specs: { sale: SALE(), rent: RENT({ week: 520000, month: 1900000, out_of_town: false }) } }); D1('d15', { specs: { sale: SALE({ warranty_m: 12 }), rent: RENT({ week: 700000, month: 2500000, out_of_town: false }) } });
D1('d7', { cond: 'occasion', cc: 471, hp: 47, seats: 2, specs: { type: 'trail', start: 'electrique', abs: true, weight: 197, sale: SALE({ warranty_m: 3 }) }, opts: ['abs_moto', 'gps', 'topcase'] });
D1('d16', { cond: 'neuf', km: 0, cc: 689, hp: 74, seats: 2, specs: { type: 'routiere', start: 'electrique', abs: true, weight: 184, sale: SALE({ warranty_m: 24, tradein: true }) }, opts: ['abs_moto', 'bluetooth'] });
D1('d8', { seats: 30, cc: 4000, hp: 150, specs: { kind: 'minibus', standing: 0, length_m: 6.9, clim: true, luggage: true, belts: true, sale: SALE() }, opts: ['clim', 'usb', 'camera'] });
D1('d17', { seats: 18, cc: 2143, hp: 163, specs: { kind: 'minibus', standing: 0, length_m: 6, clim: true, luggage: false, belts: true, sale: SALE() }, opts: ['clim', 'usb'] });
D1('d9', { cc: 12809, hp: 450, specs: { axles: '4x2', ptac_t: 18, cab: 'couchette', euro: 'euro5', retarder: true, sale: SALE({ warranty_m: 0 }) }, opts: ['clim', 'couchette', 'gps', 'regulateur'] });
D1('d19', { cc: 12742, hp: 450, specs: { axles: '4x2', ptac_t: 18, cab: 'couchette', euro: 'euro5', retarder: true, sale: SALE({ warranty_m: 0 }) }, opts: ['clim', 'couchette', 'gps'] });
D1('d10', { specs: { capacity: 8, decks: 2, kind: 'camion', length_m: 18, ptac_t: 40, winch: true, sale: SALE({ warranty_m: 0 }) }, opts: ['rampes', 'treuil', 'feux_led'] });
D1('d11', { specs: { kind: 'benne', capacity: '16 m³', ptac_t: 18, hours: 6500, sale: SALE({ warranty_m: 0 }) }, opts: ['gyro', 'camera'] });
D1('d18', { cond: 'neuf', specs: { kind: 'plateau', payload_t: 3, length_m: 6, width_m: 2.2, axles: 2, ptac_t: 3.5, brakes: 'hydraulique', sale: SALE({ warranty_m: 12, tradein: false }) }, opts: ['feux_led', 'rampes'] });

// ===== Démonstration : pays et villes (les locations et les services sont filtrés par pays) =====
DEMOV.forEach(v => { v.country = v.country || 'CG' });
const CL = (id, nid, o) => { const v = DEMOV.find(x => x.id === id); if (v) DEMOV.push({ ...JSON.parse(JSON.stringify(v)), id: nid, ...o }) };
CL('d1', 'd1hk', { country: 'CN', city: 'Hong Kong', seller: 'HK Auto Export', rent: null, sale: 38500000, old: null, nego: true, deliv: true, phone: '+852 000 000 00', desc: "Prado 2022 situé à Hong Kong (Chine). Expédition internationale possible vers l'Afrique centrale. Renseignez-vous sur les frais de transport et de dédouanement avant l'achat.", specs: { sale: { warranty_m: 0, tradein: false, testdrive: false } }, int: [] });
CL('d2', 'd2dla', { country: 'CM', city: 'Douala', seller: 'Douala Premium Cars', sale: null, old: null, phone: '+237 600 000 000', desc: "Mercedes Classe C à louer à Douala, avec ou sans chauffeur. Livraison à l'aéroport possible." });
CL('d3', 'd3yde', { country: 'CM', city: 'Yaoundé', seller: 'Yaoundé Prestige Location', sale: null, old: null, phone: '+237 600 000 000', desc: "BMW X5 à louer à Yaoundé pour vos déplacements professionnels et événements." });
CL('d4', 'd4lad', { country: 'AO', city: 'Luanda', seller: 'Luanda Rent a Car', sale: null, old: null, phone: '+244 900 000 000', desc: "Land Rover Defender à louer à Luanda." });
CL('d1', 'd1pn', { country: 'CG', city: 'Pointe-Noire', seller: 'Pointe-Noire Location', sale: null, old: null, phone: '+242 06 000 00 00', desc: "Toyota Prado à louer à Pointe-Noire, idéale pour la route et la piste." });
// Services : zone desservie et informations pratiques
const SI = (o = {}) => ({ hours: 'Lun-Sam : 8h-18h', home: false, emergency: false, payments: ['Espèces', 'Mobile Money'], quote: true, years: 5, langs: ['Français'], price: '', warranty: '', ...o });
const S1 = (id, o) => { const s = DEMOS.find(x => x.id === id); if (s) Object.assign(s, o) };
DEMOS.forEach(s => { s.country = s.country || 'CG'; s.areas = s.areas || [s.city]; s.info = s.info || SI() });
S1('s1', { areas: ['Brazzaville', 'Pointe-Noire'], info: SI({ years: 12, langs: ['Français', 'Lingala'], price: 'Diagnostic à partir de 10 000 FCFA', warranty: '30 jours sur les réparations', payments: ['Espèces', 'Mobile Money', 'Carte bancaire'] }) });
S1('s2', { info: SI({ hours: 'Tous les jours : 7h-19h', home: true, price: 'Lavage complet à partir de 5 000 FCFA', quote: false, years: 4, langs: ['Français', 'Lingala'] }) });
S1('s3', { areas: ['Brazzaville', 'Pointe-Noire'], info: SI({ price: 'Pose et équilibrage à partir de 2 500 FCFA / pneu', warranty: 'Garantie fabricant selon la marque', years: 9 }) });
S1('s4', { areas: ['Brazzaville', 'Oyo'], info: SI({ hours: '24h/24, 7j/7', home: true, emergency: true, price: 'Déplacement à partir de 20 000 FCFA', quote: true, years: 7, langs: ['Français', 'Lingala'] }) });
S1('s5', { info: SI({ price: 'Devis gratuit après examen du véhicule', warranty: '6 mois sur la peinture', years: 15, payments: ['Espèces', 'Mobile Money', 'Virement'] }) });
S1('s6', { info: SI({ price: 'Diagnostic batterie à partir de 15 000 FCFA', years: 3, langs: ['Français', 'Anglais'], payments: ['Espèces', 'Mobile Money', 'Carte bancaire'] }) });
const NS = (o) => DEMOS.push({ rating: { avg: 4.6, n: 48 }, verified: true, sponsored: false, photos: [], phone: '', demo: true, ...o });
NS({ id: 's7', name: 'Garage Akwa Auto', tags: ['Mécanique', 'Inspection'], desc: "Mécanique générale et contrôle avant achat, toutes marques, à Douala-Akwa.", country: 'CM', city: 'Douala', areas: ['Douala'], info: SI({ hours: 'Lun-Sam : 7h30-18h', years: 10, price: 'Diagnostic à partir de 10 000 FCFA', langs: ['Français', 'Anglais'], payments: ['Espèces', 'Mobile Money', 'Carte bancaire'] }) });
NS({ id: 's8', name: 'Lavage Express Douala', tags: ['Lavage'], desc: "Lavage intérieur et extérieur, à domicile ou sur place.", country: 'CM', city: 'Douala', areas: ['Douala', 'Limbé'], info: SI({ hours: 'Tous les jours : 7h-19h', home: true, price: 'À partir de 5 000 FCFA', quote: false, years: 3, langs: ['Français', 'Anglais'] }) });
NS({ id: 's9', name: 'Dépannage Yaoundé 24/7', tags: ['Dépannage'], desc: "Remorquage et dépannage d'urgence à Yaoundé et alentours.", country: 'CM', city: 'Yaoundé', areas: ['Yaoundé', 'Douala'], info: SI({ hours: '24h/24, 7j/7', home: true, emergency: true, price: 'Déplacement à partir de 20 000 FCFA', years: 6 }) });
NS({ id: 's10', name: 'Oficina Central Luanda', tags: ['Mécanique', 'Carrosserie'], desc: "Mécanique et carrosserie à Luanda.", country: 'AO', city: 'Luanda', areas: ['Luanda'], info: SI({ langs: ['Portugais', 'Français'], years: 8 }) });

// ===== Démonstration : couleurs réellement proposées par le vendeur (photos de chaque couleur) =====
const SPC = (id, o) => { const v = DEMOV.find(x => x.id === id); if (v) v.specs = { ...(v.specs || {}), ...o } };
SPC('d1', { colors: [{ name: 'Noir', hex: '#111827', available: true, photos: ['assets/prado.jpg', 'assets/prado-large.jpg'] }, { name: 'Rouge', hex: '#c81e2d', available: true, delta: 300000, photos: ['assets/prado-rouge.jpg'] }] });
SPC('d2', { colors: [{ name: 'Noir', hex: '#111827', available: true, photos: ['assets/merc.jpg'] }, { name: 'Bleu', hex: '#1e55cd', available: true, delta: 200000, photos: ['assets/merc-bleu.jpg'] }, { name: 'Argent', hex: '#b2b8c0', available: false, photos: ['assets/merc-argent.jpg'] }] });
SPC('d3', { colors: [{ name: 'Gris foncé', hex: '#3b4048', available: true, photos: ['assets/bmw.jpg'] }, { name: 'Rouge', hex: '#c81e2d', available: true, delta: 250000, photos: ['assets/bmw-rouge.jpg'] }] });
SPC('d4', { colors: [{ name: 'Gris', hex: '#6b7280', available: true, photos: ['assets/def.jpg'] }, { name: 'Vert', hex: '#247648', available: true, photos: ['assets/def-vert.jpg'] }, { name: 'Blanc', hex: '#eef0f2', available: true, delta: 150000, photos: ['assets/def-blanc.jpg'] }] });
