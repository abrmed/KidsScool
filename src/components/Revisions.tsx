"use client";
// Espace parents → Révisions : matières créées par les parents, examens (créés ici ou importés par lien), envoi aux enfants.
import { useState } from "react";
import type { Critere, Question } from "@/contenu/types";
import { decoderRevisions, encoderRevisions, lienRevisions } from "@/lib/fiche";
import {
  avecPrenoms,
  enregistrerRevision,
  examensPrets,
  installerRevisions,
  lireDonnees,
  nouvelId,
  supprimerRevision,
  type Donnees,
  type ExamenRevision,
  type MatiereRevision,
} from "@/lib/stockage";
import { envoyerRevision, envoyerSuppression, synchroActive } from "@/lib/synchro";
import { Scanner } from "./Scanner";
import { Avatar, boutonPrincipal, boutonSecondaire, champ } from "./ui";

const ICONES = ["📘", "🌍", "🔬", "🧪", "🗺️", "🏛️", "🎨", "🎵", "💻", "⚖️", "🌱", "🧠"];
const petitBouton = "rounded-xl px-3 py-2 text-sm font-bold ring-1 ring-bordure hover:bg-primaire-doux";

/** Enregistre la matière sur cet appareil puis l'envoie toute seule aux appareils de la famille (boîte en ligne).
 *  Renvoie : true (envoyée), false (pas d'Internet), null (envoi automatique pas actif sur cet appareil). */
async function sauver(m: MatiereRevision): Promise<boolean | null> {
  const x = enregistrerRevision(m);
  const d = lireDonnees();
  if (!d || !synchroActive(d)) return null;
  return envoyerRevision(d, x);
}

function supprimer(id: string) {
  supprimerRevision(id);
  const d = lireDonnees();
  if (d && synchroActive(d)) envoyerSuppression(d, id).catch(() => {});
}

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
  const revisions = d.revisions ?? [];
  const m = revisions.find((x) => x.id === ouverte);

  if (m) return <Matiere key={m.id} m={m} d={d} onFermer={() => setOuverte(null)} />;

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-3xl bg-surface p-5 ring-1 ring-bordure">
        <h2 className="text-xl font-semibold">📚 Matières de révision</h2>
        <p className="mt-1 text-texte-doux">
          1) Crée une matière (ex. Univers social). 2) Dans la matière, scanne le cahier avec ton téléphone (ou crée l&apos;examen toi-même),
          relis l&apos;examen proposé et touche « Enregistrer ». Les enfants choisis voient la matière dès qu&apos;elle contient un examen relu.
        </p>
      </div>

      {message && <p role="status" className="break-all rounded-2xl bg-primaire-doux px-4 py-3 font-semibold">{message}</p>}

      {revisions.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {revisions.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 rounded-3xl bg-surface p-4 ring-1 ring-bordure">
              <p className="font-titre text-xl font-semibold">{r.icone} {r.nom}</p>
              <p className="text-sm font-semibold text-texte-doux">
                {examensPrets(r).length} examen{examensPrets(r).length > 1 ? "s" : ""} · pour : {r.profils.length ? d.profils.filter((p) => r.profils.includes(p.id)).map((p) => p.prenom).join(", ") : "personne (pas encore assignée)"}
              </p>
              {r.examens.some((e) => e.aVerifier) && <p className="rounded-xl bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950 dark:bg-amber-950 dark:text-amber-50">⚠️ Examen à vérifier : les enfants ne le voient pas encore</p>}
              {!examensPrets(r).length && !r.examens.some((e) => e.aVerifier) && <p className="text-sm font-semibold text-accent">Aucun examen : les enfants ne la voient pas encore.</p>}
              <div className="flex gap-2">
                <button type="button" className={`${boutonSecondaire} min-h-11 flex-1 text-base`} onClick={() => setOuverte(r.id)}>Ouvrir</button>
                <button type="button" className="rounded-xl px-3 text-sm font-bold text-rose-600" onClick={() => { if (confirm(`Supprimer la matière « ${r.nom} » et ses examens sur cet appareil ?`)) supprimer(r.id); }}>Supprimer</button>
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

      <ImporterLien onImporte={(noms) => setMessage(`Importé ✓ ${noms}. Ouvre la matière pour vérifier l'examen et choisir les enfants.`)} />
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
        sauver({ id, nom: nom.trim().slice(0, 40), icone, profils, examens: [], creeLe: Date.now() });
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

/** Examen préparé par Claude (lien « …#revision=… ») à coller ici. */
function ImporterLien({ onImporte }: { onImporte: (noms: string) => void }) {
  return (
    <details className="rounded-3xl bg-surface p-5 ring-1 ring-bordure">
      <summary className="cursor-pointer font-titre text-lg font-semibold">🔗 J&apos;ai un lien d&apos;examen préparé par Claude</summary>
      <div className="mt-3"><Importer onImporte={onImporte} /></div>
    </details>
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
        const apres = lireDonnees();
        if (apres && synchroActive(apres)) for (const r of recues) { const m = apres.revisions?.find((x) => x.id === r.id); if (m) sauver(m); }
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

function Matiere({ m, d, onFermer }: { m: MatiereRevision; d: Donnees; onFermer: () => void }) {
  const [edition, setEdition] = useState<ExamenRevision | "nouveau" | null>(null);
  const [scan, setScan] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const auto = synchroActive(d);
  const prets = examensPrets(m);

  /** Enregistre puis dit clairement si la matière est partie vers les appareils des enfants. */
  const enregistrer = async (nouvelle: MatiereRevision, fait: string) => {
    setMessage(fait);
    const envoi = await sauver(nouvelle);
    if (envoi === true) setMessage(`${fait} ${examensPrets(nouvelle).length ? "Envoyé tout seul aux appareils des enfants ✓" : ""}`.trim());
    else if (envoi === false) setMessage(`${fait} ⚠️ Pas d'Internet : l'envoi aux enfants n'est pas parti. Reviens ici avec Internet et touche « Renvoyer aux enfants ».`);
  };

  if (edition) {
    const nouveau = edition === "nouveau";
    return (
      <EditeurExamen
        examen={nouveau ? undefined : edition}
        aVerifier={!nouveau && !!edition.aVerifier}
        onAnnuler={() => setEdition(null)}
        onEnregistrer={(ex) => {
          const pret = { ...ex, aVerifier: undefined };
          setEdition(null);
          enregistrer({ ...m, examens: m.examens.some((x) => x.id === ex.id) ? m.examens.map((x) => (x.id === ex.id ? pret : x)) : [...m.examens, pret] }, `Examen « ${ex.titre} » enregistré ✓`);
        }}
      />
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <button type="button" className={`${petitBouton} self-start`} onClick={onFermer}>← Toutes les matières</button>
      <div className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-1 ring-bordure">
        <h2 className="text-2xl font-semibold">{m.icone} {m.nom}</h2>
        <ChoixEnfants d={d} valeur={m.profils} onChange={(profils) => enregistrer({ ...m, profils }, "Enfants mis à jour ✓")} />
        {!m.profils.length && <p className="font-semibold text-accent">Coche au moins un enfant, sinon personne ne verra cette matière.</p>}
      </div>

      {message && <p role="status" className="rounded-2xl bg-primaire-doux px-4 py-3 font-semibold">{message}</p>}

      <section className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-2 ring-primaire" aria-labelledby="titre-ajouter">
        <h3 id="titre-ajouter" className="text-xl font-semibold">📥 Ajouter un examen</h3>
        {scan ? (
          <>
            <Scanner
              onExamen={(ex) => {
                // Enregistré tout de suite (rien ne se perd), mais caché aux enfants tant que le parent ne l'a pas relu.
                const brouillon = { ...ex, aVerifier: true };
                enregistrerRevision({ ...m, examens: [...m.examens, brouillon] });
                setScan(false);
                setEdition(brouillon);
              }}
            />
            <button type="button" className={boutonSecondaire} onClick={() => setScan(false)}>Fermer le scanner</button>
          </>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className={boutonPrincipal} onClick={() => setScan(true)}>📷 Scanner le cahier</button>
            <button type="button" className={boutonSecondaire} onClick={() => setEdition("nouveau")}>📝 Créer un examen moi-même</button>
          </div>
        )}
      </section>

      {m.examens.length > 0 && (
        <ul className="flex flex-col gap-3">
          {m.examens.map((e) => (
            <li key={e.id} className={`rounded-3xl bg-surface p-4 ${e.aVerifier ? "ring-2 ring-amber-400" : "ring-1 ring-bordure"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-titre text-lg font-semibold">📝 {e.titre} <span className="font-sans text-sm text-texte-doux">· {e.questions.length} questions</span></p>
                <div className="flex gap-2">
                  {e.aVerifier ? (
                    <button type="button" className={`${petitBouton} bg-amber-100 text-amber-950`} onClick={() => setEdition(e)}>🔍 Vérifier</button>
                  ) : (
                    <>
                      <button type="button" className={petitBouton} onClick={() => setApercu(apercu === e.id ? null : e.id)}>{apercu === e.id ? "Masquer" : "Voir"}</button>
                      <button type="button" className={petitBouton} onClick={() => setEdition(e)}>Modifier</button>
                    </>
                  )}
                  <button type="button" className="rounded-xl px-3 text-sm font-bold text-rose-600" onClick={() => { if (confirm(`Supprimer l'examen « ${e.titre} » ?`)) enregistrer({ ...m, examens: m.examens.filter((x) => x.id !== e.id) }, "Examen supprimé ✓"); }}>Supprimer</button>
                </div>
              </div>
              {e.aVerifier && <p className="mt-2 text-sm font-semibold text-amber-800 dark:text-amber-200">⚠️ Pas encore relu : les enfants ne le voient pas. Touche « Vérifier », puis « Enregistrer ».</p>}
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
      )}

      <div className="flex flex-col gap-2 rounded-3xl bg-surface p-5 ring-1 ring-bordure">
        <h3 className="text-xl font-semibold">📲 Sur les appareils des enfants</h3>
        {!prets.length ? (
          <p className="font-semibold text-texte-doux">Pas encore : ajoute un examen et enregistre-le. Les enfants ne voient pas une matière vide.</p>
        ) : auto ? (
          <>
            <p className="text-texte-doux">Chaque examen enregistré part <strong>tout seul</strong> : la matière apparaît dans « 📚 Mes révisions » de l&apos;enfant à la prochaine ouverture du site (avec Internet).</p>
            <button type="button" className={petitBouton + " self-start"} onClick={() => enregistrer(m, "Renvoyé ✓")}>🔁 Renvoyer aux enfants</button>
          </>
        ) : (
          <p className="text-texte-doux">Envoie le lien ci-dessous à l&apos;enfant, à refaire après chaque nouvel examen.</p>
        )}
        {prets.length > 0 && (
          <button
            type="button"
            className={auto ? `${petitBouton} self-start` : `${boutonPrincipal} min-h-12 text-base`}
            onClick={async () => partager(lienRevisions(await encoderRevisions([{ ...avecPrenoms(d, m), examens: prets }])), `Nouvelle révision KidsSchool : ${m.nom}. Ouvre ce lien sur ton appareil, dans le navigateur où tu fais KidsSchool :`, setMessage)}
          >
            {auto ? "🔗 Envoyer aussi par lien (si elle n'apparaît pas)" : "📲 Envoyer cette matière aux appareils des enfants"}
          </button>
        )}
      </div>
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
  const [parSeance, setParSeance] = useState(examen?.parSeance ? String(examen.parSeance) : "");
  // Grande banque (examen scanné) : liste compacte, une question s'ouvre pour la modifier.
  const [ouverte, setOuverte] = useState<number | null>(null);
  const compacte = brouillons.length > 12;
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
        const n = Number(parSeance);
        onEnregistrer({ id: examen?.id ?? nouvelId(), titre: titre.trim(), notes: notes.trim() || undefined, questions: questions as Question[], creeLe: examen?.creeLe ?? Date.now(), parSeance: n >= 5 ? Math.round(n) : undefined });
      }}
    >
      <div className="flex flex-col gap-3 rounded-3xl bg-surface p-5 ring-2 ring-primaire">
        <h2 className="text-2xl font-semibold">{aVerifier ? "🔍 Vérifie l'examen proposé" : examen ? "✏️ Modifier l'examen" : "📝 Nouvel examen"}</h2>
        {aVerifier && (
          <>
            <p className="rounded-2xl bg-amber-100 p-3 text-sm font-semibold text-amber-950 dark:bg-amber-950 dark:text-amber-50">Créé automatiquement à partir des photos et gardé de côté. Relis chaque question, corrige les mots mal lus, retire celles qui ne sont pas utiles (✕), puis touche « Enregistrer » : c&apos;est à ce moment que les enfants le reçoivent.</p>
            <button type="submit" className={boutonPrincipal}>💾 Enregistrer l&apos;examen (déjà relu)</button>
          </>
        )}
        <label htmlFor="titre-examen" className="font-semibold">Titre</label>
        <input id="titre-examen" className={champ} value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="ex. Chapitre 3 — La Nouvelle-France" />
        <label htmlFor="notes-examen" className="font-semibold">Fiche de révision (facultatif)</label>
        <textarea id="notes-examen" className={`${champ} h-auto min-h-28 py-3 text-base`} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Les notions importantes du cahier, que l'enfant lira avant l'examen." />
        <label htmlFor="par-seance" className="font-semibold">Questions par séance</label>
        <input id="par-seance" type="number" min={5} max={200} inputMode="numeric" className={champ} value={parSeance} onChange={(e) => setParSeance(e.target.value)} placeholder={`Automatique : ${brouillons.length <= 30 ? brouillons.length : 25}`} />
        <p className="text-sm text-texte-doux">
          Banque de <strong>{brouillons.length} questions</strong>. À chaque séance, l&apos;enfant en reçoit une partie au hasard : d&apos;abord celles qu&apos;il n&apos;a jamais vues, puis il revient sur les autres.
        </p>
      </div>

      {compacte && <p className="text-sm font-semibold text-texte-doux">Touche une question pour la corriger ; ✕ pour la retirer.</p>}
      {brouillons.map((b, i) => compacte && ouverte !== i ? (
        <div key={i} className="flex items-start gap-2 rounded-2xl bg-surface p-3 ring-1 ring-bordure">
          <button type="button" className="flex-1 text-left text-sm" onClick={() => setOuverte(i)}>
            <span className="font-bold">{i + 1}. {b.type === "vraifaux" ? "Vrai ou faux : " : ""}{b.enonce}</span>
            <span className="block text-emerald-700 dark:text-emerald-300">→ {b.bonne}</span>
          </button>
          <button type="button" aria-label={`Retirer la question ${i + 1}`} className="rounded-xl px-2 font-bold text-rose-600" onClick={() => { setBrouillons(brouillons.filter((_, k) => k !== i)); setOuverte(null); }}>✕</button>
        </div>
      ) : (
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
