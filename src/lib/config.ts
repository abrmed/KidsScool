// Boîte de dépôt en ligne (Supabase, région Canada) : reçoit les résultats des enfants, chiffrés dans l'appareil.
// Ces deux valeurs sont publiques par conception (clé « publishable ») : sans le jeton de la famille,
// personne ne peut lire ni comprendre les résultats. Vides = synchronisation désactivée.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_CLE = process.env.NEXT_PUBLIC_SUPABASE_CLE ?? "";
export const synchroConfiguree = () => !!(SUPABASE_URL && SUPABASE_CLE);
