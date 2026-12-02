import { anglais } from "./anglais";
import { francais } from "./francais";
import { CATALOGUE_LECTURE, CONSIGNES_ANNOTATION, TEXTES, compterMots, pagesEstimees } from "./lecture";

export { CATALOGUE_LECTURE, CONSIGNES_ANNOTATION, compterMots, pagesEstimees };
import { maths } from "./maths";
import type { Matiere, MatiereId, Niveau, Unite } from "./types";

export const MATIERES: Matiere[] = [anglais, francais, maths];
/** Niveaux proposés à l'élève (décision du 2026-12-02) : Facile, Intermédiaire, Difficile. */
export const NIVEAUX: Niveau[] = [2, 3, 4];
/** Tous les niveaux de contenu (vérification). */
export const NIVEAUX_CONTENU: Niveau[] = [1, 2, 3, 4, 5];

/** Contenu utilisé pour un niveau choisi : « Difficile » tire au hasard le contenu 4 ou 5 ; le roman garde son chapitre 1 au niveau Facile ; les classiques ont un seul texte par niveau. */
export function niveauContenu(niveau: Niveau, uniteId: string, hasard: () => number): Niveau {
  if (niveau >= 4) return uniteId === "classiques" ? 4 : hasard() < 0.5 ? 4 : 5;
  if (niveau <= 2 && uniteId === "roman") return hasard() < 0.5 ? 1 : 2;
  return niveau;
}
/** Niveau montré pour un contenu (catalogue d'impression). */
export const niveauAffiche = (n: Niveau): Niveau => (n <= 2 ? 2 : n === 3 ? 3 : 4);
export const QUESTIONS_PAR_LECON = 8;

export const trouverMatiere = (id: string | null) => MATIERES.find((m) => m.id === id) ?? null;

export function trouverUnite(matiere: MatiereId | string | null, unite: string | null): { matiere: Matiere; unite: Unite } | null {
  const m = trouverMatiere(matiere);
  const u = m?.unites.find((x) => x.id === unite);
  return m && u ? { matiere: m, unite: u } : null;
}

export const estNiveau = (x: number): x is Niveau => NIVEAUX.includes(x as Niveau);

export const trouverTexte = (id: string | undefined) => (id ? TEXTES[id] ?? null : null);
