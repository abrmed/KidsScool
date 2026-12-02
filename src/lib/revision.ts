// Transforme un examen de révision (créé par un parent) en « unité » jouable par la page de leçon.
import { melanger } from "@/contenu/outils";
import type { Matiere, MatiereId, Unite } from "@/contenu/types";
import type { Donnees } from "./stockage";

export function uniteDeRevision(d: Donnees | null, matiereId: string | null, examenId: string | null) {
  const m = d?.revisions?.find((x) => x.id === matiereId);
  const e = m?.examens.find((x) => x.id === examenId);
  if (!m || !e) return null;
  const unite: Unite = {
    id: e.id,
    titre: e.titre,
    icone: m.icone,
    description: "",
    nombreQuestions: e.questions.length,
    // Toutes les questions de l'examen, dans un ordre différent à chaque fois.
    produire: (_niveau, _nombre, h) => melanger(h, e.questions),
  };
  const matiere: Matiere = { id: `perso:${m.id}` as unknown as MatiereId, nom: m.nom, icone: m.icone, couleur: "vert", slogan: "", unites: [unite] };
  return { matiere, unite, revision: m, examen: e };
}
