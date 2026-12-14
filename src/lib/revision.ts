// Transforme un examen de révision (créé par un parent) en « unité » jouable par la page de leçon.
// Un examen est une BANQUE de questions : chaque séance en pioche une partie, celles jamais vues d'abord,
// une seule question par phrase du cahier avant d'y revenir.
import { cleQuestion, melanger } from "@/contenu/outils";
import type { Matiere, MatiereId, Question, Unite } from "@/contenu/types";
import { PAR_SEANCE } from "./examenAuto";
import type { Donnees, ExamenRevision } from "./stockage";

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

export function uniteDeRevision(d: Donnees | null, matiereId: string | null, examenId: string | null) {
  const m = d?.revisions?.find((x) => x.id === matiereId);
  const e = m?.examens.find((x) => x.id === examenId);
  if (!d || !m || !e) return null;
  const vues = new Map<string, number>();
  for (const r of d.resultats.filter((x) => x.profilId === d.profilActif && x.uniteId === e.id)) {
    for (const x of r.reponses) vues.set(cleQuestion(x.question), Math.max(vues.get(cleQuestion(x.question)) ?? 0, r.fin));
  }
  const unite: Unite = {
    id: e.id,
    titre: e.titre,
    icone: m.icone,
    description: "",
    nombreQuestions: questionsParSeance(e),
    produire: (_niveau, nombre, h) => piocher(e.questions, nombre, h, vues),
  };
  const matiere: Matiere = { id: `perso:${m.id}` as unknown as MatiereId, nom: m.nom, icone: m.icone, couleur: "vert", slogan: "", unites: [unite] };
  return { matiere, unite, revision: m, examen: e };
}
