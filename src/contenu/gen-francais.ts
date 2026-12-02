// Français — GÉNÉRATEURS de questions (2026-12-02) : pour que le parcours sans fin propose toujours de nouvelles
// questions. Tout est construit à partir de tables écrites à la main (conjugaisons complètes, noms, adjectifs,
// phrases à trous). Rien n'est copié d'ailleurs.
import { choisir, entier, melanger } from "./outils";
import type { Niveau, Question } from "./types";

// ════════════════════════════════════════════════════════════
// CONJUGAISON
// ════════════════════════════════════════════════════════════

export type Temps = "présent" | "imparfait" | "futur simple" | "conditionnel présent" | "passé composé";
const PRONOMS_AFFICHES = ["je", "tu", "il", "nous", "vous", "ils"];

type Verbe = { inf: string; present: string[]; futur: string; pp: string; etre?: boolean; groupe: 1 | 2 | 3; facile?: boolean };

const premier = (inf: string, opts: Partial<Verbe> = {}): Verbe => {
  const r = inf.slice(0, -2);
  return { inf, present: [r + "e", r + "es", r + "e", r + "ons", r + "ez", r + "ent"], futur: inf, pp: r + "é", groupe: 1, ...opts };
};
const deuxieme = (inf: string): Verbe => {
  const r = inf.slice(0, -2);
  return { inf, present: [r + "is", r + "is", r + "it", r + "issons", r + "issez", r + "issent"], futur: inf, pp: r + "i", groupe: 2 };
};
const troisieme = (inf: string, present: string, futur: string, pp: string, opts: Partial<Verbe> = {}): Verbe =>
  ({ inf, present: present.split(" "), futur, pp, groupe: 3, ...opts });

/** Verbes choisis pour éviter les pièges hors programme (pas de verbe qui commence par une voyelle au 1er groupe). */
export const VERBES_FR: Verbe[] = [
  premier("parler", { facile: true }), premier("chanter", { facile: true }), premier("jouer", { facile: true }), premier("regarder", { facile: true }),
  premier("danser"), premier("marcher"), premier("travailler"), premier("donner", { facile: true }), premier("trouver"), premier("préparer"),
  premier("dessiner"), premier("chercher"), premier("porter"), premier("demander"), premier("raconter"), premier("visiter"), premier("garder"),
  premier("penser"), premier("rester", { etre: true }), premier("tomber", { etre: true }), premier("rentrer", { etre: true }), premier("monter", { etre: true }),
  deuxieme("finir"), deuxieme("choisir"), deuxieme("réussir"), deuxieme("grandir"), deuxieme("réfléchir"), deuxieme("remplir"), deuxieme("rougir"),
  troisieme("être", "suis es est sommes êtes sont", "ser", "été", { facile: true }),
  troisieme("avoir", "ai as a avons avez ont", "aur", "eu", { facile: true }),
  troisieme("aller", "vais vas va allons allez vont", "ir", "allé", { etre: true, facile: true }),
  troisieme("faire", "fais fais fait faisons faites font", "fer", "fait"),
  troisieme("prendre", "prends prends prend prenons prenez prennent", "prendr", "pris"),
  troisieme("venir", "viens viens vient venons venez viennent", "viendr", "venu", { etre: true }),
  troisieme("pouvoir", "peux peux peut pouvons pouvez peuvent", "pourr", "pu"),
  troisieme("vouloir", "veux veux veut voulons voulez veulent", "voudr", "voulu"),
  troisieme("voir", "vois vois voit voyons voyez voient", "verr", "vu"),
  troisieme("dire", "dis dis dit disons dites disent", "dir", "dit"),
  troisieme("savoir", "sais sais sait savons savez savent", "saur", "su"),
  troisieme("devoir", "dois dois doit devons devez doivent", "devr", "dû"),
  troisieme("mettre", "mets mets met mettons mettez mettent", "mettr", "mis"),
  troisieme("écrire", "écris écris écrit écrivons écrivez écrivent", "écrir", "écrit"),
  troisieme("lire", "lis lis lit lisons lisez lisent", "lir", "lu"),
  troisieme("partir", "pars pars part partons partez partent", "partir", "parti", { etre: true }),
  troisieme("dormir", "dors dors dort dormons dormez dorment", "dormir", "dormi"),
  troisieme("courir", "cours cours court courons courez courent", "courr", "couru"),
  troisieme("boire", "bois bois boit buvons buvez boivent", "boir", "bu"),
];

const FIN_IMPARFAIT = ["ais", "ais", "ait", "ions", "iez", "aient"];
const FIN_FUTUR = ["ai", "as", "a", "ons", "ez", "ont"];
const FIN_CONDITIONNEL = ["ais", "ais", "ait", "ions", "iez", "aient"];
const AUX_AVOIR = ["ai", "as", "a", "avons", "avez", "ont"];
const AUX_ETRE = ["suis", "es", "est", "sommes", "êtes", "sont"];

/** Forme conjuguée (personne 0 à 5). Au passé composé avec être : masculin ; « feminin » pour l'accord. */
export function conjuguer(v: Verbe, temps: Temps, p: number, feminin = false): string {
  switch (temps) {
    case "présent": return v.present[p];
    case "imparfait": {
      const radical = v.inf === "être" ? "ét" : v.present[3].slice(0, -3);
      return radical + FIN_IMPARFAIT[p];
    }
    case "futur simple": return v.futur + FIN_FUTUR[p];
    case "conditionnel présent": return v.futur + FIN_CONDITIONNEL[p];
    case "passé composé": {
      if (!v.etre) return `${AUX_AVOIR[p]} ${v.pp}`;
      const pluriel = p >= 3;
      return `${AUX_ETRE[p]} ${v.pp}${feminin ? "e" : ""}${pluriel ? "s" : ""}`;
    }
  }
}

/** « je » devient « j' » devant une voyelle. */
const sujet = (pronom: string, forme: string) => (pronom === "je" && /^[aeéèêiouhâîôû]/i.test(forme) ? "j'" : pronom + " ");

const TEMPS_PAR_NIVEAU: Record<Niveau, Temps[]> = {
  1: ["présent"],
  2: ["présent", "imparfait"],
  3: ["imparfait", "futur simple", "passé composé"],
  4: ["futur simple", "passé composé", "conditionnel présent"],
  5: ["présent", "imparfait", "futur simple", "passé composé", "conditionnel présent"],
};
const INDICES_TEMPS: Record<Temps, string> = {
  "présent": "Aujourd'hui,",
  "imparfait": "Autrefois,",
  "futur simple": "Demain,",
  "conditionnel présent": "Si j'avais le temps,",
  "passé composé": "Hier,",
};
const EXPLICATION_TEMPS: Record<Temps, string> = {
  "présent": "Présent de l'indicatif.",
  "imparfait": "Imparfait : radical de « nous » au présent + -ais, -ais, -ait, -ions, -iez, -aient.",
  "futur simple": "Futur simple : radical du futur + -ai, -as, -a, -ons, -ez, -ont.",
  "conditionnel présent": "Conditionnel présent : radical du futur + terminaisons de l'imparfait (-ais, -ais, -ait, -ions, -iez, -aient).",
  "passé composé": "Passé composé : auxiliaire avoir ou être au présent + participe passé.",
};

export function questionConjugaison(niveau: Niveau, h: () => number): Question {
  const temps = choisir(h, TEMPS_PAR_NIVEAU[niveau]);
  const liste = niveau === 1 ? VERBES_FR.filter((v) => v.facile || v.groupe === 2) : VERBES_FR;
  const v = choisir(h, liste);
  // Passé composé avec être : il/elle/ils/elles seulement (pour l'accord du participe).
  let p = entier(h, 0, 5);
  let feminin = false;
  let pronom = PRONOMS_AFFICHES[p];
  if (temps === "passé composé" && v.etre) {
    p = choisir(h, [2, 5]);
    feminin = h() < 0.5;
    pronom = p === 2 ? (feminin ? "elle" : "il") : feminin ? "elles" : "ils";
  }
  const forme = conjuguer(v, temps, p, feminin);
  const explicationAccord = temps === "passé composé" && v.etre ? ` « ${v.inf} » se conjugue avec être : le participe s'accorde avec le sujet « ${pronom} ».` : "";
  const explication = `${EXPLICATION_TEMPS[temps]}${explicationAccord} → ${sujet(pronom, forme)}${forme}.`;
  // Niveau 1-2 et une fois sur deux ensuite : choix multiple (autres temps et autres personnes du même verbe).
  if (niveau <= 2 || h() < 0.4) {
    const pieges = new Set<string>();
    for (const t of TEMPS_PAR_NIVEAU[5]) for (let k = 0; k < 6; k++) {
      if (t === "passé composé" && v.etre) continue;
      pieges.add(conjuguer(v, t, k));
    }
    pieges.delete(forme);
    // Une forme identique à la bonne réponse pour cette personne n'est jamais un piège.
    const autres = melanger(h, [...pieges].filter((x) => x !== forme)).slice(0, 3);
    return {
      type: "choix",
      consigne: `Choisis la bonne forme (${temps})`,
      enonce: `${INDICES_TEMPS[temps]} ${sujet(pronom, forme)}___ (${v.inf}).`,
      bonne: forme,
      autres,
      explication,
    };
  }
  const acceptees = [forme, `${sujet(pronom, forme)}${forme}`.replace("' ", "'")];
  return {
    type: "saisie",
    consigne: temps === "imparfait" ? "Conjugue à l'imparfait" : `Conjugue au ${temps}`,
    enonce: `${INDICES_TEMPS[temps]} ${sujet(pronom, forme)}___ (${v.inf}).`,
    acceptees,
    explication,
  };
}

// ════════════════════════════════════════════════════════════
// ACCORDS
// ════════════════════════════════════════════════════════════

/** [singulier, pluriel, genre, adjectifs possibles] */
type Nom = [string, string, "m" | "f", string[]];
const NOMS: Nom[] = [
  ["fleur", "fleurs", "f", ["blanc", "parfumé", "jaune"]],
  ["chat", "chats", "m", ["noir", "gris", "curieux"]],
  ["maison", "maisons", "f", ["ancien", "blanc", "grand"]],
  ["voiture", "voitures", "f", ["neuf", "rapide", "bleu"]],
  ["livre", "livres", "m", ["intéressant", "ancien", "épais"]],
  ["chanson", "chansons", "f", ["joyeux", "doux", "nouveau"]],
  ["gâteau", "gâteaux", "m", ["délicieux", "sucré", "énorme"]],
  ["cheval", "chevaux", "m", ["blanc", "fougueux", "brun"]],
  ["robe", "robes", "f", ["long", "vert", "léger"]],
  ["chandail", "chandails", "m", ["chaud", "rayé", "doux"]],
  ["montagne", "montagnes", "f", ["haut", "enneigé", "lointain"]],
  ["rivière", "rivières", "f", ["profond", "calme", "froid"]],
  ["jardin", "jardins", "m", ["fleuri", "secret", "public"]],
  ["histoire", "histoires", "f", ["drôle", "vrai", "mystérieux"]],
  ["film", "films", "m", ["amusant", "effrayant", "long"]],
  ["idée", "idées", "f", ["génial", "original", "bon"]],
  ["journal", "journaux", "m", ["local", "gratuit", "épais"]],
  ["élève", "élèves", "f", ["attentif", "sportif", "gentil"]],
  ["garçon", "garçons", "m", ["gentil", "sportif", "heureux"]],
  ["fille", "filles", "f", ["heureux", "courageux", "créatif"]],
  ["table", "tables", "f", ["rond", "solide", "bas"]],
  ["arbre", "arbres", "m", ["immense", "feuillu", "fruitier"]],
  ["boîte", "boîtes", "f", ["lourd", "vide", "carré"]],
  ["soupe", "soupes", "f", ["chaud", "épicé", "frais"]],
];

/** Adjectifs : [masculin singulier, féminin singulier, masculin pluriel, féminin pluriel, placé avant le nom ?] */
const ADJECTIFS: Record<string, [string, string, string, string, boolean?]> = {
  blanc: ["blanc", "blanche", "blancs", "blanches"], parfumé: ["parfumé", "parfumée", "parfumés", "parfumées"],
  jaune: ["jaune", "jaune", "jaunes", "jaunes"], noir: ["noir", "noire", "noirs", "noires"], gris: ["gris", "grise", "gris", "grises"],
  curieux: ["curieux", "curieuse", "curieux", "curieuses"], ancien: ["ancien", "ancienne", "anciens", "anciennes"],
  grand: ["grand", "grande", "grands", "grandes", true], neuf: ["neuf", "neuve", "neufs", "neuves"], rapide: ["rapide", "rapide", "rapides", "rapides"],
  bleu: ["bleu", "bleue", "bleus", "bleues"], intéressant: ["intéressant", "intéressante", "intéressants", "intéressantes"],
  épais: ["épais", "épaisse", "épais", "épaisses"], joyeux: ["joyeux", "joyeuse", "joyeux", "joyeuses"], doux: ["doux", "douce", "doux", "douces"],
  nouveau: ["nouveau", "nouvelle", "nouveaux", "nouvelles", true], délicieux: ["délicieux", "délicieuse", "délicieux", "délicieuses"],
  sucré: ["sucré", "sucrée", "sucrés", "sucrées"], énorme: ["énorme", "énorme", "énormes", "énormes"],
  fougueux: ["fougueux", "fougueuse", "fougueux", "fougueuses"], brun: ["brun", "brune", "bruns", "brunes"],
  long: ["long", "longue", "longs", "longues"], vert: ["vert", "verte", "verts", "vertes"], léger: ["léger", "légère", "légers", "légères"],
  chaud: ["chaud", "chaude", "chauds", "chaudes"], rayé: ["rayé", "rayée", "rayés", "rayées"], haut: ["haut", "haute", "hauts", "hautes"],
  enneigé: ["enneigé", "enneigée", "enneigés", "enneigées"], lointain: ["lointain", "lointaine", "lointains", "lointaines"],
  profond: ["profond", "profonde", "profonds", "profondes"], calme: ["calme", "calme", "calmes", "calmes"], froid: ["froid", "froide", "froids", "froides"],
  fleuri: ["fleuri", "fleurie", "fleuris", "fleuries"], secret: ["secret", "secrète", "secrets", "secrètes"], public: ["public", "publique", "publics", "publiques"],
  drôle: ["drôle", "drôle", "drôles", "drôles"], vrai: ["vrai", "vraie", "vrais", "vraies"], mystérieux: ["mystérieux", "mystérieuse", "mystérieux", "mystérieuses"],
  amusant: ["amusant", "amusante", "amusants", "amusantes"], effrayant: ["effrayant", "effrayante", "effrayants", "effrayantes"],
  génial: ["génial", "géniale", "géniaux", "géniales"], original: ["original", "originale", "originaux", "originales"], bon: ["bon", "bonne", "bons", "bonnes", true],
  local: ["local", "locale", "locaux", "locales"], gratuit: ["gratuit", "gratuite", "gratuits", "gratuites"],
  attentif: ["attentif", "attentive", "attentifs", "attentives"], sportif: ["sportif", "sportive", "sportifs", "sportives"],
  gentil: ["gentil", "gentille", "gentils", "gentilles"], heureux: ["heureux", "heureuse", "heureux", "heureuses"],
  courageux: ["courageux", "courageuse", "courageux", "courageuses"], créatif: ["créatif", "créative", "créatifs", "créatives"],
  rond: ["rond", "ronde", "ronds", "rondes"], solide: ["solide", "solide", "solides", "solides"], bas: ["bas", "basse", "bas", "basses"],
  immense: ["immense", "immense", "immenses", "immenses"], vieux: ["vieux", "vieille", "vieux", "vieilles", true],
  feuillu: ["feuillu", "feuillue", "feuillus", "feuillues"], fruitier: ["fruitier", "fruitière", "fruitiers", "fruitières"], lourd: ["lourd", "lourde", "lourds", "lourdes"], vide: ["vide", "vide", "vides", "vides"],
  carré: ["carré", "carrée", "carrés", "carrées"], épicé: ["épicé", "épicée", "épicés", "épicées"], frais: ["frais", "fraîche", "frais", "fraîches"],
};

/** Sujets pour l'accord du verbe et du participe : [groupe sujet, personne 2 ou 5, féminin ?] */
const SUJETS_GN: [string, 2 | 5, boolean][] = [
  ["Ma grand-mère", 2, true], ["Le facteur", 2, false], ["Mon cousin", 2, false], ["La directrice", 2, true],
  ["Mes amies", 5, true], ["Les joueurs de l'équipe", 5, false], ["Les élèves de ma classe", 5, false], ["Mes deux sœurs", 5, true],
  ["Le voisin d'en face", 2, false], ["Les cousines de Léa", 5, true],
];
const COMPLEMENTS_VERBES: Record<string, string> = {
  chanter: "une chanson", regarder: "les étoiles", préparer: "le souper", chercher: "la clé du garage", dessiner: "un château",
  porter: "des boîtes", raconter: "une histoire", visiter: "le musée", garder: "le secret", jouer: "au soccer", travailler: "dans le jardin",
  finir: "le casse-tête", choisir: "un livre", remplir: "les bouteilles", réussir: "le test",
};

export function questionAccord(niveau: Niveau, h: () => number): Question {
  const type = niveau <= 2 ? choisir(h, ["adjectif", "adjectif", "pluriel-verbe"]) : niveau === 3 ? choisir(h, ["adjectif", "pluriel-verbe", "participe"]) : choisir(h, ["adjectif", "participe", "pluriel-verbe", "participe"]);
  if (type === "adjectif") {
    const [sing, plur, genre, adjs] = choisir(h, NOMS);
    const adj = choisir(h, adjs);
    const formes = ADJECTIFS[adj];
    const pluriel = h() < 0.6;
    const i = (genre === "f" ? 1 : 0) + (pluriel ? 2 : 0);
    const bonne = formes[i] as string;
    const avant = formes[4];
    const det = pluriel ? "des" : genre === "f" ? "une" : "un";
    const nom = pluriel ? plur : sing;
    // « des » devient « de » devant un adjectif placé avant le nom au pluriel.
    const enonce = avant ? `${pluriel ? "de" : det} ___ ${nom} (${adj})` : `${det} ${nom} ___ (${adj})`;
    const explication = `« ${nom} » est ${genre === "f" ? "féminin" : "masculin"} ${pluriel ? "pluriel" : "singulier"} : l'adjectif s'accorde → ${bonne}.`;
    const autres = [...new Set(formes.slice(0, 4) as string[])].filter((x) => x !== bonne);
    if (niveau >= 3 && h() < 0.5) return { type: "saisie", consigne: "Accorde l'adjectif", enonce: enonce.charAt(0).toUpperCase() + enonce.slice(1), acceptees: [bonne], explication };
    if (!autres.length) return questionAccord(niveau, h);
    return { type: "choix", consigne: "Choisis le bon accord", enonce: enonce.charAt(0).toUpperCase() + enonce.slice(1), bonne, autres, explication };
  }
  if (type === "pluriel-verbe") {
    const [gs, p] = choisir(h, SUJETS_GN);
    const nomVerbe = choisir(h, Object.keys(COMPLEMENTS_VERBES));
    const v = VERBES_FR.find((x) => x.inf === nomVerbe)!;
    const temps: Temps = niveau <= 2 ? "présent" : choisir(h, ["présent", "imparfait", "futur simple"]);
    const bonne = conjuguer(v, temps, p);
    const autre = conjuguer(v, temps, p === 2 ? 5 : 2);
    const autres = [...new Set([autre, conjuguer(v, temps, p === 2 ? 1 : 3), v.inf])].filter((x) => x !== bonne);
    return {
      type: "choix",
      consigne: "Accorde le verbe avec son sujet",
      enonce: `${INDICES_TEMPS[temps]} ${gs.charAt(0).toLowerCase() + gs.slice(1)} ___ ${COMPLEMENTS_VERBES[nomVerbe]}. (${nomVerbe}, ${temps})`,
      bonne,
      autres,
      explication: `Le noyau du sujet est ${p === 5 ? "au pluriel" : "au singulier"} (« ${gs} ») : ${bonne}.`,
    };
  }
  // Participe passé avec être
  const [gs, p, feminin] = choisir(h, SUJETS_GN);
  const v = choisir(h, VERBES_FR.filter((x) => x.etre));
  const bonne = conjuguer(v, "passé composé", p, feminin).split(" ")[1];
  const formes = [v.pp, v.pp + "e", v.pp + "s", v.pp + "es"];
  return {
    type: "choix",
    consigne: "Accorde le participe passé",
    enonce: `Hier, ${gs.charAt(0).toLowerCase() + gs.slice(1)} ${AUX_ETRE[p]} ___ (${v.inf}).`,
    bonne,
    autres: formes.filter((x) => x !== bonne),
    explication: `« ${v.inf} » se conjugue avec être : le participe s'accorde avec le sujet « ${gs} » (${feminin ? "féminin" : "masculin"} ${p === 5 ? "pluriel" : "singulier"}) → ${bonne}.`,
  };
}

// ════════════════════════════════════════════════════════════
// HOMOPHONES (phrases à trous écrites à la main)
// ════════════════════════════════════════════════════════════

type Serie = { niveau: Niveau; choix: string[]; regles: Record<string, string>; phrases: [string, string][] };
const HOMOPHONES: Serie[] = [
  { niveau: 1, choix: ["a", "à"], regles: { a: "« a » est le verbe avoir : on peut le remplacer par « avait ».", à: "« à » est une préposition : on ne peut pas dire « avait »." }, phrases: [
    ["Léo ___ trouvé un trésor dans le sable.", "a"], ["Nous irons ___ Québec cet été.", "à"], ["Ma voisine ___ trois chats.", "a"],
    ["Il est arrivé ___ huit heures.", "à"], ["Le bébé ___ souri pour la première fois.", "a"], ["J'ai offert un dessin ___ ma mère.", "à"],
    ["On ___ gagné le match de dimanche.", "a"], ["Le cahier ___ spirale est rouge.", "à"]] },
  { niveau: 1, choix: ["et", "est"], regles: { et: "« et » relie deux mots ou deux phrases : on peut dire « et puis ».", est: "« est » est le verbe être : on peut le remplacer par « était »." }, phrases: [
    ["Le ciel ___ gris ce matin.", "est"], ["J'aime les pommes ___ les poires.", "et"], ["Ce chien ___ très obéissant.", "est"],
    ["Elle a pris son sac ___ elle est partie.", "et"], ["Mon père ___ pompier.", "est"], ["Il fait froid ___ il neige.", "et"],
    ["La soupe ___ trop chaude.", "est"], ["Mathis ___ Zoé jouent aux cartes.", "et"]] },
  { niveau: 2, choix: ["on", "ont"], regles: { on: "« on » est un pronom : on peut le remplacer par « il ».", ont: "« ont » est le verbe avoir : on peut le remplacer par « avaient »." }, phrases: [
    ["Mes parents ___ acheté une tente.", "ont"], ["Demain, ___ ira au cinéma.", "on"], ["Les oiseaux ___ construit un nid.", "ont"],
    ["___ entend la pluie sur le toit.", "On"], ["Ils ___ peur des orages.", "ont"], ["Après l'école, ___ joue dehors.", "on"],
    ["Les joueurs ___ soif après la partie.", "ont"], ["Est-ce qu'___ peut entrer ?", "on"]] },
  { niveau: 2, choix: ["son", "sont"], regles: { son: "« son » est un déterminant possessif : on peut dire « mon ».", sont: "« sont » est le verbe être : on peut dire « étaient »." }, phrases: [
    ["Les fenêtres ___ ouvertes.", "sont"], ["Alex cherche ___ ballon.", "son"], ["Ces fraises ___ délicieuses.", "sont"],
    ["Elle a perdu ___ parapluie.", "son"], ["Mes cousins ___ en vacances.", "sont"], ["Le chat dort dans ___ panier.", "son"],
    ["Les routes ___ glissantes.", "sont"], ["Il a prêté ___ vélo à Noah.", "son"]] },
  { niveau: 2, choix: ["mes", "mais"], regles: { mes: "« mes » est un déterminant possessif (les miens) : on peut dire « tes ».", mais: "« mais » marque une opposition : on peut dire « cependant »." }, phrases: [
    ["J'ai rangé ___ souliers dans le placard.", "mes"], ["Il voulait venir, ___ il était malade.", "mais"], ["___ amis m'attendent dehors.", "Mes"],
    ["C'est petit, ___ c'est confortable.", "mais"], ["J'ai oublié ___ clés à l'école.", "mes"], ["Elle court vite, ___ elle se fatigue.", "mais"]] },
  { niveau: 3, choix: ["ou", "où"], regles: { ou: "« ou » sans accent veut dire « ou bien ».", où: "« où » avec accent indique un lieu ou un moment." }, phrases: [
    ["Préfères-tu le chocolat ___ la vanille ?", "ou"], ["La ville ___ je suis né est petite.", "où"], ["Tu viens ce soir ___ demain ?", "ou"],
    ["___ as-tu mis mon crayon ?", "Où"], ["Le jour ___ il a neigé, l'école était fermée.", "où"], ["Rouge ___ bleu, choisis vite !", "ou"],
    ["Je ne sais pas ___ aller.", "où"]] },
  { niveau: 3, choix: ["ces", "ses", "c'est", "s'est"], regles: {
    ces: "« ces » montre quelque chose : on peut dire « ces … -là ».", ses: "« ses » = les siens, les siennes (possessif).",
    "c'est": "« c'est » = cela est.", "s'est": "« s'est » vient d'un verbe pronominal (se lever, se tromper…)." }, phrases: [
    ["Regarde ___ oiseaux sur la clôture !", "ces"], ["Noah a oublié ___ lunettes.", "ses"], ["___ mon plat préféré.", "C'est"],
    ["Elle ___ levée très tôt.", "s'est"], ["Il range ___ cartes de hockey.", "ses"], ["___ montagnes sont magnifiques.", "Ces"],
    ["Le chien ___ caché sous le lit.", "s'est"], ["___ une bonne idée !", "C'est"]] },
  { niveau: 3, choix: ["ce", "se"], regles: { ce: "« ce » est un déterminant ou un pronom démonstratif (ce livre, ce que…).", se: "« se » accompagne un verbe pronominal (se laver, se dépêcher)." }, phrases: [
    ["Il ___ brosse les dents.", "se"], ["___ matin, il fait beau.", "Ce"], ["Les enfants ___ cachent derrière l'arbre.", "se"],
    ["___ que tu dis est vrai.", "Ce"], ["Elle ___ dépêche pour ne pas être en retard.", "se"], ["J'adore ___ jeu.", "ce"]] },
  { niveau: 4, choix: ["la", "l'a", "là"], regles: { la: "« la » est un déterminant ou un pronom (la balle, je la vois).", "l'a": "« l'a » = le/la + a (avoir) : on peut dire « l'avait ».", là: "« là » avec accent indique un lieu." }, phrases: [
    ["Pose ta tasse ___, sur la table.", "là"], ["Elle a perdu sa clé, mais Paul ___ retrouvée.", "l'a"], ["___ neige tombe doucement.", "La"],
    ["Ce gâteau ? Ma tante ___ préparé.", "l'a"], ["Je ___ vois au fond de la classe.", "la"], ["Reste ___ et attends-moi.", "là"]] },
  { niveau: 4, choix: ["peu", "peut", "peux"], regles: { peu: "« peu » = pas beaucoup.", peut: "« peut » = verbe pouvoir avec il, elle, on (on peut dire « pouvait »).", peux: "« peux » = verbe pouvoir avec je ou tu." }, phrases: [
    ["Il reste un ___ de lait.", "peu"], ["Elle ___ venir avec nous.", "peut"], ["Tu ___ m'aider ?", "peux"],
    ["J'ai ___ dormi cette nuit.", "peu"], ["Je ___ le faire seul.", "peux"], ["On ___ partir maintenant.", "peut"]] },
  { niveau: 5, choix: ["leur", "leurs"], regles: { leur: "Devant un verbe, « leur » est un pronom invariable (= à eux). Devant un nom singulier, il reste « leur ».", leurs: "Devant un nom pluriel, le déterminant « leurs » prend un s." }, phrases: [
    ["Les élèves ont rangé ___ livres.", "leurs"], ["Je ___ ai prêté mon ballon.", "leur"], ["Ils ont vendu ___ maison.", "leur"],
    ["Elles promènent ___ chiens.", "leurs"], ["Dis-___ de venir.", "leur"], ["Les oiseaux nourrissent ___ petits.", "leurs"]] },
  { niveau: 5, choix: ["quel", "quelle", "qu'elle"], regles: { quel: "« quel » (masculin) accompagne un nom masculin.", quelle: "« quelle » (féminin) accompagne un nom féminin.", "qu'elle": "« qu'elle » = que + elle : on peut dire « qu'il »." }, phrases: [
    ["___ belle journée !", "Quelle"], ["Je pense ___ a raison.", "qu'elle"], ["___ film veux-tu voir ?", "Quel"],
    ["Il faut ___ se repose.", "qu'elle"], ["___ heure est-il ?", "Quelle"], ["Sais-tu ___ jour nous sommes ?", "quel"]] },
  { niveau: 5, choix: ["sans", "s'en", "cent"], regles: { sans: "« sans » = le contraire de « avec ».", "s'en": "« s'en » = se + en (s'en aller, s'en souvenir).", cent: "« cent » est le nombre 100." }, phrases: [
    ["Il est parti ___ son manteau.", "sans"], ["Elle ___ souviendra toute sa vie.", "s'en"], ["Ce vélo coûte ___ dollars.", "cent"],
    ["Ils ___ vont déjà ?", "s'en"], ["Je bois mon chocolat ___ sucre.", "sans"], ["Il y avait ___ personnes au spectacle.", "cent"]] },
];

export function questionHomophone(niveau: Niveau, h: () => number): Question {
  const series = HOMOPHONES.filter((s) => Math.abs(s.niveau - niveau) <= 1);
  const s = choisir(h, series.length ? series : HOMOPHONES);
  const [phrase, reponse] = choisir(h, s.phrases);
  const base = reponse.toLowerCase();
  const majuscule = reponse !== base;
  const cap = (x: string) => (majuscule ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  return {
    type: "choix",
    consigne: "Choisis le bon homophone",
    enonce: phrase,
    bonne: reponse,
    autres: s.choix.filter((x) => x !== base).map(cap),
    explication: s.regles[base],
  };
}

// ════════════════════════════════════════════════════════════
// VOCABULAIRE (synonymes et contraires)
// ════════════════════════════════════════════════════════════

/** [mot, synonyme, contraire, niveau] — chaque mot vient d'un champ de sens différent, pour que les pièges soient faux. */
const MOTS: [string, string, string, Niveau][] = [
  ["content", "heureux", "triste", 1], ["rapide", "vite", "lent", 1], ["grand", "immense", "petit", 1], ["commencer", "débuter", "finir", 1],
  ["propre", "net", "sale", 1], ["froid", "glacial", "chaud", 1], ["facile", "simple", "difficile", 1], ["ouvrir", "déverrouiller", "fermer", 1],
  ["peureux", "craintif", "courageux", 2], ["bavard", "jasant", "silencieux", 2], ["joli", "beau", "laid", 2], ["riche", "fortuné", "pauvre", 2],
  ["calme", "paisible", "agité", 2], ["solide", "robuste", "fragile", 2], ["acheter", "se procurer", "vendre", 2], ["gagner", "remporter", "perdre", 2],
  ["généreux", "altruiste", "égoïste", 3], ["rare", "exceptionnel", "fréquent", 3], ["obscur", "sombre", "lumineux", 3], ["augmenter", "accroître", "diminuer", 3],
  ["ancien", "vieux", "moderne", 3], ["honnête", "sincère", "menteur", 3], ["construire", "bâtir", "démolir", 3], ["accepter", "consentir", "refuser", 3],
  ["habile", "adroit", "maladroit", 4], ["prudent", "précautionneux", "imprudent", 4], ["ravi", "enchanté", "déçu", 4], ["ponctuel", "exact", "retardataire", 4],
  ["éphémère", "passager", "durable", 4], ["fréquenter", "côtoyer", "éviter", 4], ["épuisé", "exténué", "reposé", 4], ["modeste", "humble", "vaniteux", 4],
  ["perspicace", "clairvoyant", "naïf", 5], ["laborieux", "ardu", "aisé", 5], ["loquace", "volubile", "taciturne", 5], ["frugal", "sobre", "plantureux", 5],
  ["véhément", "fougueux", "mesuré", 5], ["intrépide", "brave", "froussard", 5], ["opulent", "luxueux", "misérable", 5], ["incongru", "déplacé", "approprié", 5],
];

export function questionVocabulaire(niveau: Niveau, h: () => number): Question {
  const proches = MOTS.filter((m) => Math.abs(m[3] - niveau) <= 1);
  const [mot, syn, contr] = choisir(h, proches);
  const synonyme = h() < 0.5;
  const bonne = synonyme ? syn : contr;
  // Pièges : synonymes ou contraires d'autres mots (jamais ceux de ce mot).
  const interdits = new Set([mot, syn, contr]);
  const reserve = melanger(h, proches.filter((m) => m[0] !== mot).flatMap((m) => [m[1], m[2]])).filter((x) => !interdits.has(x));
  return {
    type: "choix",
    consigne: synonyme ? "Trouve le synonyme" : "Trouve le contraire",
    enonce: synonyme ? `Un mot de même sens que « ${mot} » :` : `Le contraire de « ${mot} » :`,
    bonne,
    autres: [...new Set(reserve)].slice(0, 3),
    explication: `« ${mot} » : synonyme « ${syn} », contraire « ${contr} ».`,
  };
}

// ════════════════════════════════════════════════════════════
// DICTÉE (phrases construites : sujet + verbe conjugué + complément)
// ════════════════════════════════════════════════════════════

const SUJETS_DICTEE: [string, number, boolean][] = [
  ["mes cousines", 5, true], ["le facteur", 2, false], ["nous", 3, false], ["vous", 4, false], ["ma grand-mère", 2, true],
  ["les élèves", 5, false], ["tu", 1, false], ["mon petit frère", 2, false], ["les joueuses", 5, true], ["je", 0, false],
];
const COMPLEMENTS_DICTEE: Record<string, string> = {
  chanter: "une chanson très douce", regarder: "les étoiles dans le ciel", préparer: "un gâteau au chocolat", chercher: "la clé du garage",
  dessiner: "un grand château fort", porter: "des boîtes très lourdes", raconter: "une histoire drôle", visiter: "le musée de la ville",
  jouer: "au soccer dans la cour", travailler: "dans le jardin", finir: "le casse-tête du salon", choisir: "un livre à la bibliothèque",
  remplir: "les bouteilles d'eau", marcher: "jusqu'au parc", danser: "sur la musique", garder: "le secret",
};
const DEBUTS: Record<Temps, string> = {
  "présent": "Chaque samedi,", "imparfait": "Autrefois,", "futur simple": "Demain,", "conditionnel présent": "Avec plus de temps,", "passé composé": "Hier,",
};

export function questionDictee(niveau: Niveau, h: () => number): Question {
  const temps = choisir(h, TEMPS_PAR_NIVEAU[niveau]);
  const nomVerbe = choisir(h, Object.keys(COMPLEMENTS_DICTEE));
  const v = VERBES_FR.find((x) => x.inf === nomVerbe)!;
  const [gs, p] = choisir(h, SUJETS_DICTEE);
  const forme = conjuguer(v, temps, p);
  const debutSujet = gs === "je" && /^[aeéèêiouh]/.test(forme) ? "j'" : gs + " ";
  const phrase = `${DEBUTS[temps]} ${debutSujet}${forme} ${COMPLEMENTS_DICTEE[nomVerbe]}.`;
  const motVerbe = forme.split(" ").pop()!;
  const conseils: Record<string, string> = {
    [motVerbe]: `« ${nomVerbe} » au ${temps} avec le sujet « ${gs} » : ${forme}.`,
  };
  return {
    type: "dictee",
    consigne: "Écoute et écris la phrase",
    enonce: "Écris exactement ce que tu entends, avec la ponctuation.",
    phrase,
    conseils,
    explication: `Dictée : « ${phrase} »`,
  };
}
