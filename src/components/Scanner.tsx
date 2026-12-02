"use client";
// « Scanner le cahier » : photo prise avec le téléphone → texte lu DANS le téléphone (Tesseract, aucun envoi) → examen proposé.
import { useRef, useState } from "react";
import { genererQuestions, nettoyerTexte } from "@/lib/examenAuto";
import { nouvelId, type ExamenRevision, type MatiereRevision } from "@/lib/stockage";
import { boutonPrincipal, boutonSecondaire, champ } from "./ui";

type Langue = "fra" | "eng";

async function lirePhoto(fichier: File, langue: Langue, progres: (p: number) => void): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const base = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ocr`;
  const worker = await createWorker(langue, 1, {
    workerPath: `${base}/worker.min.js`,
    corePath: base,
    langPath: base,
    gzip: true,
    workerBlobURL: false,
    logger: (m: { status: string; progress: number }) => { if (m.status === "recognizing text") progres(m.progress); },
  });
  try {
    const { data } = await worker.recognize(fichier);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

export function Scanner({ matieres, onBrouillon }: { matieres: MatiereRevision[]; onBrouillon: (matiereId: string, examen: ExamenRevision) => void }) {
  const [matiereId, setMatiereId] = useState(matieres[0]?.id ?? "");
  const [langue, setLangue] = useState<Langue>("fra");
  const [texte, setTexte] = useState("");
  const [photos, setPhotos] = useState(0);
  const [etat, setEtat] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [titre, setTitre] = useState("");
  const camera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);

  if (!matieres.length) {
    return <p className="rounded-2xl bg-fond p-4 font-semibold">Crée d&apos;abord une matière (bouton « ➕ Nouvelle matière de révision »), puis reviens scanner le cahier.</p>;
  }

  async function ajouterPhotos(fichiers: FileList | null) {
    if (!fichiers?.length) return;
    setErreur(null);
    let lu = texte;
    for (const [i, f] of Array.from(fichiers).entries()) {
      try {
        setEtat(`📖 Lecture de la photo ${photos + i + 1}… 0 %`);
        const t = await lirePhoto(f, langue, (p) => setEtat(`📖 Lecture de la photo ${photos + i + 1}… ${Math.round(p * 100)} %`));
        lu = `${lu}${lu ? "\n\n" : ""}${t.trim()}`;
        setTexte(lu);
      } catch {
        setErreur("La photo n'a pas pu être lue. Réessaie avec une photo plus nette, bien éclairée, la page à plat.");
      }
    }
    setPhotos((n) => n + fichiers.length);
    setEtat(null);
  }

  const creer = () => {
    const questions = genererQuestions(texte);
    if (questions.length < 3) return setErreur("Pas assez de phrases lisibles pour créer un examen (il en faut au moins 3). Ajoute une photo ou corrige le texte.");
    onBrouillon(matiereId, {
      id: nouvelId(),
      titre: titre.trim() || `Révision du ${new Date().toLocaleDateString("fr-CA", { day: "numeric", month: "long" })}`,
      notes: nettoyerTexte(texte).slice(0, 4000),
      questions,
      creeLe: Date.now(),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="scan-matiere" className="font-semibold">Pour quelle matière ?</label>
      <select id="scan-matiere" className={champ} value={matiereId} onChange={(e) => setMatiereId(e.target.value)}>
        {matieres.map((m) => <option key={m.id} value={m.id}>{m.icone} {m.nom}</option>)}
      </select>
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
          <p className="text-sm text-texte-doux">Tu pourras relire et corriger chaque question avant de l&apos;enregistrer.</p>
        </>
      )}
    </div>
  );
}
