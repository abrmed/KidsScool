"use client";
// Espace parents → Révisions : matières créées par les parents, examens (créés ici ou importés par lien), envoi aux enfants.
import { useState } from "react";
import type { Critere, Question } from "@/contenu/types";
import { decoderRevisions, encoderRevisions, lienRevisions } from "@/lib/fiche";
import {
  enregistrerRevision,
  installerRevisions,
  nouvelId,
  supprimerRevision,
  type Donnees,
  type ExamenRevision,
  type MatiereRevision,
} from "@/lib/stockage";
import { Scanner } from "./Scanner";
import { Avatar, boutonPrincipal, boutonSecondaire, champ } from "./ui";

const ICONES = ["📘", "🌍", "🔬", "🧪", "🗺️", "🏛️", "🎨", "🎵", "💻", "⚖️", "🌱", "🧠"];
const petitBouton = "rounded-xl px-3 py-2 text-sm font-bold ring-1 ring-bordure hover:bg-primaire-doux";

async function partager(lien: string, texte: string, setMessage: (m: string) => void) {
  try {
    if (navigator.share) { await navigator.share({ title: "KidsSchool : révision", text: texte, url: lien }); setMessage("Lien envoyé ✓"); return; }
  } catch (e) { if ((e as Error).name === "AbortError") return; }
  try { await navigator.clipboard.writeText(lien); setMessage("Lien copié ✓ Envoie-le par message ou courriel, puis ouvre-le sur l'appareil de l'enfant."); }
  catch { setMessage(lien); }
}

export function Revisions({ d }: { d: Donnees }) {
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [creation, setCreation] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [brouillon, setBrouillon] = useState<ExamenRevision | null>(null);
  const revisions = d.revisions ?? [];
  const m = revisions.find((x) => x.id === ouverte);

  if (m) return <Matiere key={m.id + (brouillon?.id ?? "")} m={m} d={d} brouillon={brouillon ?? undefined} onFermer={() => { setOuverte(null); setBrouillon(null); }} />;

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-3xl bg-surface p-5 ring-1 ring-bordure">
        <h2 className="text-xl font-semibold">📚 Matières de révision</h2>
        <p className="mt-1 text-texte-doux">
          Crée une matière (ex. Univers social), puis ajoute des examens : scanne le cahier avec ton téléphone, colle un lien préparé par Claude,
          ou crée l&apos;examen toi-même. Les enfants voient la matière <strong>seulement</strong> quand tu la leur assignes.
        </p>
      </div>

      {message && <p role="status" className="break-all rounded-2xl bg-primaire-doux px-4 py-3 font-semibold">{message}</p>}

      {revisions.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {revisions.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 rounded-3xl bg-surface p-4 ring-1 ring-bordure">
              <p className="font-titre text-xl font-semibold">{r.icone} {r.nom}</p>
              <p className="text-sm font-semibold text-texte-doux">
                {r.examens.length} examen{r.examens.length > 1 ? "s" : ""} · pour : {r.profils.length ? d.profils.filter((p) => r.profils.includes(p.id)).map((p) => p.prenom).join(", ") : "personne (pas encore assignée)"}
              </p>
              <div className="flex gap-2">
                <button type="button" className={`${boutonSecondaire} min-h-11 flex-1 text-base`} onClick={() => setOuverte(r.id)}>Ouvrir</button>
                <button type="button" className="rounded-xl px-3 text-sm font-bold text-rose-600" onClick={() => { if (confirm(`Supprimer la matière « ${r.nom} » et ses examens sur cet appareil ?`)) supprimerRevision(r.id); }}>Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {creation ? (
        <NouvelleMatiere d={d} onFini={(id) => { setCreation(false); if (id) setOuverte(id); }} />
      ) : (
        <button type="button" className={boutonPrincipal} onClick={() => setCreation(true)}>➕ Nouvelle matière de révision</button>
      )}

      <AjouterExamen
        matieres={revisions}
        onImporte={(noms) => setMessage(`Importé ✓ ${noms}. Ouvre la matière pour vérifier l'examen et choisir les enfants.`)}
        onBrouillon={(id, ex) => { setBrouillon(ex); setOuverte(id); }}
      />
    </section>
  );
}

function ChoixEnfants({ d, valeur, onChange }: { d: Donnees; valeur: string[]; onChange: (ids: string[]) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 font-semibold">Pour quels enfants ?</legend>
      <div className="flex flex-wrap gap-2">
        {d.profils.map((p, i) => {
          const coche = valeur.includes(p.id);
          return (
            <label key={p.id} className={`flex cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 ring-2 ${coche ? "bg-primaire-doux ring-primaire" : "ring-bordure"}`}>
              <input type="checkbox" className="h-5 w-5" checked={coche} onChange={(e) => onChange(e.target.checked ? [...valeur, p.id] : valeur.filter((x) => x !== p.id))} />
              <Avatar emoji={p.avatar} index={i} /> <span className="font-bold">{p.prenom}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function NouvelleMatiere({ d, onFini }: { d: Donnees; onFini: (id?: string) => void }) {
  const [nom, setNom] = useState("");
  const [icone, setIcone] = useState(ICONES[0]);
  const [profils, setProfils] = useState<string[]>(d.profils.map((p) => p.id));
  return (
    <form
      className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-2 ring-primaire"
      onSubmit={(e) => {
        e.preventDefault();
        if (!nom.trim()) return;
        const id = nouvelId();
        enregistrerRevision({ id, nom: nom.trim().slice(0, 40), icone, profils, examens: [], creeLe: Date.now() });
        onFini(id);
      }}
    >
      <h3 className="text-xl font-semibold">➕ Nouvelle matière</h3>
      <label htmlFor="nom-matiere" className="font-semibold">Nom de la matière</label>
      <input id="nom-matiere" className={champ} value={nom} maxLength={40} placeholder="ex. Univers social, Sciences, Éthique…" onChange={(e) => setNom(e.target.value)} />
      <fieldset>
        <legend className="mb-1 font-semibold">Icône</legend>
        <div className="flex flex-wrap gap-2">
          {ICONES.map((ic) => (
            <button key={ic} type="button" aria-pressed={icone === ic} onClick={() => setIcone(ic)} className={`h-12 w-12 rounded-xl text-2xl ${icone === ic ? "bg-primaire-doux ring-4 ring-primaire" : "bg-fond"}`}>{ic}</button>
          ))}
        </div>
      </fieldset>
      <ChoixEnfants d={d} valeur={profils} onChange={setProfils} />
      <div className="flex gap-2">
        <button type="submit" className={`${boutonPrincipal} flex-1`}>Créer la matière</button>
        <button type="button" className={boutonSecondaire} onClick={() => onFini()}>Annuler</button>
      </div>
    </form>
  );
}

/** Ajouter un examen : deux façons au choix (lien préparé par Claude, ou scanner le cahier avec le téléphone). */
function AjouterExamen({ matieres, onImporte, onBrouillon }: { matieres: MatiereRevision[]; onImporte: (noms: string) => void; onBrouillon: (matiereId: string, ex: ExamenRevision) => void }) {
  const [mode, setMode] = useState<"lien" | "scan" | null>(null);
  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-1 ring-bordure" aria-labelledby="titre-ajouter">
      <h3 id="titre-ajouter" className="text-xl font-semibold">📥 Ajouter un examen</h3>
      <p className="text-sm text-texte-doux">Choisis comment :</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" aria-pressed={mode === "scan"} onClick={() => setMode("scan")} className={`rounded-2xl p-4 text-left ring-2 ${mode === "scan" ? "bg-primaire-doux ring-primaire" : "ring-bordure"}`}>
          <span className="block font-titre text-lg font-semibold">📷 Scanner le cahier</span>
          <span className="text-sm text-texte-doux">Photographie les pages avec ton téléphone : un examen est proposé tout de suite.</span>
        </button>
        <button type="button" aria-pressed={mode === "lien"} onClick={() => setMode("lien")} className={`rounded-2xl p-4 text-left ring-2 ${mode === "lien" ? "bg-primaire-doux ring-primaire" : "ring-bordure"}`}>
          <span className="block font-titre text-lg font-semibold">🔗 Coller un lien</span>
          <span className="text-sm text-texte-doux">Un examen préparé par Claude à partir de tes photos (questions plus variées).</span>
        </button>
      </div>
      {mode === "scan" && <Scanner matieres={matieres} onBrouillon={onBrouillon} />}
      {mode === "lien" && <Importer onImporte={onImporte} />}
    </section>
  );
}

function Importer({ onImporte }: { onImporte: (noms: string) => void }) {
  const [texte, setTexte] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const code = texte.match(/revision=([A-Za-z0-9_-]+)/)?.[1] ?? texte.trim();
        const recues = await decoderRevisions(code);
        if (!recues) return setErreur("Ce lien n'est pas une révision KidsSchool valide.");
        installerRevisions(recues);
        setErreur(null);
        setTexte("");
        onImporte(recues.map((m) => `${m.icone} ${m.nom} (${m.examens.length} examen${m.examens.length > 1 ? "s" : ""})`).join(", "));
      }}
    >
      <p className="text-sm text-texte-doux">Colle ici le lien que Claude t&apos;a donné. Tu peux aussi simplement ouvrir ce lien : il s&apos;importe tout seul.</p>
      <textarea className={`${champ} h-24 py-3 text-base`} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="https://…/#revision=…" />
      {erreur && <p role="alert" className="rounded-2xl bg-accent-doux px-4 py-3 font-semibold text-accent">{erreur}</p>}
      <button type="submit" className={boutonSecondaire}>Importer</button>
    </form>
  );
}

function Matiere({ m, d, brouillon, onFermer }: { m: MatiereRevision; d: Donnees; brouillon?: ExamenRevision; onFermer: () => void }) {
  // brouillon : examen créé par le scanner, pas encore enregistré (le parent le vérifie d'abord).
  const [edition, setEdition] = useState<ExamenRevision | "nouveau" | null>(brouillon ?? null);
  const [message, setMessage] = useState<string | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);

  if (edition) {
    return (
      <EditeurExamen
        examen={edition === "nouveau" ? undefined : edition}
        aVerifier={edition !== "nouveau" && !m.examens.some((x) => x.id === edition.id)}
        onAnnuler={() => setEdition(null)}
        onEnregistrer={(ex) => {
          enregistrerRevision({ ...m, examens: m.examens.some((x) => x.id === ex.id) ? m.examens.map((x) => (x.id === ex.id ? ex : x)) : [...m.examens, ex] });
          setEdition(null);
          setMessage(`Examen « ${ex.titre} » enregistré ✓`);
        }}
      />
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <button type="button" className={`${petitBouton} self-start`} onClick={onFermer}>← Toutes les matières</button>
      <div className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-1 ring-bordure">
        <h2 className="text-2xl font-semibold">{m.icone} {m.nom}</h2>
        <ChoixEnfants d={d} valeur={m.profils} onChange={(profils) => enregistrerRevision({ ...m, profils })} />
        <button
          type="button"
          className={`${boutonPrincipal} min-h-12 text-base`}
          onClick={async () => partager(lienRevisions(await encoderRevisions([m])), `Nouvelle révision KidsSchool : ${m.nom}. Ouvre ce lien sur ton appareil :`, setMessage)}
        >
          📲 Envoyer cette matière aux appareils des enfants
        </button>
        <p className="text-sm text-texte-doux">À refaire après chaque nouvel examen : l&apos;enfant ouvre le lien et la révision s&apos;ajoute sur son appareil.</p>
      </div>

      {message && <p role="status" className="break-all rounded-2xl bg-primaire-doux px-4 py-3 font-semibold">{message}</p>}

      <ul className="flex flex-col gap-3">
        {m.examens.map((e) => (
          <li key={e.id} className="rounded-3xl bg-surface p-4 ring-1 ring-bordure">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-titre text-lg font-semibold">📝 {e.titre} <span className="font-sans text-sm text-texte-doux">· {e.questions.length} questions</span></p>
              <div className="flex gap-2">
                <button type="button" className={petitBouton} onClick={() => setApercu(apercu === e.id ? null : e.id)}>{apercu === e.id ? "Masquer" : "Voir"}</button>
                <button type="button" className={petitBouton} onClick={() => setEdition(e)}>Modifier</button>
                <button type="button" className="rounded-xl px-3 text-sm font-bold text-rose-600" onClick={() => { if (confirm(`Supprimer l'examen « ${e.titre} » ?`)) enregistrerRevision({ ...m, examens: m.examens.filter((x) => x.id !== e.id) }); }}>Supprimer</button>
              </div>
            </div>
            {apercu === e.id && (
              <ol className="mt-3 flex list-decimal flex-col gap-2 pl-6 text-sm">
                {e.questions.map((q, i) => (
                  <li key={i}><strong>{q.enonce}</strong> → <span className="text-emerald-700 dark:text-emerald-300">{q.type === "choix" ? q.bonne : q.type === "saisie" ? q.acceptees.join(" / ") : q.type === "redaction" ? q.modele : ""}</span></li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className={boutonPrincipal} onClick={() => setEdition("nouveau")}>➕ Créer un examen moi-même</button>
    </section>
  );
}

// ── Éditeur d'examen ─────────────────────────────────────────
type Brouillon = {
  type: "choix" | "vraifaux" | "saisie" | "redaction";
  enonce: string;
  bonne: string;
  autres: string;
  explication: string;
};
const vide = (): Brouillon => ({ type: "choix", enonce: "", bonne: "", autres: "", explication: "" });

function versQuestion(b: Brouillon): Question | null {
  const enonce = b.enonce.trim();
  const explication = b.explication.trim() || "Revois ta fiche de révision.";
  if (!enonce || !b.bonne.trim()) return null;
  if (b.type === "vraifaux") return { type: "choix", consigne: "Vrai ou faux ?", enonce, bonne: b.bonne === "Faux" ? "Faux" : "Vrai", autres: [b.bonne === "Faux" ? "Vrai" : "Faux"], explication };
  if (b.type === "choix") {
    const autres = b.autres.split("\n").map((x) => x.trim()).filter(Boolean);
    if (!autres.length) return null;
    return { type: "choix", consigne: "Choisis la bonne réponse", enonce, bonne: b.bonne.trim(), autres, explication };
  }
  if (b.type === "saisie") return { type: "saisie", consigne: "Écris la réponse", enonce, acceptees: b.bonne.split(";").map((x) => x.trim()).filter(Boolean), explication };
  const criteres: Critere[] = b.autres.split("\n").map((x) => x.trim()).filter(Boolean).map((ligne) => ({
    idee: ligne,
    mots: ligne.split(",").map((m) => m.trim()).filter(Boolean),
    siAbsent: `Il manque une idée importante : ${ligne}.`,
  }));
  if (!criteres.length) return null;
  return { type: "redaction", consigne: "Réponds par écrit, en phrases complètes", enonce, modele: b.bonne.trim(), criteres, minMots: 6, explication };
}

function versBrouillon(q: Question): Brouillon {
  if (q.type === "choix" && q.consigne === "Vrai ou faux ?") return { type: "vraifaux", enonce: q.enonce, bonne: q.bonne, autres: "", explication: q.explication };
  if (q.type === "choix") return { type: "choix", enonce: q.enonce, bonne: q.bonne, autres: q.autres.join("\n"), explication: q.explication };
  if (q.type === "saisie") return { type: "saisie", enonce: q.enonce, bonne: q.acceptees.join(" ; "), autres: "", explication: q.explication };
  if (q.type === "redaction") return { type: "redaction", enonce: q.enonce, bonne: q.modele, autres: q.criteres.map((c) => c.mots.join(", ")).join("\n"), explication: q.explication };
  return vide();
}

function EditeurExamen({ examen, aVerifier, onAnnuler, onEnregistrer }: { examen?: ExamenRevision; aVerifier?: boolean; onAnnuler: () => void; onEnregistrer: (e: ExamenRevision) => void }) {
  const [titre, setTitre] = useState(examen?.titre ?? "");
  const [notes, setNotes] = useState(examen?.notes ?? "");
  const [brouillons, setBrouillons] = useState<Brouillon[]>(examen ? examen.questions.map(versBrouillon) : [vide()]);
  const [erreur, setErreur] = useState<string | null>(null);
  const maj = (i: number, champs: Partial<Brouillon>) => setBrouillons(brouillons.map((b, k) => (k === i ? { ...b, ...champs } : b)));

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const questions = brouillons.map(versQuestion);
        const incomplete = questions.findIndex((q) => !q);
        if (!titre.trim()) return setErreur("Donne un titre à l'examen.");
        if (incomplete >= 0) return setErreur(`La question ${incomplete + 1} est incomplète.`);
        onEnregistrer({ id: examen?.id ?? nouvelId(), titre: titre.trim(), notes: notes.trim() || undefined, questions: questions as Question[], creeLe: examen?.creeLe ?? Date.now() });
      }}
    >
      <div className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-2 ring-primaire">
        <h2 className="text-2xl font-semibold">{aVerifier ? "🔍 Vérifie l'examen proposé" : examen ? "✏️ Modifier l'examen" : "📝 Nouvel examen"}</h2>
        {aVerifier && <p className="rounded-2xl bg-amber-100 p-3 text-sm font-semibold text-amber-950 dark:bg-amber-950 dark:text-amber-50">Créé automatiquement à partir des photos : relis chaque question, corrige les mots mal lus, retire celles qui ne sont pas utiles (✕), puis enregistre.</p>}
        <label htmlFor="titre-examen" className="font-semibold">Titre</label>
        <input id="titre-examen" className={champ} value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Chapitre 3 — La Nouvelle-France" />
        <label htmlFor="notes-examen" className="font-semibold">Fiche de révision (facultatif)</label>
        <textarea id="notes-examen" className={`${champ} h-auto min-h-28 py-3 text-base`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Les notions importantes du cahier, que l'enfant lira avant l'examen." />
      </div>

      {brouillons.map((b, i) => (
        <fieldset key={i} className="flex flex-col gap-2 rounded-3xl bg-surface p-4 ring-1 ring-bordure">
          <legend className="sr-only">Question {i + 1}</legend>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-titre text-lg font-semibold">Question {i + 1}</p>
            <div className="flex gap-2">
              <select aria-label={`Type de la question ${i + 1}`} className="h-10 rounded-xl border-2 border-bordure bg-surface px-2 font-semibold" value={b.type} onChange={(e) => maj(i, { type: e.target.value as Brouillon["type"], bonne: e.target.value === "vraifaux" ? "Vrai" : b.bonne })}>
                <option value="choix">Choix multiple</option>
                <option value="vraifaux">Vrai ou faux</option>
                <option value="saisie">Réponse courte</option>
                <option value="redaction">Réponse écrite</option>
              </select>
              {brouillons.length > 1 && <button type="button" aria-label={`Retirer la question ${i + 1}`} className="rounded-xl px-2 font-bold text-rose-600" onClick={() => setBrouillons(brouillons.filter((_, k) => k !== i))}>✕</button>}
            </div>
          </div>
          <textarea aria-label={`Énoncé de la question ${i + 1}`} rows={2} className={`${champ} h-auto min-h-14 py-2 text-base`} value={b.enonce} onChange={(e) => maj(i, { enonce: e.target.value })} placeholder="La question" />
          {b.type === "vraifaux" ? (
            <div className="flex gap-2">
              {["Vrai", "Faux"].map((v) => (
                <button key={v} type="button" aria-pressed={b.bonne === v} onClick={() => maj(i, { bonne: v })} className={`flex-1 rounded-xl py-2 font-bold ring-2 ${b.bonne === v ? "bg-emerald-100 ring-emerald-500 dark:bg-emerald-950" : "ring-bordure"}`}>{v}</button>
              ))}
            </div>
          ) : (
            <input
              aria-label={`Bonne réponse de la question ${i + 1}`}
              className={champ}
              value={b.bonne}
              onChange={(e) => maj(i, { bonne: e.target.value })}
              placeholder={b.type === "saisie" ? "Bonne réponse (plusieurs possibles, séparées par ;)" : b.type === "redaction" ? "Réponse modèle" : "Bonne réponse"}
            />
          )}
          {(b.type === "choix" || b.type === "redaction") && (
            <textarea
              aria-label={b.type === "choix" ? `Mauvaises réponses de la question ${i + 1}` : `Idées attendues de la question ${i + 1}`}
              className={`${champ} h-auto min-h-20 py-2 text-base`}
              value={b.autres}
              onChange={(e) => maj(i, { autres: e.target.value })}
              placeholder={b.type === "choix" ? "Mauvaises réponses (une par ligne)" : "Idées attendues : une par ligne, avec les mots-clés séparés par des virgules (ex. lumière, soleil)"}
            />
          )}
          <input aria-label={`Explication de la question ${i + 1}`} className={champ} value={b.explication} onChange={(e) => maj(i, { explication: e.target.value })} placeholder="Explication (montrée après la réponse)" />
        </fieldset>
      ))}

      <button type="button" className={boutonSecondaire} onClick={() => setBrouillons([...brouillons, vide()])}>➕ Ajouter une question</button>
      {erreur && <p role="alert" className="rounded-2xl bg-accent-doux px-4 py-3 font-semibold text-accent">{erreur}</p>}
      <div className="flex gap-2">
        <button type="submit" className={`${boutonPrincipal} flex-1`}>💾 Enregistrer l&apos;examen</button>
        <button type="button" className={boutonSecondaire} onClick={onAnnuler}>Annuler</button>
      </div>
    </form>
  );
}
