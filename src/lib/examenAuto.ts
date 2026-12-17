// Examen de révision créé automatiquement à partir du texte d'une page de cahier (lu par la caméra).
// Sans IA : phrases à compléter, choix multiples et vrai ou faux construits avec les mots-clés du texte.
// Le parent vérifie et corrige toujours l'examen avant de l'enregistrer.
import type { Question } from "@/contenu/types";
import { creerHasard, melanger } from "@/contenu/outils";
import { normaliser } from "./correction";

const VIDES = new Set(
  (
    "alors aussi autre autres avant avec avoir beaucoup cela celle celles celui cette ceux chaque comme comment dans depuis donc elle elles encore entre être était étaient leur leurs lorsque mais même moins notre nous parce pendant peut plus pour pourquoi quand quelle quelles quels sans selon sont sous souvent toujours tous tout toute toutes très vers votre vous " +
    "about after again also because been before being between could does doing during every from have having here into just more most other over same should some such than that their them then there these they this those through under until very were what when where which while will with would your"
  ).split(" "),
);

type MotCle = { mot: string; debut: number; fin: number; sorte: "nombre" | "nom" | "mot"; score: number };

/** Remet en forme le texte lu : coupures de mots en fin de ligne, retours à la ligne, caractères parasites. */
export function nettoyerTexte(brut: string) {
  return brut
    .replace(/(\p{L})-[ \t]*\n\s*(\p{L})/gu, "$1$2")
    .split("\n")
    // Listes à puces (• – * ou « e », « o » : puces mal lues) et numéros d'exercices : chaque élément devient une phrase.
    .map((l) => {
      const puce = /^\s*(?:[•●▪◦*°»·–—❑□■☐-]|[eoqO](?=\s+\p{Lu})|\d{1,2}[.)]?(?=\s+\p{Lu})|[a-h]\)(?=\s))\s*/u;
      if (!puce.test(l)) return l;
      const item = l.replace(puce, "").replace(/[\s;:,]+$/, "").trim();
      return item && !/[.!?]$/.test(item) ? `${item}.` : item;
    })
    .map((l) => l.replace(/[|_~^¬•«»“”"]/g, " "))
    // Titres (ligne courte sans point) : retirés, ils ne font pas de bonnes questions.
    .filter((l) => /[.!?:;,]\s*$/.test(l) || l.trim().split(/\s+/).length > 8 || /^\s*\p{Ll}/u.test(l))
    .join("\n")
    .replace(/\s*\n\s*/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

const VOYELLE = /[aeiouyàâäéèêëîïôöûùüœæ]/i;
const PETITS_MOTS = new Set(["à", "a", "y", "ô", "ou", "où", "et", "en", "le", "la", "de", "du", "un", "il", "on", "se", "ce", "ne", "sa", "son", "au", "ni", "si", "je", "tu", "me", "te", "nous"]);

/** Mot plausible (pas un débris de lecture comme « SAJarn », « CT;; » ou une lettre isolée). */
function motPlausible(brut: string) {
  const m = brut.replace(/^[(«"'’]+|[)»"'’.,;:!?]+$/g, "");
  if (!m) return true;
  const elision = m.match(/^(?:[ldjmnstc]|qu|jusqu|lorsqu|puisqu)['’](.+)$/i);
  if (elision) return motPlausible(elision[1]); // l'ADN, d'aujourd'hui, qu'il
  if (/^\d+([,.]\d+)?%?$/.test(m)) return true; // nombre
  if (/[;:!?]/.test(m)) return false; // ponctuation collée au milieu
  if (m.length === 1) return PETITS_MOTS.has(m.toLowerCase());
  if (/^\p{Lu}{3,6}$/u.test(m)) return true; // sigle (ADN, ONU)
  if (!/^\p{Lu}?[\p{Ll}'’-]+$/u.test(m)) return false; // majuscules au milieu, chiffres mêlés
  return VOYELLE.test(m) || PETITS_MOTS.has(m.toLowerCase());
}

/** Phrase assez bien lue pour en faire une question (au plus un mot douteux, et jamais plus d'un sur dix). */
export function phraseLisible(phrase: string) {
  const mots = phrase.split(/\s+/).filter(Boolean);
  const douteux = mots.filter((m) => !motPlausible(m)).length;
  return douteux <= 1 && douteux / Math.max(1, mots.length) <= 0.1;
}

// Verbes de consigne (« identifie », « complète », « explique »…) : en début de phrase ou de proposition,
// ils annoncent un exercice à faire, pas une notion à retenir.
const CONSIGNES = new Set(
  (
    "identifie identifiez indique indiquez nomme nommez complète complétez complete réponds répondez explique expliquez écris écrivez " +
    "trouve trouvez encercle encerclez souligne soulignez surligne surlignez relie reliez colorie coloriez colore dessine dessinez " +
    "observe observez décris décrivez compare comparez calcule calculez associe associez coche cochez classe classez donne donnez " +
    "justifie justifiez précise précisez illustre illustrez place placez trace tracez situe situez schématise remplis remplissez " +
    "lis lisez consulte consultez utilise utilisez choisis choisissez détermine déterminez démontre démontrez vérifie vérifiez " +
    "repère repérez nommez énumère énumérez cite citez range rangez découpe découpez colle collez fais faites mesure mesurez " +
    "identify label circle underline answer explain describe fill complete match write name draw colour color find list choose"
  ).split(" "),
);
const MOTS_EXERCICE = /\b(ci-dessous|ci-dessus|ci-contre|suivante?s?\s*:|l['’]image suivante|le schéma suivant|la figure suivante|le tableau suivant|tes réponses?|ta réponse|ton cahier|below|above|the following)\b/i;

/** Phrase d'exercice (consigne ou question à répondre), à exclure : ce n'est pas une notion du cours. */
export function phraseConsigne(phrase: string) {
  const p = phrase.trim();
  if (/\?\s*$/.test(p) || MOTS_EXERCICE.test(p)) return true;
  return p.split(/[,;:]/).some((prop) => {
    const premier = prop.trim().replace(/^[^\p{L}]+/u, "").split(/\s+/)[0]?.toLowerCase() ?? "";
    return CONSIGNES.has(premier);
  });
}

/** Phrase qui peut devenir une question : bien lue et tirée du cours (pas une consigne d'exercice). */
export const phraseUtilisable = (p: string) => phraseLisible(p) && !phraseConsigne(p);

export function decouperPhrases(texte: string) {
  return nettoyerTexte(texte)
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.trim())
    .filter((p) => {
      const mots = p.split(" ").length;
      const lettres = (p.match(/\p{L}/gu) ?? []).length;
      return mots >= 5 && mots <= 40 && lettres / p.length > 0.6 && phraseUtilisable(p);
    });
}

function motsCles(phrase: string): MotCle[] {
  const res: MotCle[] = [];
  for (const m of phrase.matchAll(/[\p{L}\d][\p{L}\d'’-]*/gu)) {
    const mot = m[0].replace(/^[ldjmnstc]['’]/i, "").replace(/['’-]+$/, "");
    const debut = m.index! + (m[0].length - m[0].replace(/^[ldjmnstc]['’]/i, "").length);
    if (/^\d+([,.]\d+)?$/.test(mot)) res.push({ mot, debut, fin: debut + mot.length, sorte: "nombre", score: 5 });
    else if (/^\p{Lu}/u.test(mot) && m.index! > 0 && mot.length >= 3 && !/^[IVXLCDM]+$/.test(mot)) res.push({ mot, debut, fin: debut + mot.length, sorte: "nom", score: 4 });
    else if (mot.length >= 6 && !VIDES.has(mot.toLowerCase())) res.push({ mot, debut, fin: debut + mot.length, sorte: "mot", score: Math.min(3, mot.length / 3) });
  }
  return res;
}

const trou = (p: string, k: MotCle) => `${p.slice(0, k.debut)}_____${p.slice(k.fin)}`;
const remplacer = (p: string, k: MotCle, par: string) => `${p.slice(0, k.debut)}${par}${p.slice(k.fin)}`;

function leurres(k: MotCle, tous: MotCle[], h: () => number): string[] {
  const deja = new Set([normaliser(k.mot)]);
  const pris: string[] = [];
  const pareil = (t: MotCle) => t.sorte === k.sorte && (k.sorte !== "nombre" || t.mot.length === k.mot.length);
  for (const x of melanger(h, tous.filter(pareil))) {
    if (pris.length >= 3) break;
    if (!deja.has(normaliser(x.mot))) { deja.add(normaliser(x.mot)); pris.push(x.mot); }
  }
  if (k.sorte === "nombre" && pris.length < 3) {
    const n = Number(k.mot.replace(",", "."));
    const ecarts = n >= 1000 && n <= 2100 ? [-25, 15, -50, 40, -10] : [1, -1, 2, 10, -2];
    for (const e of ecarts) {
      const v = String(Math.round((n + e) * 100) / 100).replace(".", ",");
      if (pris.length < 3 && !deja.has(v) && n + e > 0) { deja.add(v); pris.push(v); }
    }
  }
  return pris;
}

/** Banque de questions tirée du texte : pour chaque phrase, plusieurs mots-clés (mot à choisir, mot à écrire)
 *  et un vrai ou faux (vrai, ou faux avec un mot piège). Chaque séance en pioche une partie (voir `revision.ts`).
 *  Renvoie [] si le texte est trop court. */
export function genererQuestions(texte: string, maximum = 300, graine = Date.now()): Question[] {
  const h = creerHasard(graine);
  const phrases = decouperPhrases(texte).map((p) => ({ p, cles: motsCles(p).sort((a, b) => b.score - a.score) })).filter((x) => x.cles.length);
  const tous = phrases.flatMap((x) => x.cles);
  const questions: Question[] = [];
  const vues = new Set<string>();
  const ajouter = (q: Question) => {
    const cle = `${q.consigne}|${q.enonce}`;
    if (!vues.has(cle)) { vues.add(cle); questions.push(q); }
  };
  for (const { p, cles } of phrases) {
    const explication = `D'après la fiche : « ${p} »`;
    // Jusqu'à 3 mots-clés différents par phrase (les plus importants : nombres, noms propres, mots longs).
    const choisis: MotCle[] = [];
    for (const k of cles) if (choisis.length < 3 && !choisis.some((x) => normaliser(x.mot) === normaliser(k.mot))) choisis.push(k);
    choisis.forEach((k, j) => {
      const autres = leurres(k, tous, h);
      if (autres.length) ajouter({ type: "choix", consigne: "Choisis le mot qui complète la phrase", enonce: trou(p, k), bonne: k.mot, autres, explication });
      ajouter({ type: "saisie", consigne: "Écris le mot qui manque", enonce: trou(p, k), acceptees: [k.mot], explication });
      // Vrai ou faux : la phrase exacte une fois, puis des phrases piégées (un mot remplacé).
      if (j === 0) ajouter({ type: "choix", consigne: "Vrai ou faux ?", enonce: p, bonne: "Vrai", autres: ["Faux"], explication });
      if (autres.length) ajouter({ type: "choix", consigne: "Vrai ou faux ?", enonce: remplacer(p, k, autres[0]), bonne: "Faux", autres: ["Vrai"], explication: `${explication} Le mot juste est « ${k.mot} ».` });
    });
  }
  return questions.slice(0, maximum);
}

/** Nombre de questions par séance : tout l'examen s'il est court, sinon 25 (réglable par le parent). */
export const PAR_SEANCE = 25;
