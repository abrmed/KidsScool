"use client";
// Envoi automatique des résultats vers l'Espace parents (sans bouton) :
// l'appareil de l'enfant dépose chaque résultat, CHIFFRÉ avec le jeton de la famille, dans une boîte en ligne ;
// l'Espace parents (n'importe quel appareil de la famille) les récupère et les déchiffre.
// La boîte ne voit qu'un identifiant de famille (empreinte du jeton) et des données illisibles.
import { SUPABASE_CLE, SUPABASE_URL, synchroConfiguree } from "./config";
import { marquerEnvoyees, modifier, type Donnees, type Resultat } from "./stockage";

const enB64 = (o: Uint8Array) => { let s = ""; o.forEach((x) => (s += String.fromCharCode(x))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const deB64 = (t: string) => { const b = t.replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(b + "=".repeat((4 - (b.length % 4)) % 4)), (c) => c.charCodeAt(0)); };
const hex = (o: ArrayBuffer) => Array.from(new Uint8Array(o), (x) => x.toString(16).padStart(2, "0")).join("");
const sha = (t: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));

async function flux(octets: Uint8Array, f: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([octets as BlobPart]).stream().pipeThrough(f)).arrayBuffer());
}

const clesCache = new Map<string, Promise<{ famille: string; cle: CryptoKey }>>();
function cles(jeton: string) {
  if (!clesCache.has(jeton)) {
    clesCache.set(jeton, (async () => ({
      famille: hex(await sha(`kidsschool/famille/${jeton}`)),
      cle: await crypto.subtle.importKey("raw", await sha(`kidsschool/cle/${jeton}`), "AES-GCM", false, ["encrypt", "decrypt"]),
    }))());
  }
  return clesCache.get(jeton)!;
}

async function chiffrer(jeton: string, r: Resultat) {
  const { cle } = await cles(jeton);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const compresse = await flux(new TextEncoder().encode(JSON.stringify(r)), new CompressionStream("deflate-raw"));
  const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, compresse as BufferSource));
  const tout = new Uint8Array(iv.length + chiffre.length);
  tout.set(iv); tout.set(chiffre, iv.length);
  return enB64(tout);
}

async function dechiffrer(jeton: string, contenu: string): Promise<Resultat | null> {
  try {
    const { cle } = await cles(jeton);
    const tout = deB64(contenu);
    const clair = await crypto.subtle.decrypt({ name: "AES-GCM", iv: tout.slice(0, 12) }, cle, tout.slice(12));
    const r = JSON.parse(new TextDecoder().decode(await flux(new Uint8Array(clair), new DecompressionStream("deflate-raw")))) as Resultat;
    return r?.id && Array.isArray(r.reponses) ? r : null;
  } catch {
    return null;
  }
}

async function rpc<T>(fonction: string, corps: object): Promise<T> {
  const rep = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fonction}`, {
    method: "POST",
    headers: { apikey: SUPABASE_CLE, "Content-Type": "application/json" },
    body: JSON.stringify(corps),
  });
  if (!rep.ok) throw new Error(`Boîte de dépôt : ${rep.status}`);
  const texte = await rep.text();
  return (texte ? JSON.parse(texte) : null) as T;
}

/** La synchronisation fonctionne sur cet appareil (site configuré + jeton de famille reçu). */
export const synchroActive = (d: Donnees | null) => !!(d?.famille && synchroConfiguree());

/** Dépose les résultats en attente de cet appareil. Renvoie le nombre déposé (0 si hors ligne). */
export async function deposerEnAttente(d: Donnees): Promise<number> {
  if (!synchroActive(d)) return 0;
  const jeton = d.famille!;
  const { famille } = await cles(jeton);
  const attente = d.resultats.filter((r) => r.envoi === "attente" && !r.importee);
  const faits: string[] = [];
  for (const r of attente) {
    try {
      await rpc("deposer", { p_famille: famille, p_id: r.id, p_contenu: await chiffrer(jeton, { ...r, envoi: "fait" }) });
      faits.push(r.id);
    } catch {
      break; // hors ligne : on réessaiera plus tard
    }
  }
  if (faits.length) marquerEnvoyees(faits);
  return faits.length;
}

/** Espace parents : récupère les nouveaux résultats déposés par les appareils des enfants. */
export async function recupererResultats(d: Donnees): Promise<number> {
  if (!synchroActive(d)) return 0;
  const jeton = d.famille!;
  const { famille } = await cles(jeton);
  const depuis = new Date(d.synchroLe ?? 0).toISOString();
  const lignes = await rpc<{ id: string; contenu: string; recu_le: string }[]>("lire", { p_famille: famille, p_apres: depuis });
  if (!lignes?.length) return 0;
  const recus = (await Promise.all(lignes.map((l) => dechiffrer(jeton, l.contenu)))).filter((r): r is Resultat => !!r);
  const dernier = Math.max(...lignes.map((l) => Date.parse(l.recu_le)));
  let ajoutes = 0;
  modifier((x) => {
    const connus = new Set(x.resultats.map((r) => r.id));
    const nouveaux = recus.filter((r) => !connus.has(r.id)).map((r) => ({ ...r, importee: true }));
    ajoutes = nouveaux.length;
    const resultats = [...x.resultats, ...nouveaux].sort((a, b) => b.fin - a.fin);
    return { ...x, resultats, synchroLe: Math.max(x.synchroLe ?? 0, dernier) };
  });
  return ajoutes;
}
