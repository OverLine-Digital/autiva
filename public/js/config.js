// Configuration publique : la clé "publishable" peut être visible, la sécurité repose sur les règles RLS de Supabase.
export const SUPABASE_URL = "https://nluontzrjlpugnedtbpm.supabase.co";
export const SUPABASE_KEY = "sb_publishable_cs16fsfwf7PGGN5HLC142g_Gkqy38Sn";
export const WHATSAPP = "242060000000"; // votre numéro avec l'indicatif, sans le +
// true : affiche des annonces d'exemple tant que la base est vide. Mettre false en production.
export const DEMO = true;
// Adresse privée du tableau de bord administrateur : https://votre-site/ntessa (ou #/ntessa).
// Ce n'est qu'une porte discrète : la vraie protection est le rôle administrateur + les règles Supabase.
// Choisissez une valeur peu devinable si vous le souhaitez (minuscules, chiffres, tirets).
export const ADMIN_PATH = "ntessa";
