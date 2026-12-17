// Transforme un examen de révision (créé par un parent) en « unité » jouable par la page de leçon.
// Un examen est une BANQUE de questions : chaque séance en pioche une partie, celles jamais vues d'abord,
// une seule question par phrase du cahier avant d'y revenir.
import { cleQuestion, melanger } from "@/contenu/outils";
import type { Matiere, MatiereId, Question, Unite } from "@/contenu/types";
import { PAR_SEANCE, phraseUtilisable } from "./examenAuto";
import type { Donnees, ExamenRevision, Resultat } from "./stockage";

// ── Programme de révision progressif (cahier scanné) ─────────
// 5 étapes de plus en plus difficiles ; une étape s'ouvre quand la précédente est réussie à 80 % ou plus.
type Sorte = "vf" | "choix" | "indice" | "saisie";
export type EtapeProgramme = { n: number; nom: string; icone: string; but: string; sortes: Sorte[]; nombre: number };
export const ETAPES_PROGRAMME: EtapeProgramme[] = [
  { n: 1, nom: "Découverte", icone: "🌱", but: "Vrai ou faux : repère les phrases justes.", sortes: ["vf"], nombre: 12 },
  { n: 2, nom: "Choix", icone: "🎯", but: "Choisis le bon mot parmi 4.", sortes: ["choix"], nombre: 15 },
  { n: 3, nom: "Avec indice", icone: "💡", but: "Écris le mot qui manque (1re lettre donnée).", sortes: ["indice"], nombre: 15 },
  { n: 4, nom: "Sans indice", icone: "✍️", but: "Écris le mot qui manque, sans aide.", sortes: ["saisie"], nombre: 15 },
  { n: 5, nom: "Examen final", icone: "🏆", but: "Tout mélangé, comme le vrai examen.", sortes: ["vf", "choix", "saisie"], nombre: 0 },
];
export const SEUIL_ETAPE = 0.8;

const sorteDe = (q: Question): Sorte | null =>
  q.type === "choix" ? (q.consigne === "Vrai ou faux ?" ? "vf" : "choix") : q.type === "saisie" ? "saisie" : null;

/** Un examen scanné (grande banque avec les 3 sortes de questions) devient un programme en 5 étapes. */
export const estProgramme = (e: ExamenRevision) => {
  const n = (s: Sorte) => e.questions.filter((q) => sorteDe(q) === s).length;
  return n("vf") >= 3 && n("choix") >= 3 && n("saisie") >= 3;
};

/** Mot à écrire avec un indice : la première lettre et le nombre de lettres. */
function avecIndice(q: Question): Question {
  if (q.type !== "saisie") return q;
  const mot = q.acceptees[0] ?? "";
  return { ...q, consigne: `Écris le mot qui manque — indice : il commence par « ${mot[0]} » et a ${mot.length} lettres`, enonce: q.enonce.replace("_____", `${mot[0]}${" _".repeat(Math.max(0, mot.length - 1))}`) };
}

function questionsEtape(e: ExamenRevision, etape: EtapeProgramme): Question[] {
  const liste = e.questions.flatMap((q) => {
    const s = sorteDe(q);
    if (s === "saisie" && etape.sortes.includes("indice")) return [avecIndice(q)];
    return s && etape.sortes.includes(s) ? [q] : [];
  });
  return liste.length >= 5 ? liste : e.questions;
}

const resultatsEtape = (d: Donnees, profilId: string, e: ExamenRevision, n: number) =>
  d.resultats.filter((r) => r.profilId === profilId && r.uniteId === `${e.id}#${n}`);

/** État du programme pour un enfant : meilleur score de chaque étape et étapes ouvertes. */
export function etatProgramme(d: Donnees, profilId: string, e: ExamenRevision) {
  let ouverte = true;
  return ETAPES_PROGRAMME.map((etape) => {
    const essais: Resultat[] = resultatsEtape(d, profilId, e, etape.n);
    const meilleur = essais.length ? Math.max(...essais.map((r) => r.score / r.total)) : null;
    const etat = { etape, essais: essais.length, meilleur, ouverte, reussie: meilleur !== null && meilleur >= SEUIL_ETAPE };
    ouverte = ouverte && etat.reussie;
    return etat;
  });
}

/** Nombre de questions d'une séance pour cet examen. */
export const questionsParSeance = (e: ExamenRevision) =>
  Math.min(e.questions.length, e.parSeance ?? (e.questions.length <= 30 ? e.questions.length : PAR_SEANCE));

/** Phrase du cahier d'où vient la question (pour ne pas poser deux fois la même idée dans une séance). */
const phraseDe = (q: Question) => q.explication.match(/« (.*) »/)?.[1] ?? cleQuestion(q);

/** Choisit les questions d'une séance. `vues` : clé de question → dernière fois vue (ms). */
export function piocher(questions: Question[], nombre: number, h: () => number, vues: Map<string, number>): Question[] {
  // Jamais vues d'abord (au hasard), puis les plus anciennement vues.
  const ordre = melanger(h, questions).sort((a, b) => (vues.get(cleQuestion(a)) ?? 0) - (vues.get(cleQuestion(b)) ?? 0));
  const pris: Question[] = [];
  const phrases = new Set<string>();
  for (const q of ordre) {
    if (pris.length >= nombre) break;
    if (!phrases.has(phraseDe(q))) { phrases.add(phraseDe(q)); pris.push(q); }
  }
  for (const q of ordre) {
    if (pris.length >= nombre) break;
    if (!pris.includes(q)) pris.push(q);
  }
  return melanger(h, pris);
}

export function uniteDeRevision(d: Donnees | null, matiereId: string | null, examenId: string | null, numeroEtape?: number) {
  const m = d?.revisions?.find((x) => x.id === matiereId);
  const e = m?.examens.find((x) => x.id === examenId);
  if (!d || !m || !e) return null;
  const etape = numeroEtape && estProgramme(e) ? ETAPES_PROGRAMME.find((x) => x.n === numeroEtape) : undefined;
  const vues = new Map<string, number>();
  for (const r of d.resultats.filter((x) => x.profilId === d.profilActif && (x.uniteId === e.id || x.uniteId.startsWith(`${e.id}#`)))) {
    for (const x of r.reponses) vues.set(cleQuestion(x.question), Math.max(vues.get(cleQuestion(x.question)) ?? 0, r.fin));
  }
  // Examens déjà créés : on écarte les questions faites avec une phrase mal lue (charabia)
  // ou avec une consigne d'exercice des pages imprimées (« identifie… », question à répondre).
  const lisibles = e.questions.filter((q) => { const p = q.explication.match(/« (.*?) »/)?.[1]; return !p || phraseUtilisable(p.replace(/^[eoq]\s+(?=\p{Lu})/u, "")); });
  const propre = lisibles.length >= 5 ? { ...e, questions: lisibles } : e;
  const banque = etape ? questionsEtape(propre, etape) : propre.questions;
  const unite: Unite = {
    id: etape ? `${e.id}#${etape.n}` : e.id,
    titre: etape ? `${e.titre} · ${etape.icone} Étape ${etape.n} : ${etape.nom}` : e.titre,
    icone: m.icone,
    description: "",
    nombreQuestions: Math.min(banque.length, etape && etape.nombre ? etape.nombre : questionsParSeance(e)),
    produire: (_niveau, nombre, h) => piocher(banque, nombre, h, vues),
  };
  const matiere: Matiere = { id: `perso:${m.id}` as unknown as MatiereId, nom: m.nom, icone: m.icone, couleur: "vert", slogan: "", unites: [unite] };
  return { matiere, unite, revision: m, examen: e };
}
