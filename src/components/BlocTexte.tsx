"use client";
// Texte de lecture (paragraphes numérotés). Avec « onAnnotations », l'élève peut l'annoter :
// toucher des mots pour les surligner (3 couleurs) et écrire une note en marge de chaque paragraphe.
import { useState } from "react";
import { compterMots, pagesEstimees } from "@/contenu";
import type { Annotation, CouleurSurligneur, Texte } from "@/contenu/types";

const COULEURS: { id: CouleurSurligneur; nom: string; classe: string; pastille: string }[] = [
  { id: "jaune", nom: "Important", classe: "bg-yellow-200 text-black dark:bg-yellow-300", pastille: "bg-yellow-300" },
  { id: "vert", nom: "Personnages, indices", classe: "bg-green-200 text-black dark:bg-green-300", pastille: "bg-green-400" },
  { id: "rose", nom: "Mots difficiles", classe: "bg-pink-200 text-black dark:bg-pink-300", pastille: "bg-pink-400" },
];
const classeCouleur = (c?: CouleurSurligneur) => COULEURS.find((x) => x.id === c)?.classe ?? "";

export const annotationVide = (): Annotation => ({ surlignes: {}, notes: {} });

export function BlocTexte({
  texte,
  ouvert = true,
  annotations,
  onAnnotations,
  consigne,
  pleineHauteur = false,
}: {
  texte: Texte;
  ouvert?: boolean;
  /** Annotations à afficher (lecture seule si onAnnotations est absent). */
  annotations?: Annotation;
  onAnnotations?: (a: Annotation) => void;
  /** Consigne d'annotation (selon le niveau). */
  consigne?: string;
  /** Texte affiché en entier, sans zone défilante (phase de lecture). */
  pleineHauteur?: boolean;
}) {
  const [annoter, setAnnoter] = useState(false);
  const [stylo, setStylo] = useState<CouleurSurligneur | "gomme">("jaune");
  const [noteOuverte, setNoteOuverte] = useState<number | null>(null);
  const a = annotations ?? annotationVide();
  const modifiable = !!onAnnotations;
  const nbSurlignes = Object.keys(a.surlignes).length;
  const nbNotes = Object.values(a.notes).filter((n) => n.trim()).length;

  function toucherMot(cle: string) {
    if (!onAnnotations || !annoter) return;
    const surlignes = { ...a.surlignes };
    if (stylo === "gomme" || surlignes[cle] === stylo) delete surlignes[cle];
    else surlignes[cle] = stylo;
    onAnnotations({ ...a, surlignes });
  }

  return (
    <details open={ouvert} className="group rounded-3xl bg-surface shadow-sm ring-2 ring-emerald-200 dark:ring-emerald-900">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
        <span aria-hidden className="text-3xl">📖</span>
        <span className="flex-1">
          <span className="block font-titre text-xl font-semibold leading-tight">{texte.titre}</span>
          <span className="block text-sm font-semibold text-texte-doux">
            {texte.genre} · {compterMots(texte)} mots (≈ {String(pagesEstimees(texte)).replace(".", ",")} page{pagesEstimees(texte) > 1 ? "s" : ""})
            {(nbSurlignes > 0 || nbNotes > 0) && ` · 🖍️ ${nbSurlignes} mot${nbSurlignes > 1 ? "s" : ""} surligné${nbSurlignes > 1 ? "s" : ""}, ${nbNotes} note${nbNotes > 1 ? "s" : ""}`}
          </span>
        </span>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          <span className="group-open:hidden">Relire</span>
          <span className="hidden group-open:inline">Réduire</span>
        </span>
      </summary>

      {modifiable && (
        <div className="flex flex-col gap-2 border-t border-bordure bg-surface px-4 py-3">
          <button
            type="button"
            aria-pressed={annoter}
            onClick={() => setAnnoter((v) => !v)}
            className={`self-start rounded-2xl px-4 py-2 font-bold transition ${annoter ? "bg-texte text-fond" : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"}`}
          >
            🖍️ {annoter ? "Terminer l'annotation" : "Annoter le texte"}
          </button>
          {annoter && (
            <>
              {consigne && <p className="rounded-xl bg-fond p-2 text-sm font-semibold">🎯 {consigne}</p>}
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Couleur du surligneur">
                {COULEURS.map((c) => (
                  <button key={c.id} type="button" role="radio" aria-checked={stylo === c.id} onClick={() => setStylo(c.id)}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold ring-2 ${stylo === c.id ? "ring-texte" : "ring-bordure"}`}>
                    <span aria-hidden className={`h-4 w-4 rounded-full ${c.pastille}`} />{c.nom}
                  </button>
                ))}
                <button type="button" role="radio" aria-checked={stylo === "gomme"} onClick={() => setStylo("gomme")}
                  className={`rounded-xl px-3 py-1.5 text-sm font-bold ring-2 ${stylo === "gomme" ? "ring-texte" : "ring-bordure"}`}>🧽 Effacer</button>
              </div>
              <p className="text-xs font-semibold text-texte-doux">Touche un mot pour le surligner. Touche « ✏️ Note » sous un paragraphe pour écrire dans la marge.</p>
            </>
          )}
        </div>
      )}

      <div className={`border-t border-bordure px-4 pb-4 pt-3 ${pleineHauteur ? "" : `overflow-y-auto ${annoter ? "max-h-[60vh]" : "max-h-[45vh] sm:max-h-[55vh]"}`}`} tabIndex={0} aria-label={`Texte : ${texte.titre}`}>
        {texte.paragraphes.map((p, i) => {
          let n = -1;
          const morceaux = p.split(/(\s+)/);
          const note = a.notes[i] ?? "";
          return (
            <div key={i} className="mb-3 last:mb-0">
              <p className="flex gap-3 text-lg leading-relaxed">
                <span aria-label={`Paragraphe ${i + 1}`} className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                  {i + 1}
                </span>
                <span className="whitespace-pre-line">
                  {morceaux.map((m, k) => {
                    if (/^\s+$/.test(m) || m === "") return m;
                    n += 1;
                    const cle = `${i}-${n}`;
                    const couleur = a.surlignes[cle];
                    if (!annoter) return couleur ? <mark key={k} className={`rounded px-0.5 ${classeCouleur(couleur)}`}>{m}</mark> : m;
                    return (
                      <button key={k} type="button" onClick={() => toucherMot(cle)} className={`rounded px-0.5 text-left ${couleur ? classeCouleur(couleur) : "hover:bg-primaire-doux"}`}>
                        {m}
                      </button>
                    );
                  })}
                </span>
              </p>
              {(note.trim() || annoter) && (
                <div className="ml-9 mt-1">
                  {annoter && modifiable && noteOuverte === i ? (
                    <textarea
                      autoFocus
                      rows={2}
                      aria-label={`Note du paragraphe ${i + 1}`}
                      value={note}
                      onChange={(e) => onAnnotations!({ ...a, notes: { ...a.notes, [i]: e.target.value } })}
                      onBlur={() => setNoteOuverte(null)}
                      className="w-full rounded-xl border-2 border-amber-300 bg-amber-50 p-2 text-base text-amber-950 outline-none dark:bg-amber-950 dark:text-amber-50"
                    />
                  ) : note.trim() ? (
                    <button type="button" disabled={!annoter} onClick={() => setNoteOuverte(i)} className="w-full rounded-xl bg-amber-50 px-3 py-1.5 text-left text-base font-semibold text-amber-950 ring-1 ring-amber-300 dark:bg-amber-950 dark:text-amber-50">
                      ✏️ {note}
                    </button>
                  ) : (
                    <button type="button" onClick={() => setNoteOuverte(i)} className="rounded-lg px-2 py-0.5 text-sm font-bold text-texte-doux hover:bg-fond">✏️ Note</button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}
