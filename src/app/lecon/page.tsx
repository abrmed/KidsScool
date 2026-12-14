"use client";
// Une leçon : après chaque réponse, l'élève voit tout de suite si c'est juste, avec une explication.
// À la fin : score, étoiles et points. Les parents retrouvent tout dans l'Espace parents.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { BlocTexte } from "@/components/BlocTexte";
import { Dictee } from "@/components/Dictee";
import { Chargement, boutonPrincipal, boutonSecondaire, champ } from "@/components/ui";
import { CONSIGNES_ANNOTATION, QUESTIONS_PAR_LECON, compterMots, estNiveau, niveauAffiche, trouverTexte, trouverUnite, niveauContenu } from "@/contenu";
import { cleQuestion, creerHasard, melanger } from "@/contenu/outils";
import { NOMS_NIVEAUX, type Annotation, type Niveau, type Question } from "@/contenu/types";
import { afficherScore, bonneReponse, etoiles, evaluer } from "@/lib/correction";
import { encoderFiche, lienFiche } from "@/lib/fiche";
import { activiteSuivante, parcoursDe } from "@/lib/parcours";
import { niveauSuivant, reussite } from "@/contenu/parcours";
import { uniteDeRevision } from "@/lib/revision";
import { deposerEnAttente, synchroActive } from "@/lib/synchro";
import { enregistrerResultat, lireDonnees, marquerEnvoyees, nouvelId, pointsLecon, useDonnees, type ReponseEleve, type Resultat } from "@/lib/stockage";

export default function PageLecon() {
  return (
    <Suspense fallback={<Chargement />}>
      <Lecon />
    </Suspense>
  );
}

function Lecon() {
  const params = useSearchParams();
  const router = useRouter();
  const d = useDonnees();
  // Révision créée par un parent (…/lecon/?perso=matière&e=examen) ou unité du programme.
  const enRevision = params.has("perso");
  const persoId = params.get("perso"), examenId = params.get("e");
  // Mémorisé : l'ordre des questions ne doit pas changer pendant la leçon.
  const etapeRevision = Number(params.get("etape")) || undefined;
  const revision = useMemo(() => (enRevision ? uniteDeRevision(d, persoId, examenId, etapeRevision) : null), [enRevision, d, persoId, examenId, etapeRevision]);
  const trouve = enRevision ? revision : trouverUnite(params.get("m"), params.get("u"));
  const profilId = d?.profilActif ?? "";
  // Parcours sans fin (…&p=étape) : difficulté et texte fixés par l'étape.
  const etape = d && !enRevision && trouve && params.get("p")
    ? parcoursDe(d, profilId, trouve.matiere).find((e) => e.numero === Number(params.get("p")) && e.activites.includes(trouve.unite.id)) ?? null
    : null;
  const n = enRevision ? 3 : etape ? niveauAffiche(etape.contenu) : Number(params.get("n"));
  const niveau: Niveau | null = estNiveau(n) ? n : null;
  const profil = d?.profils.find((p) => p.id === d.profilActif);

  // Questions tirées une seule fois au début de la leçon.
  const [graine] = useState(() => Date.now());
  const [debut] = useState(() => Date.now());
  const donneesPretes = d !== null;
  const questions = useMemo(() => {
    if (!trouve || !niveau) return [];
    const hasard = creerHasard(graine);
    const nombre = trouve.unite.nombreQuestions ?? QUESTIONS_PAR_LECON;
    if (etape) {
      // Questions déjà vues dans le parcours (étapes précédentes) : on en propose d'autres.
      const eviter = new Set(d!.resultats.filter((r) => r.profilId === profilId && r.parcours && r.matiere === trouve.matiere.id).flatMap((r) => r.reponses.map((x) => cleQuestion(x.question))));
      return trouve.unite.produireTexte && etape.lecture
        ? trouve.unite.produireTexte(etape.lecture.texteId, nombre, hasard, eviter)
        : trouve.unite.produire(etape.contenu, nombre, hasard, eviter);
    }
    const contenu = enRevision ? niveau : niveauContenu(niveau, trouve.unite.id, hasard);
    return trouve.unite.produire(contenu, nombre, hasard);
    // Calculées une seule fois par leçon : elles ne doivent pas changer quand les données de l'appareil changent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trouve?.matiere.id, trouve?.unite.id, niveau, graine, enRevision, etape?.numero, donneesPretes]);
  const [reponses, setReponses] = useState<ReponseEleve[]>([]);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [enregistree, setEnregistree] = useState(false);
  const [pret, setPret] = useState<{ resultat: Resultat; lien: string } | null>(null);
  const [annotations, setAnnotations] = useState<Record<string, Annotation>>({});
  // Défi concentration (lecture, niveau 3 et plus) : on lit tout le texte avant les questions.
  const [lecture, setLecture] = useState<{ tempsLecture: number; defiMemoire: boolean } | null>(null);
  const [envoi, setEnvoi] = useState<"envoyee" | "annulee" | "impossible" | null>(null);
  /** Envoi automatique vers l'Espace parents (sans bouton). */
  const [depot, setDepot] = useState<"encours" | "ok" | "attente" | null>(null);

  useEffect(() => {
    if (d && (!profil || !trouve || !niveau)) router.replace(profil ? "/accueil/" : "/");
  }, [d, profil, trouve, niveau, router]);
  if (!d || !profil || !trouve || !niveau || questions.length === 0) return <Chargement />;

  const { matiere, unite } = trouve;
  const retour = enRevision ? `/revision/?m=${params.get("perso")}` : `/matiere/?m=${matiere.id}`;

  const prochaine = etape && resultat ? activiteSuivante(d, profil.id, matiere, etape.numero, unite.id) : null;
  const suivant = prochaine ? `/lecon/?m=${matiere.id}&u=${prochaine.uniteId}&p=${prochaine.numero}` : undefined;
  // Fin d'une étape : bilan et difficulté de la prochaine étape (selon les points).
  const etapeFinie = etape && resultat ? parcoursDe(d, profil.id, matiere).find((e) => e.numero === etape.numero) : undefined;
  const bilan = etapeFinie && etapeFinie.activites.every((u) => etapeFinie.faites[u]) ? (() => {
    const pct = Math.round(reussite(etapeFinie) * 100);
    const n2 = niveauSuivant(etapeFinie);
    return `🎉 Étape ${etapeFinie.numero} terminée avec ${pct} % de réussite ! ${n2 > etapeFinie.contenu ? "🚀 La prochaine étape sera plus difficile." : n2 < etapeFinie.contenu ? "💪 La prochaine étape sera un peu plus facile, pour bien pratiquer." : "La prochaine étape restera au même niveau."}`;
  })() : undefined;
  if (resultat) return <EcranFin resultat={resultat} retour={retour} envoi={envoi} depot={depot} suivant={suivant} bilan={bilan} />;

  const texteLecon = trouverTexte(questions.find((q) => q.texteId)?.texteId);
  if (texteLecon && niveau >= 3 && !lecture) {
    return (
      <PhaseLecture
        texte={texteLecon}
        niveau={niveau}
        retour={retour}
        annotations={annotations[texteLecon.id]}
        onAnnotations={(a) => setAnnotations((x) => ({ ...x, [texteLecon.id]: a }))}
        onTermine={(tempsLecture, defiMemoire) => setLecture({ tempsLecture, defiMemoire })}
      />
    );
  }

  const index = reponses.length;
  const question = questions[index];

  function avecReponse(donnee: string, demarche?: string): ReponseEleve[] {
    const ev = evaluer(question, donnee);
    return [
      ...reponses,
      {
        question,
        donnee,
        correcte: ev.points === 1,
        points: ev.points,
        commentaires: ev.commentaires,
        bonneReponse: bonneReponse(question),
        ...(demarche ? { demarche } : {}),
      },
    ];
  }

  function construireResultat(nouvelles: ReponseEleve[]): Resultat {
    const score = nouvelles.reduce((t, r) => t + (r.points ?? 0), 0);
    return {
      id: nouvelId(),
      envoi: "attente",
      profilId: profil!.id,
      prenom: profil!.prenom,
      matiere: matiere.id,
      matiereNom: matiere.nom,
      uniteId: unite.id,
      uniteTitre: etape ? `Parcours · étape ${etape.numero} (difficulté ${etape.contenu}/5) · ${unite.titre}` : unite.titre,
      ...(etape ? { parcours: etape.numero } : {}),
      niveau: niveau!,
      debut,
      fin: Date.now(),
      score,
      total: nouvelles.length,
      reponses: nouvelles,
      ...(Object.keys(annotations).length ? { annotations } : {}),
      ...(lecture ? { tempsLecture: lecture.tempsLecture, defiMemoire: lecture.defiMemoire } : {}),
    };
  }

  /** Dernière question corrigée : on prépare déjà la fiche, pour que l'envoi s'ouvre au toucher suivant. */
  function preparerFiche(donnee: string, demarche?: string) {
    const r = construireResultat(avecReponse(donnee, demarche));
    encoderFiche(r).then((code) => setPret({ resultat: r, lien: lienFiche(code) }));
  }

  function repondre(donnee: string, demarche?: string) {
    const nouvelles = avecReponse(donnee, demarche);
    setReponses(nouvelles);
    if (nouvelles.length === questions.length && !enregistree) {
      const r = pret?.resultat ?? construireResultat(nouvelles);
      if (synchroActive(d)) {
        // Envoi automatique : le résultat part tout seul vers l'Espace parents (aucun bouton pour l'enfant).
        enregistrerResultat(r, etoiles(r.score, r.total), etape ?? undefined);
        setDepot("encours");
        deposerEnAttente(lireDonnees()).then((n) => setDepot(n ? "ok" : "attente")).catch(() => setDepot("attente"));
        setEnregistree(true);
        setResultat(r);
        return;
      }
      // Sans synchronisation : la fenêtre de partage s'ouvre avec la fiche : la fenêtre de partage s'ouvre avec la fiche (le téléphone exige un dernier « Envoyer »).
      if (pret && typeof navigator !== "undefined" && navigator.share) {
        navigator
          .share({ title: "KidsSchool : fiche de résultats", text: texteFiche(r), url: pret.lien })
          .then(() => { setEnvoi("envoyee"); marquerEnvoyees([r.id]); })
          .catch((e: Error) => setEnvoi(e.name === "AbortError" ? "annulee" : "impossible"));
      } else {
        setEnvoi("impossible");
      }
      enregistrerResultat(r, etoiles(r.score, r.total), etape ?? undefined);
      setEnregistree(true);
      setResultat(r);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-6 sm:py-10">
      <div className="flex items-center gap-3">
        <Link href={retour} aria-label="Quitter la leçon" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-xl font-bold shadow-sm ring-1 ring-bordure hover:bg-primaire-doux">
          ✕
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-bordure" role="progressbar" aria-valuenow={index} aria-valuemin={0} aria-valuemax={questions.length} aria-label="Progression de la leçon">
          <div className="h-full rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 transition-all duration-500" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
        <span className="font-titre font-semibold text-texte-doux">{index + 1}/{questions.length}</span>
      </div>

      <p className="text-sm font-bold text-texte-doux">
        {matiere.icone} {enRevision ? `Révision · ${matiere.nom} · ${unite.titre}` : etape ? `Étape ${etape.numero} · ${unite.titre} · ${NOMS_NIVEAUX[niveau]}` : `${unite.titre} · ${NOMS_NIVEAUX[niveau]}`}
      </p>

      {/* La clé force un nouvel affichage (et l'animation) à chaque question. */}
      <CarteQuestion
        key={index}
        question={question}
        graine={graine + index}
        onValider={repondre}
        onCorrige={index === questions.length - 1 ? preparerFiche : undefined}
        derniere={index === questions.length - 1}
        annotations={question.texteId ? annotations[question.texteId] : undefined}
        onAnnotations={(a) => question.texteId && setAnnotations((x) => ({ ...x, [question.texteId!]: a }))}
        consigneAnnotation={CONSIGNES_ANNOTATION[niveau]}
        cacherTexte={lecture?.defiMemoire}
      />
    </main>
  );
}

function CarteQuestion({
  question,
  graine,
  onValider,
  onCorrige,
  derniere,
  annotations,
  onAnnotations,
  consigneAnnotation,
  cacherTexte,
}: {
  question: Question;
  graine: number;
  onValider: (r: string, demarche?: string) => void;
  onCorrige?: (r: string, demarche?: string) => void;
  derniere: boolean;
  annotations?: Annotation;
  onAnnotations?: (a: Annotation) => void;
  consigneAnnotation?: string;
  cacherTexte?: boolean;
}) {
  const [valeur, setValeur] = useState("");
  const [demarche, setDemarche] = useState("");
  const avecDemarche = question.type === "saisie" && !!question.demarche;
  const [choisis, setChoisis] = useState<number[]>([]); // indices des tuiles (questions « ordre »)
  const [correction, setCorrection] = useState<ReturnType<typeof evaluer> | null>(null);

  const options = useMemo(() => (question.type === "choix" ? melanger(creerHasard(graine), [question.bonne, ...question.autres]) : []), [question, graine]);
  const tuiles = useMemo(() => (question.type === "ordre" ? melanger(creerHasard(graine), [...question.mots, ...(question.intrus ?? [])]) : []), [question, graine]);

  const reponse = question.type === "ordre" ? choisis.map((i) => tuiles[i]).join(" ") : valeur;
  const nbMots = valeur.trim().split(/\s+/).filter(Boolean).length;
  const pret = reponse.trim().length > 0 && (!avecDemarche || demarche.trim().length >= 3) && !correction;

  function valider() {
    if (!pret) return;
    setCorrection(evaluer(question, reponse));
    onCorrige?.(reponse, avecDemarche ? demarche : undefined);
  }

  const texte = trouverTexte(question.texteId);

  return (
    <section className="flex flex-1 animate-apparaitre flex-col gap-5">
      {texte && !cacherTexte && <BlocTexte texte={texte} annotations={annotations} onAnnotations={onAnnotations} consigne={consigneAnnotation} />}
      {texte && cacherTexte && <p className="rounded-2xl bg-amber-100 px-4 py-2 font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-100">⭐ Défi mémoire : réponds sans revoir le texte !</p>}
      <div>
        <p className="font-bold uppercase tracking-wide text-primaire">{question.consigne}</p>
        <h1 className={`mt-1 font-semibold leading-snug ${texte ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"}`}>{question.enonce}</h1>
      </div>

      {question.type === "choix" && (
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Réponses possibles">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={valeur === o}
              onClick={() => !correction && setValeur(o)}
              disabled={!!correction}
              className={`min-h-16 rounded-2xl border-2 px-4 py-3 text-left text-lg font-bold shadow-[0_4px_0] transition active:translate-y-0.5 active:shadow-[0_1px_0] ${
                correction && o === question.bonne
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 shadow-emerald-600/40 dark:bg-emerald-950 dark:text-emerald-100"
                  : correction && valeur === o
                    ? "border-rose-500 bg-rose-50 text-rose-800 shadow-rose-600/40 dark:bg-rose-950 dark:text-rose-100"
                    : valeur === o
                      ? "border-primaire bg-primaire-doux text-primaire shadow-primaire/40"
                      : "border-bordure bg-surface shadow-bordure hover:bg-fond"
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      )}

      {avecDemarche && (
        <div className="flex flex-col gap-2">
          <label htmlFor="demarche" className="font-titre text-lg font-semibold">✏️ Ta démarche</label>
          <textarea
            id="demarche"
            rows={6}
            readOnly={!!correction}
            placeholder={"Écris tes étapes et tes calculs, par exemple :\n1) Il manque 1 800 − 645 = 1 155 $\n2) 1 155 ÷ 1,25 = …"}
            value={demarche}
            onChange={(e) => setDemarche(e.target.value)}
            className={`${champ} h-auto min-h-40 py-3 text-lg leading-relaxed`}
          />
          <p className="text-sm font-semibold text-texte-doux">Tes parents verront ta démarche. Écris-la avant de donner ta réponse finale.</p>
          <label htmlFor="reponse" className="mt-2 font-titre text-lg font-semibold">🎯 Ta réponse finale</label>
        </div>
      )}

      {question.type === "saisie" && (
        <form onSubmit={(e) => { e.preventDefault(); valider(); }}>
          <label htmlFor="reponse" className="sr-only">Ta réponse</label>
          <input
            id="reponse"
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            inputMode="text"
            placeholder="Écris ta réponse ici"
            value={valeur}
            readOnly={!!correction}
            onChange={(e) => setValeur(e.target.value)}
            className={`${champ} h-16 text-2xl`}
          />
        </form>
      )}

      {question.type === "redaction" && (
        <div className="flex flex-col gap-2">
          <label htmlFor="redaction" className="sr-only">Ta réponse écrite</label>
          <textarea
            id="redaction"
            rows={5}
            spellCheck
            autoCapitalize="sentences"
            placeholder="Écris ta réponse en phrases complètes…"
            value={valeur}
            readOnly={!!correction}
            onChange={(e) => setValeur(e.target.value)}
            className={`${champ} h-auto min-h-36 py-3 text-lg leading-relaxed`}
          />
          <p className="text-sm font-semibold text-texte-doux">
            ✍️ {nbMots} mot{nbMots > 1 ? "s" : ""} · Appuie-toi sur le texte (tu peux le relire plus haut).
          </p>
        </div>
      )}

      {question.type === "dictee" && <Dictee phrase={question.phrase} valeur={valeur} onChange={(v) => !correction && setValeur(v)} />}

      {question.type === "ordre" && (
        <div className="flex flex-col gap-4">
          <div className="flex min-h-20 flex-wrap content-start gap-2 border-b-2 border-dashed border-bordure pb-3" aria-label="Ta phrase">
            {choisis.length === 0 && <span className="py-2 text-texte-doux">Touche les mots dans le bon ordre…</span>}
            {choisis.map((i, pos) => (
              <button key={`${i}-${pos}`} type="button" disabled={!!correction} onClick={() => setChoisis(choisis.filter((_, p) => p !== pos))} className="rounded-xl border-2 border-primaire bg-primaire-doux px-3 py-2 text-lg font-bold text-primaire shadow-[0_3px_0] shadow-primaire/30">
                {tuiles[i]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {tuiles.map((t, i) => {
              const utilise = choisis.includes(i);
              return (
                <button key={i} type="button" disabled={utilise || !!correction} onClick={() => setChoisis([...choisis, i])} className={`rounded-xl border-2 px-3 py-2 text-lg font-bold shadow-[0_3px_0] transition ${utilise ? "border-bordure bg-bordure text-transparent shadow-transparent" : "border-bordure bg-surface shadow-bordure hover:bg-fond"}`}>
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {correction && <Retroaction question={question} correction={correction} />}

      {/* Bouton juste sous les réponses (demande du parent : ne pas avoir à descendre tout en bas pour valider). */}
      <div className="pb-2">
        {correction ? (
          <button type="button" autoFocus onClick={() => onValider(reponse, avecDemarche ? demarche : undefined)} className={`${boutonPrincipal} w-full`}>
            {derniere ? "Voir mon score et l'envoyer 🏁" : "Continuer →"}
          </button>
        ) : (
          <button type="button" onClick={valider} disabled={!pret} className={`${boutonPrincipal} w-full`}>
            Valider
          </button>
        )}
      </div>
    </section>
  );
}

/** Défi concentration : lire tout le texte (chronomètre, temps conseillé) avant les questions. */
function PhaseLecture({
  texte,
  niveau,
  retour,
  annotations,
  onAnnotations,
  onTermine,
}: {
  texte: NonNullable<ReturnType<typeof trouverTexte>>;
  niveau: Niveau;
  retour: string;
  annotations?: Annotation;
  onAnnotations: (a: Annotation) => void;
  onTermine: (tempsLecture: number, defiMemoire: boolean) => void;
}) {
  const [debut] = useState(() => Date.now());
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const [defiMemoire, setDefiMemoire] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const mots = compterMots(texte);
  const conseille = Math.max(1, Math.round(mots / 150)); // ≈ 150 mots par minute en lecture attentive
  // Temps minimum avant de passer aux questions (pour éviter de « sauter » la lecture).
  const test = typeof window !== "undefined" && (window as unknown as { __KIDSSCHOOL_TEST?: boolean }).__KIDSSCHOOL_TEST;
  const minimum = test ? 0 : Math.round(conseille * 60_000 * 0.4);
  const ecoule = maintenant - debut;
  const reste = Math.max(0, minimum - ecoule);
  const mmss = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`;

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-5 px-4 py-6 sm:py-10">
      <div className="flex items-center gap-3">
        <Link href={retour} aria-label="Quitter la leçon" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-xl font-bold shadow-sm ring-1 ring-bordure hover:bg-primaire-doux">✕</Link>
        <p className="font-titre text-xl font-semibold">🎯 Défi concentration</p>
      </div>
      <section className="rounded-3xl bg-linear-to-br from-emerald-500 to-teal-700 p-5 text-white shadow-lg">
        <p className="font-semibold">Lis tout le texte attentivement avant de répondre. Tu peux l&apos;annoter !</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 font-bold">
          <span>⏱️ {mmss(ecoule)}</span>
          <span>📏 {mots} mots</span>
          <span>🎯 Temps conseillé : environ {conseille} min</span>
        </div>
      </section>
      <BlocTexte texte={texte} annotations={annotations} onAnnotations={onAnnotations} consigne={CONSIGNES_ANNOTATION[niveau]} pleineHauteur />
      {niveau >= 4 && (
        <label className="flex items-start gap-3 rounded-2xl bg-amber-100 p-4 font-semibold text-amber-950 dark:bg-amber-950 dark:text-amber-50">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={defiMemoire} onChange={(e) => setDefiMemoire(e.target.checked)} />
          <span>⭐ <strong>Défi mémoire</strong> : je réponds aux questions sans revoir le texte (+15 points bonus).</span>
        </label>
      )}
      <div className="sticky bottom-0 bg-fond/90 pb-2 pt-3 backdrop-blur">
        <button type="button" disabled={reste > 0} onClick={() => onTermine(Date.now() - debut, defiMemoire)} className={`${boutonPrincipal} w-full`}>
          {reste > 0 ? `Lis encore un peu… (${mmss(reste)})` : "J'ai fini de lire → Questions"}
        </button>
      </div>
    </main>
  );
}

const BRAVO = ["Bravo, c'est juste ! 🎉", "Excellent ! ⭐", "Super, bonne réponse ! 💪", "Parfait ! 🙌"];

/** Correction immédiate : juste ou non, la bonne réponse et l'explication pour comprendre. */
function Retroaction({ question, correction }: { question: Question; correction: ReturnType<typeof evaluer> }) {
  const p = correction.points;
  const ecrit = question.type === "redaction" || question.type === "dictee";
  const style =
    p >= 1
      ? "bg-emerald-50 ring-emerald-400 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-50"
      : p > 0
        ? "bg-amber-50 ring-amber-400 text-amber-950 dark:bg-amber-950/60 dark:text-amber-50"
        : "bg-rose-50 ring-rose-400 text-rose-950 dark:bg-rose-950/60 dark:text-rose-50";
  const titre = p >= 1 ? BRAVO[question.enonce.length % BRAVO.length] : p > 0 ? "Presque ! 🟡" : "Pas tout à fait… 💡";
  return (
    <div role="status" className={`animate-apparaitre rounded-3xl p-5 ring-2 ${style}`}>
      <p className="font-titre text-2xl font-bold">{titre}</p>
      {p < 1 && !ecrit && (
        <p className="mt-2 text-lg"><span className="font-bold">La bonne réponse : </span>{bonneReponse(question)}</p>
      )}
      {!ecrit && (
        <p className="mt-2">
          <span className="font-bold">{question.type === "saisie" && question.demarche ? "Solution complète : " : "Pourquoi ? "}</span>
          {question.explication}
        </p>
      )}
      {ecrit && (
        <>
          <ul className="mt-2 flex flex-col gap-1.5">
            {(correction.commentaires ?? []).map((c, k) => (
              <li key={k} className="rounded-xl bg-white/70 px-3 py-2 font-semibold dark:bg-black/20">{c.ok ? "✅ " : "💡 "}{c.texte}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-bold">{question.type === "dictee" ? "La phrase était :" : "Un exemple de bonne réponse :"}</p>
          <p className="rounded-xl bg-white/70 p-3 text-lg font-semibold dark:bg-black/20">{bonneReponse(question)}</p>
          {question.type === "redaction" && <p className="mt-2 text-sm font-semibold">📬 Tes parents vont aussi lire ta réponse.</p>}
        </>
      )}
    </div>
  );
}

const MESSAGES = [
  { titre: "Chaque essai te fait progresser ! 🌱", texte: "Continue, tu vas y arriver." },
  { titre: "Bien joué, continue ! 💪", texte: "Tu es sur la bonne voie." },
  { titre: "Super travail ! 🌟", texte: "Encore un petit effort pour la couronne." },
  { titre: "Parfait ! 👑", texte: "Tu maîtrises ce niveau !" },
];

const texteFiche = (r: Resultat) =>
  `${r.prenom} a terminé « ${r.uniteTitre} » (niveau ${NOMS_NIVEAUX[r.niveau]}) en ${r.matiereNom} : ${afficherScore(r.score)}/${r.total}. Fiche pour les parents :`;

function EcranFin({ resultat, retour, envoi, depot, suivant, bilan }: { resultat: Resultat; retour: string; envoi: "envoyee" | "annulee" | "impossible" | null; depot: "encours" | "ok" | "attente" | null; suivant?: string; bilan?: string }) {
  const nb = etoiles(resultat.score, resultat.total);
  const msg = MESSAGES[nb];
  const [etat, setEtat] = useState<string | null>(null);
  const [plusTard, setPlusTard] = useState(false);
  const envoyee = envoi === "envoyee" || etat === "Fiche envoyée ! 📨" || etat?.startsWith("Lien copié");

  async function envoyer() {
    const lien = lienFiche(await encoderFiche(resultat));
    try {
      if (navigator.share) {
        await navigator.share({ title: "KidsSchool : fiche de résultats", text: texteFiche(resultat), url: lien });
        setEtat("Fiche envoyée ! 📨");
        marquerEnvoyees([resultat.id]);
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    await copier();
  }

  async function copier() {
    try {
      await navigator.clipboard.writeText(lienFiche(await encoderFiche(resultat)));
      setEtat("Lien copié ✓ Colle-le dans un message à un parent.");
      marquerEnvoyees([resultat.id]);
    } catch {
      setEtat("Impossible de copier sur cet appareil.");
    }
  }

  return (
    <main className="relative mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 overflow-hidden px-4 py-10 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {["🎉", "✨", "⭐", "🎊", "💫", "🌟"].map((e, i) => (
          <span key={i} className="absolute animate-flotter text-4xl" style={{ left: `${8 + i * 16}%`, top: `${6 + (i % 3) * 9}%`, animationDelay: `${i * 0.4}s` }}>{e}</span>
        ))}
      </div>
      <div className="relative animate-apparaitre">
        <p className="text-6xl" aria-hidden>{["🌱", "💪", "🌟", "👑"][nb]}</p>
        <h1 className="mt-2 text-4xl font-bold">{msg.titre}</h1>
        <p className="mt-1 text-lg font-semibold text-texte-doux">{msg.texte}</p>
      </div>

      <div className="relative w-full animate-apparaitre rounded-[2rem] bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-6 text-white shadow-xl" style={{ animationDelay: "120ms" }}>
        <p className="font-semibold text-white/85">Ton score</p>
        <p className="font-titre text-7xl font-bold">
          {afficherScore(resultat.score)}<span className="text-4xl text-white/80">/{resultat.total}</span>
        </p>
        <p className="mt-1 text-4xl" aria-label={`${nb} étoile(s) sur 3`}>{[1, 2, 3].map((k) => (k <= nb ? "⭐" : "☆")).join(" ")}</p>
        <p className="mt-2 font-bold">+{pointsLecon(resultat)} points ⚡{resultat.defiMemoire ? " (dont 15 pour le défi mémoire ⭐)" : ""}</p>
      </div>

      <p className="relative text-sm font-semibold text-texte-doux">
        {resultat.reponses.some((r) => r.question.type === "redaction" || r.question.type === "dictee")
          ? "📬 Tes parents vont lire tes réponses écrites et pourront te laisser un mot."
          : "👨‍👩‍👦 Tes parents peuvent revoir ta leçon dans l'Espace parents."}
      </p>

      <div className="relative flex w-full flex-col gap-3">
        {depot ? (
          <p role="status" className={`rounded-2xl px-4 py-3 font-bold ${depot === "attente" ? "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-50" : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"}`}>
            {depot === "encours" ? "📨 Envoi de tes réponses à tes parents…" : depot === "ok" ? "✅ Tes réponses sont arrivées chez tes parents !" : "⏳ Pas d'Internet pour l'instant : tes réponses partiront toutes seules dès que l'appareil sera connecté."}
          </p>
        ) : envoyee ? (
          <p role="status" className="rounded-2xl bg-emerald-100 px-4 py-3 font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">✅ Ta fiche est partie chez tes parents !</p>
        ) : (
          <>
            {envoi === "annulee" && <p className="font-semibold text-accent">La fiche n&apos;a pas été envoyée. Touche le bouton pour l&apos;envoyer à tes parents :</p>}
            <button type="button" onClick={envoyer} className={boutonPrincipal}>📨 Envoyer ma fiche à mes parents</button>
            <button type="button" onClick={copier} className={boutonSecondaire}>🔗 Copier le lien de la fiche</button>
          </>
        )}
        {etat && etat !== "Fiche envoyée ! 📨" && <p role="status" className="font-semibold text-succes">{etat}</p>}
        {plusTard && !envoyee && <p className="text-sm font-semibold text-texte-doux">⏰ On te le rappellera sur ton accueil.</p>}
        {bilan && <p role="status" className="rounded-2xl bg-primaire-doux px-4 py-3 font-bold">{bilan}</p>}
        {suivant && <a href={(process.env.NEXT_PUBLIC_BASE_PATH ?? "") + suivant} className={boutonPrincipal}>➡️ Activité suivante</a>}
        <div className="grid grid-cols-2 gap-3">
          <Link href={retour} className={boutonSecondaire}>🗺️ Mon chemin</Link>
          <button type="button" onClick={() => window.location.reload()} className={boutonSecondaire}>🔁 Rejouer</button>
        </div>
      </div>

      {/* Fenêtre de rappel : tant que la fiche n'est pas envoyée (envoi annulé ou impossible), on demande à l'enfant de l'envoyer. */}
      {!depot && !envoyee && !plusTard && envoi !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="titre-envoi">
          <div className="w-full max-w-md animate-apparaitre rounded-[2rem] bg-surface p-6 text-center shadow-2xl">
            <p className="text-6xl" aria-hidden>📨</p>
            <h2 id="titre-envoi" className="mt-2 text-2xl font-bold">Envoie tes résultats à tes parents !</h2>
            <p className="mt-2 font-semibold text-texte-doux">
              {envoi === "annulee" ? "Ta fiche n'est pas encore partie. " : ""}Touche le bouton, choisis Messages (ou un parent), puis appuie sur Envoyer.
            </p>
            <button type="button" onClick={envoyer} className={`${boutonPrincipal} mt-5 w-full`}>📨 Envoyer à mes parents</button>
            {!navigator.share && <button type="button" onClick={copier} className={`${boutonSecondaire} mt-3 w-full`}>🔗 Copier le lien</button>}
            <button type="button" onClick={() => setPlusTard(true)} className="mt-3 w-full rounded-2xl py-2 text-sm font-bold text-texte-doux">Plus tard</button>
          </div>
        </div>
      )}
    </main>
  );
}
