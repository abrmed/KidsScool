// Anglais — GÉNÉRATEURS de questions (2026-12-02) : le parcours sans fin propose toujours de nouvelles questions.
// Construites à partir de tables écrites à la main (verbes avec leurs formes, compléments, vocabulaire par thème).
import { VERBES_IRREGULIERS } from "./irreguliers";
import { choisir, melanger } from "./outils";
import type { Niveau, Question } from "./types";

// ── Sujets ──────────────────────────────────────────────────
/** [sujet, 3e personne du singulier ?] */
const SUJETS: [string, boolean][] = [
  ["I", false], ["You", false], ["We", false], ["They", false], ["He", true], ["She", true],
  ["My brother", true], ["Our teacher", true], ["My friends", false], ["My cousin Emma", true], ["The students", false],
];
const minuscule = (s: string) => (s === "I" ? s : s.charAt(0).toLowerCase() + s.slice(1));
const etre = (s: string, troisieme: boolean) => (s === "I" ? "am" : troisieme ? "is" : "are");
const etrePasse = (s: string, troisieme: boolean) => (s === "I" || troisieme ? "was" : "were");

// ── Verbes réguliers et courants : [base, 3e pers., -ing, prétérit, complément, moment habituel] ──
type V = [string, string, string, string, string, string];
const VERBES: V[] = [
  ["play", "plays", "playing", "played", "soccer", "every Saturday"],
  ["watch", "watches", "watching", "watched", "cartoons", "after school"],
  ["study", "studies", "studying", "studied", "math", "every evening"],
  ["cook", "cooks", "cooking", "cooked", "pasta", "on Fridays"],
  ["listen", "listens", "listening", "listened", "to music", "every morning"],
  ["work", "works", "working", "worked", "at the library", "on weekends"],
  ["wash", "washes", "washing", "washed", "the dishes", "after dinner"],
  ["try", "tries", "trying", "tried", "new recipes", "every month"],
  ["visit", "visits", "visiting", "visited", "the museum", "every summer"],
  ["dance", "dances", "dancing", "danced", "in the living room", "every night"],
  ["clean", "cleans", "cleaning", "cleaned", "the kitchen", "on Sundays"],
  ["walk", "walks", "walking", "walked", "to school", "every day"],
  ["help", "helps", "helping", "helped", "the neighbours", "on Saturdays"],
  ["carry", "carries", "carrying", "carried", "the groceries", "every week"],
  ["practise", "practises", "practising", "practised", "the piano", "every afternoon"],
  ["paint", "paints", "painting", "painted", "pictures", "on rainy days"],
  ["read", "reads", "reading", "read", "comic books", "before bed"],
  ["swim", "swims", "swimming", "swam", "in the pool", "on Tuesdays"],
  ["ride", "rides", "riding", "rode", "a bike", "in the summer"],
  ["eat", "eats", "eating", "ate", "breakfast", "at seven o'clock"],
  ["write", "writes", "writing", "wrote", "stories", "on weekends"],
  ["make", "makes", "making", "made", "pancakes", "on Sundays"],
  ["drink", "drinks", "drinking", "drank", "orange juice", "every morning"],
  ["take", "takes", "taking", "took", "the bus", "every day"],
];

// ════════════════════════════════════════════════════════════
// PRESENT (simple et continuous)
// ════════════════════════════════════════════════════════════

export function questionPresent(niveau: Niveau, h: () => number): Question {
  const [suj, troisieme] = choisir(h, SUJETS);
  const [base, s3, ing, , comp, moment] = choisir(h, VERBES);
  const forme = niveau <= 1 ? "simple" : niveau === 2 ? choisir(h, ["simple", "continu"]) : choisir(h, ["simple", "continu", "negatif", "question"]);
  const simple = troisieme ? s3 : base;
  if (forme === "simple") {
    const enonce = `${suj} ___ (${base}) ${comp} ${moment}.`;
    const explication = `Habitude (${moment}) → present simple. ${troisieme ? "3e personne du singulier : on ajoute -s (ou -es, -ies)." : "Pas de -s avec ce sujet."}`;
    if (niveau >= 3 && h() < 0.5) return { type: "saisie", consigne: "Present simple", enonce, acceptees: [simple], explication };
    return { type: "choix", consigne: "Present simple", enonce, bonne: simple, autres: [...new Set([troisieme ? base : s3, ing, `${etre(suj, troisieme)} ${base}`])].filter((x) => x !== simple), explication };
  }
  if (forme === "continu") {
    const bonne = `${etre(suj, troisieme)} ${ing}`;
    const debut = choisir(h, ["Look!", "Right now,", "Listen!", "At the moment,"]);
    const sujet = debut.endsWith(",") ? minuscule(suj) : suj;
    if (niveau >= 3 && h() < 0.5) {
      return {
        type: "saisie", consigne: "Present continuous", enonce: `${debut} ${sujet} ___ (${base}) ${comp}.`,
        acceptees: [bonne, ...(suj === "I" ? ["'m " + ing] : troisieme ? ["'s " + ing] : ["'re " + ing])],
        explication: `Action en cours (${debut}) → present continuous : ${bonne}.`,
      };
    }
    return {
      type: "choix", consigne: "Present continuous", enonce: `${debut} ${sujet} ___ (${base}) ${comp}.`,
      bonne, autres: [...new Set([simple, ing, `${troisieme || suj === "I" ? "are" : "is"} ${ing}`])].filter((x) => x !== bonne),
      explication: `Action en cours (${debut}) → present continuous : ${etre(suj, troisieme)} + verbe-ing.`,
    };
  }
  if (forme === "negatif") {
    const bonne = `${troisieme ? "doesn't" : "don't"} ${base}`;
    return {
      type: "saisie", consigne: "Write the negative", enonce: `${suj} ___ (not / ${base}) ${comp} ${moment}.`,
      acceptees: [bonne, `${troisieme ? "does" : "do"} not ${base}`],
      explication: `Négation au present simple : ${troisieme ? "doesn't" : "don't"} + verbe de base (sans -s).`,
    };
  }
  const sujetQ = suj === "I" ? "you" : minuscule(suj);
  const troisiemeQ = suj === "I" ? false : troisieme;
  return {
    type: "choix", consigne: "Questions", enonce: `___ ${sujetQ} ${base} ${comp} ${moment}?`,
    bonne: troisiemeQ ? "Does" : "Do", autres: troisiemeQ ? ["Do", "Is", "Are"] : ["Does", "Is", "Are"],
    explication: `Question au present simple : ${troisiemeQ ? "Does (3e personne du singulier)" : "Do"} + sujet + verbe de base.`,
  };
}

// ════════════════════════════════════════════════════════════
// PAST (simple et continuous)
// ════════════════════════════════════════════════════════════

const MOMENTS_PASSES = ["Yesterday,", "Last weekend,", "Last summer,", "Two days ago,", "Last night,"];

export function questionPasse(niveau: Niveau, h: () => number): Question {
  const [suj, troisieme] = choisir(h, SUJETS);
  const moment = choisir(h, MOMENTS_PASSES);
  const sujet = minuscule(suj);
  const forme = niveau <= 1 ? "affirmatif" : niveau === 2 ? choisir(h, ["affirmatif", "affirmatif", "negatif"]) : niveau === 3 ? choisir(h, ["affirmatif", "negatif", "question"]) : choisir(h, ["affirmatif", "negatif", "question", "continu"]);
  // Verbes : réguliers (niveau 1) puis irréguliers.
  const irregulier = niveau >= 2 && h() < 0.6;
  const groupe = Math.min(3, Math.max(1, niveau - 1));
  const irr = choisir(h, VERBES_IRREGULIERS.filter((v) => v[0] !== "be" && v[5] <= groupe));
  const reg = choisir(h, VERBES);
  const [base, passe, comp] = irregulier ? [irr[0], irr[1].split("/")[0], irr[4]] : [reg[0], reg[3], reg[4]];
  if (forme === "affirmatif") {
    const pieges = [...new Set([base, base.replace(/e$/, "") + "ed", `${base}s`, irregulier ? irr[2].split("/")[0] : `${troisieme ? "is" : "are"} ${reg[2]}`])].filter((x) => x !== passe);
    if (niveau >= 3 || h() < 0.4) {
      return { type: "saisie", consigne: "Write the past simple", enonce: `${moment} ${sujet} ___ (${base}) ${comp}.`, acceptees: [passe], explication: `${moment.replace(",", "")} → past simple : ${base} → ${passe}${irregulier ? " (verbe irrégulier)" : ""}.` };
    }
    return { type: "choix", consigne: "Past simple", enonce: `${moment} ${sujet} ___ (${base}) ${comp}.`, bonne: passe, autres: pieges.slice(0, 3), explication: `${moment.replace(",", "")} → past simple : ${passe}.` };
  }
  if (forme === "negatif") {
    return { type: "saisie", consigne: "Write the negative", enonce: `${moment} ${sujet} ___ (not / ${base}) ${comp}.`, acceptees: [`didn't ${base}`, `did not ${base}`], explication: `Négation au past simple : didn't + verbe de base (et non « didn't ${passe} »).` };
  }
  if (forme === "question") {
    const sujetQ = suj === "I" ? "you" : sujet;
    return {
      type: "choix", consigne: "Questions", enonce: `${moment.replace(",", "")}, ___ ${sujetQ} ${base} ${comp}?`.replace(/^(\w)/, (m) => m.toUpperCase()),
      bonne: "did", autres: ["do", "does", "was"],
      explication: "Question au past simple : Did + sujet + verbe de base.",
    };
  }
  // Past continuous : action en cours dans le passé.
  const bonne = `${etrePasse(suj, troisieme)} ${reg[2]}`;
  return {
    type: "choix", consigne: "Past continuous", enonce: `When the phone rang, ${sujet} ___ (${reg[0]}) ${reg[4]}.`,
    bonne, autres: [...new Set([reg[3], `${etrePasse(suj, troisieme) === "was" ? "were" : "was"} ${reg[2]}`, `${etre(suj, troisieme)} ${reg[2]}`])].filter((x) => x !== bonne),
    explication: `Action en cours au moment où une autre arrive (the phone rang) → past continuous : ${etrePasse(suj, troisieme)} + verbe-ing.`,
  };
}

// ════════════════════════════════════════════════════════════
// VOCABULARY (par thème ; faux amis aux niveaux 4-5)
// ════════════════════════════════════════════════════════════

const THEMES: { niveau: Niveau; nom: string; mots: [string, string][] }[] = [
  { niveau: 1, nom: "school", mots: [["un cahier", "a notebook"], ["une règle", "a ruler"], ["une gomme à effacer", "an eraser"], ["un crayon", "a pencil"], ["un sac à dos", "a backpack"], ["un tableau", "a board"], ["de la colle", "glue"], ["un casier", "a locker"], ["un horaire", "a schedule"], ["un taille-crayon", "a pencil sharpener"]] },
  { niveau: 1, nom: "home", mots: [["la cuisine", "the kitchen"], ["la chambre", "the bedroom"], ["la salle de bain", "the bathroom"], ["le sous-sol", "the basement"], ["le grenier", "the attic"], ["l'escalier", "the stairs"], ["le toit", "the roof"], ["le plafond", "the ceiling"], ["la fenêtre", "the window"], ["le plancher", "the floor"]] },
  { niveau: 1, nom: "food", mots: [["une fraise", "a strawberry"], ["une pomme de terre", "a potato"], ["du poulet", "chicken"], ["du pain", "bread"], ["du beurre", "butter"], ["du fromage", "cheese"], ["un œuf", "an egg"], ["un champignon", "a mushroom"], ["une poire", "a pear"], ["une carotte", "a carrot"]] },
  { niveau: 2, nom: "family", mots: [["ma tante", "my aunt"], ["mon oncle", "my uncle"], ["ma grand-mère", "my grandmother"], ["mon neveu", "my nephew"], ["ma nièce", "my niece"], ["mon fils", "my son"], ["ma fille", "my daughter"], ["mon frère", "my brother"], ["ma sœur", "my sister"], ["mon grand-père", "my grandfather"]] },
  { niveau: 2, nom: "body", mots: [["le genou", "the knee"], ["le coude", "the elbow"], ["l'épaule", "the shoulder"], ["la cheville", "the ankle"], ["le cou", "the neck"], ["le poignet", "the wrist"], ["le sourcil", "the eyebrow"], ["le menton", "the chin"], ["l'orteil", "the toe"], ["le dos", "the back"]] },
  { niveau: 2, nom: "feelings", mots: [["fatigué", "tired"], ["fâché", "angry"], ["effrayé", "scared"], ["fier", "proud"], ["gêné", "embarrassed"], ["inquiet", "worried"], ["surpris", "surprised"], ["jaloux", "jealous"], ["ennuyé (qui s'ennuie)", "bored"], ["soulagé", "relieved"]] },
  { niveau: 3, nom: "nature", mots: [["un nuage", "a cloud"], ["un orage", "a storm"], ["un arc-en-ciel", "a rainbow"], ["le brouillard", "fog"], ["la foudre", "lightning"], ["une feuille (d'arbre)", "a leaf"], ["une plage", "a beach"], ["un lac", "a lake"], ["une colline", "a hill"], ["une rivière", "a river"]] },
  { niveau: 3, nom: "jobs", mots: [["un pompier", "a firefighter"], ["une infirmière", "a nurse"], ["un avocat", "a lawyer"], ["un plombier", "a plumber"], ["un boulanger", "a baker"], ["une agricultrice", "a farmer"], ["un ingénieur", "an engineer"], ["une enseignante", "a teacher"], ["un vétérinaire", "a vet"], ["un facteur", "a mail carrier"]] },
  { niveau: 4, nom: "verbs", mots: [["emprunter", "to borrow"], ["prêter", "to lend"], ["gagner (de l'argent)", "to earn"], ["oublier", "to forget"], ["se souvenir", "to remember"], ["essayer", "to try"], ["partager", "to share"], ["réussir", "to succeed"], ["se plaindre", "to complain"], ["remercier", "to thank"]] },
];

/** Faux amis : [mot français, bonne traduction, piège (le mot anglais qui ressemble)] */
const FAUX_AMIS: [string, string, string][] = [
  ["une bibliothèque", "a library", "a bookstore"], ["une librairie", "a bookstore", "a library"], ["actuellement", "currently", "actually"],
  ["éventuellement", "possibly", "eventually"], ["sensible", "sensitive", "sensible"], ["rester", "to stay", "to rest"],
  ["assister à (un cours)", "to attend", "to assist"], ["attendre", "to wait", "to attend"], ["blesser", "to hurt", "to bless"],
  ["une déception", "a disappointment", "a deception"], ["la monnaie (pièces)", "change", "money"], ["une location", "a rental", "a location"],
];

export function questionVocabulaire(niveau: Niveau, h: () => number): Question {
  if (niveau >= 4 && h() < 0.5) {
    const [fr, bonne, piege] = choisir(h, FAUX_AMIS);
    const autres = melanger(h, FAUX_AMIS.map((x) => x[1]).filter((x) => x !== bonne && x !== piege)).slice(0, 2);
    return { type: "choix", consigne: "False friends", enonce: `« ${fr} » in English is…`, bonne, autres: [piege, ...autres], explication: `Faux ami : « ${fr} » = ${bonne} (et non « ${piege} »).` };
  }
  const themes = THEMES.filter((t) => Math.abs(t.niveau - niveau) <= 1);
  const t = choisir(h, themes);
  const [fr, en] = choisir(h, t.mots);
  const autres = melanger(h, t.mots.filter((m) => m[1] !== en)).slice(0, 3);
  if (niveau >= 3 && h() < 0.5) {
    return { type: "choix", consigne: "Translate", enonce: `What does « ${en} » mean?`, bonne: fr, autres: autres.map((m) => m[0]), explication: `${en} = ${fr}.` };
  }
  return { type: "choix", consigne: "Translate", enonce: `« ${fr} » in English is…`, bonne: en, autres: autres.map((m) => m[1]), explication: `${fr} = ${en}.` };
}

// ════════════════════════════════════════════════════════════
// SENTENCES & QUESTIONS (mots à remettre dans l'ordre)
// ════════════════════════════════════════════════════════════

export function questionPhrase(niveau: Niveau, h: () => number): Question {
  const [suj, troisieme] = choisir(h, SUJETS.filter(([s]) => s !== "I"));
  const [base, s3, ing, passe, comp, moment] = choisir(h, VERBES);
  const sujet = minuscule(suj);
  const types = niveau <= 1 ? ["affirmatif"] : niveau === 2 ? ["affirmatif", "question", "negatif"] : niveau === 3 ? ["question", "negatif", "passe", "continu"] : ["question", "negatif", "passe-question", "continu"];
  const type = choisir(h, types);
  const mots = (phrase: string) => phrase.split(" ");
  let phrase: string, intrus: string[] = [], explication: string;
  switch (type) {
    case "affirmatif":
      phrase = `${suj} ${troisieme ? s3 : base} ${comp} ${moment}.`;
      intrus = niveau >= 2 ? [troisieme ? base : s3] : [];
      explication = "Ordre de la phrase : sujet + verbe + complément + moment.";
      break;
    case "question":
      phrase = `${troisieme ? "Does" : "Do"} ${sujet} ${base} ${comp} ${moment}?`;
      intrus = [s3];
      explication = `Question : ${troisieme ? "Does" : "Do"} + sujet + verbe de base + complément.`;
      break;
    case "negatif":
      phrase = `${suj} ${troisieme ? "doesn't" : "don't"} ${base} ${comp} ${moment}.`;
      intrus = [troisieme ? "don't" : "doesn't"];
      explication = `Négation : sujet + ${troisieme ? "doesn't" : "don't"} + verbe de base.`;
      break;
    case "passe":
      phrase = `${suj} ${passe} ${comp} yesterday.`;
      intrus = [base === passe ? s3 : base];
      explication = "Past simple : sujet + verbe au passé + complément + moment.";
      break;
    case "passe-question":
      phrase = `Did ${sujet} ${base} ${comp} last weekend?`;
      intrus = [passe === base ? "Does" : passe];
      explication = "Question au past simple : Did + sujet + verbe de base (pas le verbe au passé).";
      break;
    default:
      phrase = `${suj} ${etre(suj, troisieme)} ${ing} ${comp} right now.`;
      intrus = [troisieme ? "are" : "is"];
      explication = `Present continuous : sujet + ${etre(suj, troisieme)} + verbe-ing.`;
  }
  return {
    type: "ordre",
    consigne: "Put the words in order",
    enonce: type.includes("question") ? "Build the question." : "Build the sentence.",
    mots: mots(phrase),
    intrus: intrus.filter((x) => !mots(phrase).includes(x)),
    explication,
  };
}
