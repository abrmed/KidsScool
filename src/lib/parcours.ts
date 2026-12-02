// Parcours sans fin d'un enfant (étapes enregistrées + étape en cours).
import { etapesEleve } from "@/contenu/parcours";
import type { EtapeFaite, Matiere } from "@/contenu/types";
import type { Donnees } from "./stockage";

export function parcoursDe(d: Donnees, profilId: string, matiere: Matiere): EtapeFaite[] {
  if (!matiere.parcours) return [];
  return etapesEleve(matiere.parcours, d.parcours?.[profilId]?.[matiere.id] ?? []);
}

/** Activité suivante : la suivante de la même étape, sinon la première de l'étape en cours. */
export function activiteSuivante(d: Donnees, profilId: string, matiere: Matiere, numero: number, uniteId: string) {
  const etapes = parcoursDe(d, profilId, matiere);
  const e = etapes.find((x) => x.numero === numero);
  const i = e ? e.activites.indexOf(uniteId) : -1;
  if (e && i >= 0 && i < e.activites.length - 1) return { numero, uniteId: e.activites[i + 1] };
  const courante = etapes[etapes.length - 1];
  return courante && courante.numero !== numero ? { numero: courante.numero, uniteId: courante.activites[0] } : null;
}
