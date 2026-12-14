"use client";
// « Scanner le cahier » : photo prise avec le téléphone → texte lu DANS le téléphone (Tesseract, aucun envoi) → examen proposé.
import { useRef, useState } from "react";
import { genererQuestions, nettoyerTexte } from "@/lib/examenAuto";
import { nouvelId, type ExamenRevision } from "@/lib/stockage";
import { boutonPrincipal, boutonSecondaire, champ } from "./ui";

type Langue = "fra" | "eng";
type Lecteur = { lire: (image: Blob) => Promise<string>; fermer: () => Promise<unknown> };

/** Les photos de téléphone sont énormes (12 Mpx et plus) : on les réduit avant la lecture,
 *  sinon la lecture est très lente et le navigateur du téléphone peut fermer la page faute de mémoire. */
async function reduire(fichier: File, cote = 2200): Promise<Blob> {
  try {
    const image = await createImageBitmap(fichier);
    const r = Math.min(1, cote / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * r);
    canvas.height = Math.round(image.height * r);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return await new Promise<Blob>((ok, non) => canvas.toBlob((b) => (b ? ok(b) : non(new Error("image"))), "image/jpeg", 0.92));
  } catch {
    return fichier; // format que le navigateur ne sait pas réduire : on essaie tel quel
  }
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
  return { lire: async (image) => (await worker.recognize(image)).data.text, fermer: () => worker.terminate() };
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
    let lecteur: Lecteur | null = null;
    try {
      lecteur = await creerLecteur(langue, (etape, p) => setEtat(`📖 ${etape}${etape === "Lecture" ? ` de la photo ${photos + numero}` : ""}… ${Math.round(p * 100)} %`));
      for (const f of liste) {
        numero++;
        setEtat(`📖 Lecture de la photo ${photos + numero}… 0 %`);
        try {
          const t = (await lecteur.lire(await reduire(f))).trim();
          if (t) { lu = `${lu}${lu ? "\n\n" : ""}${t}`; setTexte(lu); lues++; }
          else setErreur(`Aucun texte trouvé sur la photo ${photos + numero}. Reprends-la plus près, bien éclairée, la page à plat.`);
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
          <label htmlFor="titre-scan" className="font-semibold">Titre de l&apos;examen</label>
          <input id="titre-scan" className={champ} value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Chapitre 3 — La Nouvelle-France" />
          <button type="button" className={boutonPrincipal} onClick={creer}>✨ Créer l&apos;examen avec ce texte</button>
          <p className="text-sm text-texte-doux">Ensuite : relis les questions, corrige-les si besoin, puis touche « 💾 Enregistrer l&apos;examen » (sinon les enfants ne le voient pas).</p>
        </>
      )}
    </div>
  );
}
