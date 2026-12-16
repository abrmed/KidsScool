"use client";
// « Scanner le cahier » : photo prise avec le téléphone → texte lu DANS le téléphone (Tesseract, aucun envoi) → examen proposé.
import { useRef, useState } from "react";
import { genererQuestions, nettoyerTexte } from "@/lib/examenAuto";
import { nouvelId, type ExamenRevision } from "@/lib/stockage";
import { boutonPrincipal, boutonSecondaire, champ } from "./ui";

type Langue = "fra" | "eng";
type Lu = { texte: string; confiance: number; retirees: number };
type Lecteur = { lire: (image: HTMLCanvasElement) => Promise<Lu>; fermer: () => Promise<unknown> };

/** Confiance du lecteur (0 à 100) en dessous de laquelle la photo est sans doute tournée ou illisible. */
const CONFIANCE_BONNE = 70;
const CONFIANCE_MINIMUM = 50;
/** Une ligne lue avec moins de confiance est retirée (souvent de l'écriture à la main ou une tache). */
const CONFIANCE_LIGNE = 55;

/** Ouvre la photo en respectant son sens (l'étiquette « tourner » des iPhone), réduite pour la lecture :
 *  les photos de téléphone sont énormes (12 Mpx et plus), la lecture serait très lente et le navigateur pourrait fermer la page. */
async function preparer(fichier: File, cote = 2200): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(fichier);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const r = Math.min(1, cote / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * r);
    canvas.height = Math.round(image.naturalHeight * r);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** La même photo tournée de 90, 180 ou 270 degrés. */
function tourner(source: HTMLCanvasElement, angle: number): HTMLCanvasElement {
  const droit = angle === 180;
  const c = document.createElement("canvas");
  c.width = droit ? source.width : source.height;
  c.height = droit ? source.height : source.width;
  const g = c.getContext("2d")!;
  g.translate(c.width / 2, c.height / 2);
  g.rotate((angle * Math.PI) / 180);
  g.drawImage(source, -source.width / 2, -source.height / 2);
  return c;
}

const ETAPES: Record<string, string> = {
  "loading tesseract core": "Préparation du lecteur",
  "initializing tesseract": "Préparation du lecteur",
  "loading language traineddata": "Chargement du français/anglais",
  "initializing api": "Préparation du lecteur",
  "recognizing text": "Lecture",
};

async function creerLecteur(langue: Langue, etat: (etape: string, p: number) => void): Promise<Lecteur> {
  const { createWorker } = await import("tesseract.js");
  const base = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ocr`;
  const worker = await createWorker(langue, 1, {
    workerPath: `${base}/worker.min.js`,
    corePath: base,
    langPath: base,
    gzip: true,
    workerBlobURL: false,
    logger: (m: { status: string; progress: number }) => { if (ETAPES[m.status]) etat(ETAPES[m.status], m.progress); },
  });
  return {
    lire: async (image) => {
      const { data } = await worker.recognize(image, {}, { text: true, blocks: true });
      const lignes = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines));
      // Garde les lignes bien lues, avec assez de lettres (le reste : écriture à la main, dessins, taches).
      const bonnes = lignes.filter((l) => l.confidence >= CONFIANCE_LIGNE && (l.text.match(/\p{L}/gu) ?? []).length >= 2);
      return { texte: bonnes.map((l) => l.text.trim()).join("\n"), confiance: data.confidence, retirees: lignes.length - bonnes.length };
    },
    fermer: () => worker.terminate(),
  };
}

/** Lit la photo ; si elle semble couchée ou à l'envers (confiance basse), la redresse et garde le meilleur sens. */
async function lireRedressee(lecteur: Lecteur, photo: HTMLCanvasElement, redresser: () => void): Promise<Lu> {
  let meilleur = await lecteur.lire(photo);
  if (meilleur.confiance >= CONFIANCE_BONNE) return meilleur;
  redresser();
  for (const angle of [90, 270, 180]) {
    const essai = await lecteur.lire(tourner(photo, angle));
    if (essai.confiance > meilleur.confiance) meilleur = essai;
    if (meilleur.confiance >= CONFIANCE_BONNE + 10) break;
  }
  return meilleur;
}

export function Scanner({ onExamen }: { onExamen: (examen: ExamenRevision) => void }) {
  const [langue, setLangue] = useState<Langue>("fra");
  const [texte, setTexte] = useState("");
  const [photos, setPhotos] = useState(0);
  const [etat, setEtat] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [titre, setTitre] = useState("");
  const camera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);

  async function ajouterPhotos(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    const liste = Array.from(fichiers);
    setErreur(null);
    setEtat("📖 Préparation du lecteur… (la 1re fois, quelques secondes)");
    let lu = texte;
    let numero = 0;
    let lues = 0;
    const avis: string[] = [];
    let lecteur: Lecteur | null = null;
    try {
      lecteur = await creerLecteur(langue, (etape, p) => setEtat(`📖 ${etape}${etape === "Lecture" ? ` de la photo ${photos + numero}` : ""}… ${Math.round(p * 100)} %`));
      for (const f of liste) {
        numero++;
        setEtat(`📖 Lecture de la photo ${photos + numero}… 0 %`);
        try {
          const n = photos + numero;
          const r = await lireRedressee(lecteur, await preparer(f), () => setEtat(`🔄 La photo ${n} semble tournée : je la redresse…`));
          if (r.confiance < CONFIANCE_MINIMUM || !r.texte.trim()) {
            avis.push(`La photo ${n} est illisible : elle est floue, trop loin, ou c'est surtout de l'écriture à la main. Reprends-la de plus près, bien éclairée, la page à plat.`);
          } else {
            lu = `${lu}${lu ? "\n\n" : ""}${r.texte.trim()}`;
            setTexte(lu);
            lues++;
            if (r.retirees >= 3) avis.push(`Photo ${n} : ${r.retirees} lignes mal lues ont été retirées (souvent l'écriture à la main).`);
          }
          setErreur(avis.join(" ") || null);
        } catch {
          setErreur(`La photo ${photos + numero} n'a pas pu être lue. Réessaie avec une photo plus nette, bien éclairée, la page à plat.`);
        }
      }
    } catch {
      setErreur("Le lecteur de photos n'a pas pu démarrer. Vérifie ta connexion Internet, puis réessaie.");
    } finally {
      await lecteur?.fermer().catch(() => {});
      setPhotos((n) => n + lues);
      setEtat(null);
    }
  }

  const creer = () => {
    const questions = genererQuestions(texte);
    if (questions.length < 3) return setErreur("Pas assez de phrases lisibles pour créer un examen (il en faut au moins 3). Ajoute une photo ou corrige le texte.");
    onExamen({
      id: nouvelId(),
      titre: titre.trim() || `Révision du ${new Date().toLocaleDateString("fr-CA", { day: "numeric", month: "long" })}`,
      notes: nettoyerTexte(texte).slice(0, 4000),
      questions,
      creeLe: Date.now(),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2" role="group" aria-label="Langue du cahier">
        {([["fra", "🇫🇷 Cahier en français"], ["eng", "🇬🇧 Cahier en anglais"]] as const).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={langue === v} onClick={() => setLangue(v)} className={`flex-1 rounded-xl py-2 text-sm font-bold ring-2 ${langue === v ? "bg-primaire-doux ring-primaire" : "ring-bordure"}`}>{l}</button>
        ))}
      </div>

      <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" aria-label="Prendre une photo" onChange={(e) => { ajouterPhotos(e.target.files); e.target.value = ""; }} />
      <input ref={galerie} type="file" accept="image/*" multiple className="hidden" aria-label="Choisir des photos" onChange={(e) => { ajouterPhotos(e.target.files); e.target.value = ""; }} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" disabled={!!etat} className={`${boutonPrincipal} flex-1`} onClick={() => camera.current?.click()}>📷 {photos ? "Photographier une autre page" : "Photographier la page"}</button>
        <button type="button" disabled={!!etat} className={`${boutonSecondaire} flex-1`} onClick={() => galerie.current?.click()}>🖼️ Choisir des photos</button>
      </div>
      <p className="text-sm text-texte-doux">Page à plat, bien éclairée, sans ombre. Le texte imprimé se lit bien ; l&apos;écriture à la main, beaucoup moins. Les photos restent dans ton téléphone.</p>

      {etat && <p role="status" className="rounded-2xl bg-primaire-doux px-4 py-3 font-semibold">{etat}</p>}
      {erreur && <p role="alert" className="rounded-2xl bg-accent-doux px-4 py-3 font-semibold text-accent">{erreur}</p>}

      {texte && (
        <>
          <label htmlFor="texte-lu" className="font-semibold">Texte lu ({photos} photo{photos > 1 ? "s" : ""}) — corrige les erreurs si besoin</label>
          <textarea id="texte-lu" className={`${champ} h-auto min-h-48 py-3 text-base`} value={texte} onChange={(e) => setTexte(e.target.value)} />
          <label htmlFor="titre-scan" className="font-semibold">Titre (ex. le chapitre)</label>
          <input id="titre-scan" className={champ} value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Chapitre 3 — La Nouvelle-France" />
          <button type="button" className={boutonPrincipal} onClick={creer}>✨ Créer le programme de révision</button>
          <p className="text-sm text-texte-doux">Ensuite : relis les questions, corrige-les si besoin, puis touche « 💾 Enregistrer l&apos;examen » (sinon les enfants ne le voient pas).</p>
        </>
      )}
    </div>
  );
}
