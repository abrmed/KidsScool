// Parcours progressif de Français (demande du parent, 2026-12-02) : 12 étapes ; chaque étape contient
// une lecture (texte, roman ou grand classique), une dictée, des homophones, de la conjugaison, des accords
// et du vocabulaire. La difficulté monte d'une étape à l'autre ; une activité se débloque quand la précédente est faite.
import type { Etape, Niveau } from "./types";

const AUTRES = ["dictee", "homophones", "conjugaison", "accords", "vocabulaire"];
const e = (numero: number, niveau: Niveau, contenu: Niveau, lecture: "comprehension" | "roman" | "classiques", texteId: string): Etape =>
  ({ numero, niveau, contenu, texteId, activites: [lecture, ...AUTRES] });

export const PARCOURS_FRANCAIS: Etape[] = [
  // Facile
  e(1, 2, 1, "roman", "phare-1"),
  e(2, 2, 1, "comprehension", "castor"),
  e(3, 2, 2, "roman", "phare-2"),
  e(4, 2, 2, "classiques", "fables"),
  // Intermédiaire
  e(5, 3, 3, "comprehension", "robotique"),
  e(6, 3, 3, "roman", "phare-3"),
  e(7, 3, 3, "comprehension", "erable"),
  e(8, 3, 3, "classiques", "seguin"),
  // Difficile
  e(9, 4, 4, "comprehension", "sommeil"),
  e(10, 4, 4, "roman", "phare-4"),
  e(11, 4, 5, "classiques", "parure"),
  e(12, 4, 5, "roman", "phare-5"),
];
