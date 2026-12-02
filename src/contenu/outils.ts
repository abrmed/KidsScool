import type { Niveau, Question, QuestionBanque, Unite } from "./types";

/** Générateur pseudo-aléatoire reproductible (même graine = mêmes questions). */
export function creerHasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const entier = (h: () => number, min: number, max: number) => min + Math.floor(h() * (max - min + 1));
export const choisir = <T,>(h: () => number, liste: readonly T[]) => liste[Math.floor(h() * liste.length)];

export function melanger<T>(h: () => number, liste: readonly T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(h() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/**
 * Unité basée sur une banque de questions écrites à la main.
 * Une leçon de niveau N prend surtout des questions de niveau N, complétées par le niveau voisin.
 */
/** Identifiant d'une question, pour ne pas reposer celles déjà vues dans le parcours. */
export const cleQuestion = (q: Question) => `${q.type}|${q.enonce}|${q.type === "dictee" ? q.phrase : q.type === "ordre" ? q.mots.join(" ") : ""}`;
/** Pénalité d'une question déjà vue : on préfère une question nouvelle, même un peu plus loin du niveau. */
const DEJA_VUE = 2.5;

export function uniteBanque(
  infos: Omit<Unite, "produire">,
  banque: QuestionBanque[],
): Unite {
  return {
    ...infos,
    produire(niveau, nombre, h, eviter) {
      // Priorité au niveau demandé, puis aux niveaux voisins ; un peu de hasard pour varier ; les questions déjà vues en dernier.
      const tries = banque
        .map((q) => ({ q, cle: Math.abs(q.niveau - niveau) + h() * 0.9 + (eviter?.has(cleQuestion(q as Question)) ? DEJA_VUE : 0) }))
        .sort((a, b) => a.cle - b.cle)
        .map((x) => x.q);
      return melanger(h, tries.slice(0, nombre)).map((q) => {
        const { niveau: _niveau, ...question } = q; // eslint-disable-line @typescript-eslint/no-unused-vars
        return question as Question;
      });
    },
  };
}

/**
 * Unité mixte : questions écrites à la main (banque) + questions générées. La banque fournit au plus la moitié de la
 * leçon ; les questions déjà vues dans le parcours sont remplacées par des questions générées, toujours nouvelles.
 */
export function uniteMixte(
  infos: Omit<Unite, "produire">,
  banque: QuestionBanque[],
  generer: (niveau: Niveau, h: () => number) => Question,
): Unite {
  const b = uniteBanque(infos, banque);
  const g = uniteGeneree(infos, generer);
  return {
    ...infos,
    produire(niveau, nombre, h, eviter) {
      const deBanque = b.produire(niveau, Math.ceil(nombre / 2), h, eviter).filter((q) => !eviter?.has(cleQuestion(q)));
      const deja = new Set([...(eviter ?? []), ...deBanque.map(cleQuestion)]);
      const generees = g.produire(niveau, nombre - deBanque.length, h, deja).filter((q) => !deBanque.some((x) => cleQuestion(x) === cleQuestion(q)));
      return melanger(h, [...deBanque, ...generees]).slice(0, nombre);
    },
  };
}

/** Unité basée sur un générateur (mathématiques) : questions toujours nouvelles et justes. */
export function uniteGeneree(
  infos: Omit<Unite, "produire">,
  generer: (niveau: Niveau, h: () => number) => Question,
): Unite {
  return {
    ...infos,
    produire(niveau, nombre, h, eviter) {
      const vues = new Set<string>();
      const resultat: Question[] = [];
      for (let essais = 0; resultat.length < nombre && essais < nombre * 40; essais++) {
        const q = generer(niveau, h);
        // Pendant les premiers essais, on refuse aussi les questions déjà vues dans le parcours.
        const cle = cleQuestion(q);
        if (!vues.has(cle) && !(eviter?.has(cle) && essais < nombre * 20)) {
          vues.add(cle);
          resultat.push(q);
        }
      }
      return resultat;
    },
  };
}

/** Formate un nombre à la québécoise (virgule décimale). */
export const nb = (x: number) => String(Math.round(x * 1000) / 1000).replace(".", ",");
