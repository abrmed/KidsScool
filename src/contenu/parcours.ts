// Parcours de Français SANS FIN et ADAPTATIF (demande du parent, 2026-12-02).
// Chaque étape contient toujours les 6 activités : une lecture (roman dans l'ordre des chapitres, texte de
// compréhension ou grand classique), une dictée, des homophones, de la conjugaison, des accords et du vocabulaire.
// La difficulté (contenu 1 à 5) de l'étape suivante dépend des points obtenus à l'étape qui vient de finir.
import type { ConfigParcours, Etape, EtapeFaite, Niveau } from "./types";

/** Seuils d'adaptation : réussite de l'étape (points obtenus / points possibles). */
export const SEUIL_MONTEE = 0.8;
export const SEUIL_DESCENTE = 0.5;
export const NIVEAU_DEPART: Niveau = 2;

/** Réussite d'une étape terminée, entre 0 et 1. */
export function reussite(e: EtapeFaite): number {
  const f = Object.values(e.faites);
  const total = f.reduce((t, x) => t + x.total, 0);
  return total ? f.reduce((t, x) => t + x.score, 0) / total : 0;
}

/** Difficulté de l'étape suivante : monte si 80 % et plus, descend sous 50 %, sinon reste. */
export function niveauSuivant(precedente: EtapeFaite | undefined): Niveau {
  if (!precedente) return NIVEAU_DEPART;
  const r = reussite(precedente);
  const n = precedente.contenu + (r >= SEUIL_MONTEE ? 1 : r < SEUIL_DESCENTE ? -1 : 0);
  return Math.min(5, Math.max(1, n)) as Niveau;
}

/** Ordre des types de lecture, d'une étape à l'autre. */
const ROTATION = ["roman", "comprehension", "classiques", "comprehension"];

/** Étape suivante, calculée seulement à partir de l'historique (toujours la même pour le même historique). */
export function prochaineEtape(config: ConfigParcours, historique: EtapeFaite[]): Etape {
  const numero = historique.length + 1;
  const contenu = niveauSuivant(historique[historique.length - 1]);
  const lu = historique.map((e) => e.lecture?.texteId);
  const dernierePosition = (id: string) => lu.lastIndexOf(id);
  const textes = config.lectures;
  let lecture: Etape["lecture"];
  if (textes.length) {
    const type = ROTATION[(numero - 1) % ROTATION.length];
    // Roman : le prochain chapitre non lu, dans l'ordre, s'il n'est pas trop difficile pour l'élève.
    const roman = textes.filter((t) => t.uniteId === "roman");
    const chapitre = roman.find((t) => !lu.includes(t.texteId));
    if (type === "roman" && chapitre && chapitre.niveau <= contenu + 1) lecture = chapitre;
    else {
      const autres = textes.filter((t) => t.uniteId !== "roman");
      const memeType = autres.filter((t) => t.uniteId === (type === "roman" ? "comprehension" : type));
      // D'abord un texte proche du niveau (± 1) jamais lu, puis celui lu il y a le plus longtemps ; le plus proche du niveau à égalité.
      const cout = (t: (typeof textes)[number]) => {
        const ecart = Math.abs(t.niveau - contenu);
        return (ecart > 1 ? 10_000 : 0) + (lu.includes(t.texteId) ? 100 + dernierePosition(t.texteId) : 0) + ecart;
      };
      const choisir = (liste: typeof textes) => [...liste].sort((a, b) => cout(a) - cout(b))[0];
      const candidat = choisir(memeType);
      // Pas de texte de ce type proche du niveau : n'importe quel autre texte
      // (ni un texte relu trop récemment : un grand classique ne revient pas avant 8 étapes).
      const recent = (t: (typeof textes)[number]) => lu.includes(t.texteId) && historique.length - dernierePosition(t.texteId) <= 8;
      lecture = candidat && Math.abs(candidat.niveau - contenu) <= 1 && !recent(candidat) ? candidat : choisir(autres);
    }
    lecture = { uniteId: lecture.uniteId, texteId: lecture.texteId };
  }
  return { numero, contenu, lecture, activites: [...(lecture ? [lecture.uniteId] : []), ...config.activites] };
}

/** Étapes d'un élève : celles déjà commencées, plus l'étape en cours (créée au besoin). La dernière est toujours l'étape en cours. */
export function etapesEleve(config: ConfigParcours, historique: EtapeFaite[]): EtapeFaite[] {
  const derniere = historique[historique.length - 1];
  const terminee = (e: EtapeFaite) => e.activites.every((u) => e.faites[u]);
  if (derniere && !terminee(derniere)) return historique;
  return [...historique, { ...prochaineEtape(config, historique), faites: {} }];
}

export const AUTRES_ACTIVITES_FRANCAIS = ["dictee", "homophones", "conjugaison", "accords", "vocabulaire"];
