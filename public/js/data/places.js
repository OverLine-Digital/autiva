// Pays et villes (liste de départ : Afrique centrale et de l'Ouest, puis le reste du monde)
export const COUNTRIES = [
  ['CG', 'République du Congo', ['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Nkayi', 'Owando', 'Ouesso', 'Oyo', 'Impfondo']],
  ['CD', 'RD Congo', ['Kinshasa', 'Lubumbashi', 'Goma', 'Matadi', 'Kisangani', 'Mbuji-Mayi', 'Kolwezi', 'Bukavu']],
  ['CM', 'Cameroun', ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda', 'Maroua', 'Ngaoundéré', 'Kribi', 'Limbé']],
  ['GA', 'Gabon', ['Libreville', 'Port-Gentil', 'Franceville', 'Oyem']],
  ['AO', 'Angola', ['Luanda', 'Cabinda', 'Huambo', 'Lobito', 'Benguela']],
  ['TD', 'Tchad', ['N\'Djamena', 'Moundou']], ['CF', 'Centrafrique', ['Bangui']], ['GQ', 'Guinée équatoriale', ['Malabo', 'Bata']],
  ['NG', 'Nigeria', ['Lagos', 'Abuja', 'Port Harcourt', 'Kano']], ['GH', 'Ghana', ['Accra', 'Kumasi']],
  ['CI', 'Côte d\'Ivoire', ['Abidjan', 'Yamoussoukro', 'Bouaké']], ['SN', 'Sénégal', ['Dakar', 'Thiès']], ['ML', 'Mali', ['Bamako']],
  ['BJ', 'Bénin', ['Cotonou', 'Porto-Novo']], ['TG', 'Togo', ['Lomé']], ['BF', 'Burkina Faso', ['Ouagadougou']], ['NE', 'Niger', ['Niamey']], ['GN', 'Guinée', ['Conakry']],
  ['MA', 'Maroc', ['Casablanca', 'Rabat', 'Tanger', 'Marrakech']], ['DZ', 'Algérie', ['Alger', 'Oran']], ['TN', 'Tunisie', ['Tunis', 'Sfax']], ['EG', 'Égypte', ['Le Caire', 'Alexandrie']],
  ['KE', 'Kenya', ['Nairobi', 'Mombasa']], ['TZ', 'Tanzanie', ['Dar es Salaam']], ['ZA', 'Afrique du Sud', ['Johannesburg', 'Le Cap', 'Durban']], ['RW', 'Rwanda', ['Kigali']],
  ['FR', 'France', ['Paris', 'Marseille', 'Lyon', 'Lille']], ['BE', 'Belgique', ['Bruxelles', 'Anvers']], ['DE', 'Allemagne', ['Berlin', 'Hambourg', 'Munich']], ['GB', 'Royaume-Uni', ['Londres', 'Manchester']],
  ['US', 'États-Unis', ['New York', 'Miami', 'Houston']], ['CA', 'Canada', ['Montréal', 'Toronto']],
  ['AE', 'Émirats arabes unis', ['Dubaï', 'Abou Dabi', 'Charjah']], ['TR', 'Turquie', ['Istanbul']], ['IN', 'Inde', ['Mumbai', 'New Delhi']],
  ['CN', 'Chine', ['Hong Kong', 'Shenzhen', 'Canton', 'Shanghai', 'Pékin']], ['JP', 'Japon', ['Tokyo', 'Osaka', 'Yokohama']], ['KR', 'Corée du Sud', ['Séoul', 'Busan']]
].map(([c, n, cities]) => ({ c, n, cities }));
export const country = c => COUNTRIES.find(x => x.c === c) || { c: c || '', n: c || 'Pays', cities: [] };
export const countryName = c => country(c).n;
export const flag = c => /^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0))) : '';
export const normTxt = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const cityOf = (c, name) => country(c).cities.find(x => normTxt(x) === normTxt(name)) || name;
