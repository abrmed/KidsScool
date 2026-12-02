"use client";
// Feuilles d'exercices à imprimer (feuille élève + corrigé), dans l'Espace parents.
import { useState } from "react";
import { CATALOGUE_LECTURE, CONSIGNES_ANNOTATION, MATIERES, NIVEAUX, QUESTIONS_PAR_LECON, niveauAffiche, niveauContenu, compterMots, pagesEstimees, trouverTexte } from "@/contenu";
import { creerHasard, melanger } from "@/contenu/outils";
import { NOMS_NIVEAUX, type Niveau, type Question } from "@/contenu/types";
import { bonneReponse } from "@/lib/correction";
import { boutonPrincipal, boutonSecondaire } from "./ui";

const selecteur = "h-12 rounded-2xl border-2 border-bordure bg-surface px-3 font-semibold";

function Lignes({ n }: { n: number }) {
  return (
    <div aria-hidden className="mt-2 flex flex-col">
      {Array.from({ length: n }, (_, i) => <div key={i} className="h-8 border-b border-dashed border-gray-400" />)}
    </div>
  );
}

const UNITES_LECTURE = ["comprehension", "roman", "classiques"];
const pages = (n: number) => `≈ ${String(n).replace(".", ",")} page${n > 1 ? "s" : ""}`;

/** Résumé des exercices d'un texte (« 7 choix · 1 chronologie · 2 réponses écrites »). */
function resumeExercices(questions: Question[]) {
  const n = (t: Question["type"]) => questions.filter((q) => q.type === t).length;
  return [
    n("choix") && `${n("choix")} questions à choix`,
    n("ordre") && `${n("ordre")} chronologie`,
    n("saisie") && `${n("saisie")} réponses courtes`,
    n("redaction") && `${n("redaction")} réponses écrites`,
  ].filter(Boolean).join(" · ");
}

export function Impression() {
  const [matiereId, setMatiereId] = useState(MATIERES.find((m) => m.id === "francais")?.id ?? MATIERES[0].id);
  const matiere = MATIERES.find((m) => m.id === matiereId)!;
  const [uniteId, setUniteId] = useState(matiere.unites[0].id);
  const unite = matiere.unites.find((u) => u.id === uniteId) ?? matiere.unites[0];
  const [niveau, setNiveau] = useState<Niveau>(2);
  const [graine, setGraine] = useState(() => Date.now());
  const [corrige, setCorrige] = useState(false);
  const [texteChoisi, setTexteChoisi] = useState<string | null>(null);
  const [filtreNiveau, setFiltreNiveau] = useState<Niveau | 0>(0);
  const [marge, setMarge] = useState(true);

  const estLecture = UNITES_LECTURE.includes(unite.id);
  const catalogue = CATALOGUE_LECTURE.filter((f) => f.uniteId === unite.id && (filtreNiveau === 0 || niveauAffiche(f.niveau) === filtreNiveau));
  const fiche = estLecture ? CATALOGUE_LECTURE.find((f) => f.texte.id === texteChoisi && f.uniteId === unite.id) : undefined;

  // Lecture : toutes les questions du texte choisi. Autres unités : questions tirées (même graine = même feuille et corrigé).
  const questions = fiche ? fiche.questions : estLecture ? [] : (() => { const h = creerHasard(graine); return unite.produire(niveauContenu(niveau, unite.id, h), unite.nombreQuestions ?? QUESTIONS_PAR_LECON, h); })();
  const niveauFeuille = fiche ? fiche.niveau : niveau;
  const texte = fiche ? fiche.texte : trouverTexte(questions.find((q) => q.texteId)?.texteId);
  const dictee = questions.some((q) => q.type === "dictee");

  function imprimer(avecCorrige: boolean) {
    setCorrige(avecCorrige);
    setTimeout(() => window.print(), 100);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="pas-imprimer flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-1 ring-bordure">
        <h2 className="text-xl font-semibold">🖨️ Imprimer une feuille d&apos;exercices</h2>
        <p className="text-sm text-texte-doux">
          Choisis la matière et l&apos;unité. Pour la lecture, choisis un texte dans le catalogue. Imprime la feuille pour l&apos;enfant, puis le corrigé pour toi.
        </p>
        <div className={`grid gap-3 ${estLecture ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          <label className="flex flex-col gap-1 text-sm font-bold">Matière
            <select className={selecteur} value={matiereId} onChange={(e) => { const m = MATIERES.find((x) => x.id === e.target.value)!; setMatiereId(m.id); setUniteId(m.unites[0].id); setTexteChoisi(null); }}>
              {MATIERES.map((m) => <option key={m.id} value={m.id}>{m.icone} {m.nom}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-bold">Unité
            <select className={selecteur} value={unite.id} onChange={(e) => { setUniteId(e.target.value); setTexteChoisi(null); }}>
              {matiere.unites.map((u) => <option key={u.id} value={u.id}>{u.icone} {u.titre}</option>)}
            </select>
          </label>
          {!estLecture && (
            <label className="flex flex-col gap-1 text-sm font-bold">Niveau
              <select className={selecteur} value={niveau} onChange={(e) => setNiveau(Number(e.target.value) as Niveau)}>
                {NIVEAUX.map((n) => <option key={n} value={n}>{NOMS_NIVEAUX[n]}</option>)}
              </select>
            </label>
          )}
        </div>

        {estLecture && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par niveau">
              {([0, ...NIVEAUX] as (Niveau | 0)[]).map((n) => (
                <button key={n} type="button" aria-pressed={filtreNiveau === n} onClick={() => setFiltreNiveau(n)}
                  className={`rounded-full px-3 py-1.5 text-sm font-bold ${filtreNiveau === n ? "bg-texte text-fond" : "bg-fond ring-1 ring-bordure"}`}>
                  {n === 0 ? "Tous les niveaux" : NOMS_NIVEAUX[n]}
                </button>
              ))}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2" aria-label="Catalogue des textes">
              {catalogue.map((f) => (
                <li key={f.texte.id}>
                  <button type="button" onClick={() => setTexteChoisi(f.texte.id)} aria-pressed={texteChoisi === f.texte.id}
                    className={`flex h-full w-full flex-col gap-1.5 rounded-2xl p-4 text-left ring-2 transition ${texteChoisi === f.texte.id ? "bg-primaire-doux ring-primaire" : "bg-fond ring-bordure hover:ring-primaire"}`}>
                    <span className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-primaire px-2 py-0.5 text-white dark:text-fond">{NOMS_NIVEAUX[niveauAffiche(f.niveau)]}</span>
                      <span className="rounded-full bg-surface px-2 py-0.5 ring-1 ring-bordure">{f.texte.genre.split("·")[0].trim()}</span>
                      <span className="rounded-full bg-surface px-2 py-0.5 ring-1 ring-bordure">{compterMots(f.texte)} mots · {pages(pagesEstimees(f.texte))}</span>
                    </span>
                    <span className="font-titre text-lg font-semibold leading-tight">{f.texte.titre}</span>
                    {f.texte.resume && <span className="text-sm text-texte-doux">{f.texte.resume}</span>}
                    <span className="text-xs font-semibold text-texte-doux">📝 {f.questions.length} exercices : {resumeExercices(f.questions)}</span>
                    {texteChoisi === f.texte.id && <span className="text-sm font-bold text-primaire">✓ Choisi — aperçu plus bas</span>}
                  </button>
                </li>
              ))}
            </ul>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={marge} onChange={(e) => setMarge(e.target.checked)} className="h-5 w-5" /> Ajouter une marge pour annoter le texte, avec les consignes d&apos;annotation
            </label>
          </div>
        )}

        {(!estLecture || fiche) && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${boutonPrincipal} min-h-12 text-base`} onClick={() => imprimer(false)}>🖨️ Imprimer la feuille</button>
            <button type="button" className={`${boutonSecondaire} min-h-12 text-base`} onClick={() => imprimer(true)}>🖨️ Imprimer le corrigé</button>
            {!estLecture && <button type="button" className={`${boutonSecondaire} min-h-12 text-base`} onClick={() => setGraine(Date.now())}>🔄 Autres questions</button>}
          </div>
        )}
        {(!estLecture || fiche) && (
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={corrige} onChange={(e) => setCorrige(e.target.checked)} className="h-5 w-5" /> Voir le corrigé à l&apos;écran
          </label>
        )}
      </div>

      {estLecture && !fiche ? (
        <p className="pas-imprimer rounded-3xl bg-surface p-6 text-center font-semibold text-texte-doux ring-1 ring-bordure">👆 Choisis un texte dans le catalogue pour voir la feuille.</p>
      ) : (
        /* Zone imprimée : toujours en noir sur blanc. */
        <article className="zone-impression rounded-3xl bg-white p-6 text-black shadow-sm ring-1 ring-bordure sm:p-8">
          <header className="border-b-2 border-black pb-3">
            <p className="text-sm font-bold uppercase tracking-wide">KidsSchool · {corrige ? "Corrigé (parents)" : "Feuille d'exercices"}</p>
            <h3 className="mt-1 text-2xl font-bold text-black">{matiere.nom} — {unite.titre}</h3>
            <p className="font-semibold">Niveau : {NOMS_NIVEAUX[niveauAffiche(niveauFeuille)]}</p>
            {!corrige && <p className="mt-3 flex flex-wrap gap-x-8 gap-y-2 font-semibold"><span>Nom : ____________________</span><span>Date : ______________</span><span>Score : ____ / {questions.length}</span></p>}
          </header>

          {texte && (
            <section className="mt-4">
              <h4 className="text-xl font-bold text-black">📖 {texte.titre}</h4>
              <p className="text-sm italic">{texte.genre} · {compterMots(texte)} mots ({pages(pagesEstimees(texte))})</p>
              {marge && estLecture && !corrige && (
                <p className="mt-2 rounded-lg border-2 border-black p-2 text-sm font-semibold">
                  🖍️ Annotation : {CONSIGNES_ANNOTATION[niveauFeuille]} (Jaune = important · Vert = personnages, indices · Rose = mots difficiles.)
                </p>
              )}
              {texte.paragraphes.map((p, i) =>
                marge && estLecture && !corrige ? (
                  <div key={i} className="mt-2 grid grid-cols-[1fr_32%] gap-3 break-inside-avoid">
                    <p className="whitespace-pre-line leading-relaxed"><strong>{i + 1}.</strong> {p}</p>
                    <div aria-hidden className="border-l-2 border-gray-400 pl-2">
                      <p className="text-[10px] font-bold uppercase text-gray-500">Mes notes</p>
                      {Array.from({ length: Math.max(3, Math.round(p.length / 75)) }, (_, k) => <div key={k} className="h-7 border-b border-dashed border-gray-300" />)}
                    </div>
                  </div>
                ) : (
                  <p key={i} className="mt-2 whitespace-pre-line leading-relaxed"><strong>{i + 1}.</strong> {p}</p>
                ),
              )}
            </section>
          )}

          {dictee && !corrige && <p className="mt-4 rounded-lg border border-black p-2 text-sm font-semibold">Dictée : un parent lit chaque phrase à voix haute (les phrases sont dans le corrigé).</p>}

          <ol className="mt-5 flex flex-col gap-5">
            {questions.map((q, i) => (
              <li key={i} className="break-inside-avoid">
                <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Question {i + 1} · {q.consigne}</p>
                {q.type !== "dictee" && <p className="mt-0.5 text-lg font-semibold">{q.enonce}</p>}
                {corrige ? <Corrige q={q} /> : <Espace q={q} i={i} graine={graine} />}
              </li>
            ))}
          </ol>
        </article>
      )}
    </section>
  );
}

function Espace({ q, i, graine }: { q: Question; i: number; graine: number }) {
  switch (q.type) {
    case "choix":
      return (
        <ul className="mt-1 grid gap-1 sm:grid-cols-2">
          {melanger(creerHasard(graine + i), [q.bonne, ...q.autres]).map((o) => <li key={o}>☐ {o}</li>)}
        </ul>
      );
    case "saisie":
      if (q.demarche) return <><p className="mt-1 text-sm font-semibold">Ma démarche :</p><Lignes n={7} /><p className="mt-2 font-semibold">Réponse finale : ______________</p></>;
      return q.enonce.length > 60 ? <><p className="mt-1 text-sm">Démarche :</p><Lignes n={3} /><p className="mt-2 font-semibold">Réponse : ______________</p></> : <p className="mt-1 font-semibold">Réponse : ______________</p>;
    case "ordre":
      return <><p className="mt-1">Mots : {melanger(creerHasard(graine + i), [...q.mots, ...(q.intrus ?? [])]).map((m) => `[ ${m} ]`).join("  ")}</p><Lignes n={2} /></>;
    case "redaction":
      return <Lignes n={6} />;
    case "dictee":
      return <><p className="mt-1 font-semibold">Phrase {i + 1} :</p><Lignes n={2} /></>;
  }
}

function Corrige({ q }: { q: Question }) {
  return (
    <div className="mt-1 rounded-lg border border-gray-400 p-2">
      {q.type === "dictee" ? (
        <p><strong>Phrase à dicter :</strong> {q.phrase}</p>
      ) : (
        <p><strong>{q.type === "redaction" ? "Réponse modèle" : "Réponse"} :</strong> {bonneReponse(q)}</p>
      )}
      {q.type === "saisie" && q.demarche && (
        <p className="mt-1 text-sm"><strong>Solution complète :</strong></p>
      )}
      <p className="mt-1 text-sm">{q.explication}</p>
      {q.type === "redaction" && (
        <ul className="mt-1 list-disc pl-5 text-sm">
          {q.criteres.map((c) => <li key={c.idee}>À trouver : {c.idee}</li>)}
        </ul>
      )}
    </div>
  );
}
