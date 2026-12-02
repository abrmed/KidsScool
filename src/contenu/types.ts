// Modèle des exercices. Tout est original (aucun contenu copié d'Alloprof ou d'ailleurs).

export type MatiereId = "anglais" | "francais" | "maths";

/** Niveaux de contenu 1 à 5. L'élève voit 3 niveaux (2 Facile · 3 Intermédiaire · 4 Difficile, qui mélange les contenus 4 et 5).
 *  1 (ancien « Débutant ») et 5 restent pour le contenu et les anciens résultats. */
export type Niveau = 1 | 2 | 3 | 4 | 5;

export const NOMS_NIVEAUX: Record<Niveau, string> = {
  1: "Débutant",
  2: "Facile",
  3: "Intermédiaire",
  4: "Difficile",
  5: "Difficile",
};

type Base = {
  /** Consigne affichée en haut (ex. « Choisis la bonne réponse »). */
  consigne: string;
  /** Énoncé de la question. */
  enonce: string;
  /** Explication pour les parents (jamais montrée à l'enfant). */
  explication: string;
  /** Texte à lire (compréhension de lecture, roman), affiché au-dessus de la question. */
  texteId?: string;
};

/** Texte de lecture original, découpé en paragraphes numérotés. */
export type Texte = {
  id: string;
  titre: string;
  /** Ex. « Récit », « Texte informatif », « Roman · Chapitre 2 » */
  genre: string;
  /** Résumé en une phrase (catalogue des parents). */
  resume?: string;
  paragraphes: string[];
};

/** Question à choix multiple (la première option est la bonne ; l'ordre est mélangé à l'affichage). */
export type QuestionChoix = Base & { type: "choix"; bonne: string; autres: string[] };

/** Réponse à taper. Plusieurs réponses acceptées possibles. */
export type QuestionSaisie = Base & {
  type: "saisie";
  acceptees: string[];
  /** « nombre » : clavier numérique et comparaison tolérante (virgule ou point). */
  format?: "texte" | "nombre";
  /** L'élève doit écrire sa démarche avant sa réponse (situations-problèmes). */
  demarche?: boolean;
};

/** Remettre des mots dans l'ordre pour former la phrase. */
export type QuestionOrdre = Base & { type: "ordre"; mots: string[]; /** mots pièges ajoutés */ intrus?: string[] };

/** Idée attendue dans une réponse rédigée. Trouvée si l'un des « mots » apparaît (sans tenir compte des accents). */
export type Critere = { idee: string; mots: string[]; siAbsent: string };

/** Réponse rédigée (phrase complète). Corrigée par idées attendues, avec commentaires et réponse modèle. */
export type QuestionRedaction = Base & { type: "redaction"; criteres: Critere[]; modele: string; minMots?: number };

/** Dictée : une phrase lue à voix haute, que l'élève écrit. « conseils » : explication par mot difficile. */
export type QuestionDictee = Base & { type: "dictee"; phrase: string; conseils?: Record<string, string> };

export type Question = QuestionChoix | QuestionSaisie | QuestionOrdre | QuestionRedaction | QuestionDictee;

/** Commentaire de correction (✓ réussi ou ✗ à revoir). */
export type Commentaire = { ok: boolean; texte: string };

/** Question de la banque, avec son niveau. */
export type QuestionBanque = Question & { niveau: Niveau };

export type Unite = {
  id: string;
  titre: string;
  icone: string;
  description: string;
  /** Produit les questions d'une leçon (niveau donné, nombre voulu, hasard reproductible). */
  produire: (niveau: Niveau, nombre: number, hasard: () => number, eviter?: Set<string>) => Question[];
  /** Nombre de questions par leçon pour cette unité (par défaut 8). */
  nombreQuestions?: number;
  /** Lecture : questions d'un texte précis (parcours). */
  produireTexte?: (texteId: string, nombre: number, hasard: () => number, eviter?: Set<string>) => Question[];
};

export type Matiere = {
  id: MatiereId;
  nom: string;
  icone: string;
  couleur: "bleu" | "corail" | "vert";
  slogan: string;
  unites: Unite[];
  /** Parcours progressif : chaque étape mélange toutes les unités, de plus en plus difficile. */
  parcours?: ConfigParcours;
};

/** Parcours sans fin : textes de lecture possibles et autres activités de chaque étape. */
export type ConfigParcours = {
  /** Phrase affichée : ce que contient chaque étape. */
  description: string;
  /** Textes de lecture (une lecture par étape) ; vide = pas de lecture. */
  lectures: { uniteId: string; texteId: string; niveau: Niveau }[];
  /** Autres activités de chaque étape (identifiants d'unités, dans l'ordre). */
  activites: string[];
};

/** Étape d'un parcours : difficulté (contenu 1 à 5), texte de lecture et activités (identifiants d'unités, dans l'ordre). */
export type Etape = { numero: number; contenu: Niveau; lecture?: { uniteId: string; texteId: string }; activites: string[] };

/** Étape commencée par un élève, avec le résultat de chaque activité faite. */
export type EtapeFaite = Etape & { faites: Record<string, { score: number; total: number; etoiles: number }> };

/** Couleurs de surligneur. */
export type CouleurSurligneur = "jaune" | "vert" | "rose";

/** Annotations d'un texte : mots surlignés (clé « paragraphe-mot ») et notes en marge par paragraphe. */
export type Annotation = { surlignes: Record<string, CouleurSurligneur>; notes: Record<number, string> };
