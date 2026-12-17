import { uniteDeRevision } from "../src/lib/revision";
import type { Donnees } from "../src/lib/stockage";
import { decouperPhrases } from "../src/lib/examenAuto";
// Vérifie toutes les unités et tous les niveaux : nombre de questions, doublons,
// bonnes réponses acceptées par le correcteur, textes sans « NaN » ni « undefined ».
// Usage : npx tsx scripts/verifier-contenu.ts
import { MATIERES, NIVEAUX_CONTENU as NIVEAUX, QUESTIONS_PAR_LECON, trouverTexte } from "../src/contenu";
import { cleQuestion, creerHasard } from "../src/contenu/outils";
import { prochaineEtape, reussite } from "../src/contenu/parcours";
import { bonneReponse, estCorrecte, evaluer } from "../src/lib/correction";
import type { EtapeFaite, Question, QuestionDictee, QuestionRedaction } from "../src/contenu/types";

let erreurs = 0;
let verifiees = 0;
const vus = new Set<string>();
const signaler = (m: string) => { erreurs++; if (!vus.has(m) && vus.size < 40) { vus.add(m); console.log("✗", m); } };

for (const m of MATIERES) for (const u of m.unites) for (const n of NIVEAUX) for (let graine = 1; graine <= 200; graine++) {
  const attendu = u.nombreQuestions ?? QUESTIONS_PAR_LECON;
  const qs = u.produire(n, attendu, creerHasard(graine));
  const ou = `${m.id}/${u.id}/niveau ${n}`;
  if (qs.length !== attendu) signaler(`${ou} : ${qs.length} questions`);
  if (new Set(qs.map((q) => JSON.stringify(q))).size !== qs.length) signaler(`${ou} : doublon`);
  for (const q of qs) {
    verifiees++;
    const texte = JSON.stringify(q);
    if (/NaN|undefined|Infinity/.test(texte)) signaler(`${ou} : ${q.enonce}`);
    if (q.texteId && !trouverTexte(q.texteId)) signaler(`${ou} : texte introuvable ${q.texteId}`);
    if (!estCorrecte(q, bonneReponse(q))) signaler(`${ou} : bonne réponse refusée → ${q.enonce} (${bonneReponse(q)})`);
    if (q.type === "choix") {
      if (q.autres.length < 1) signaler(`${ou} : pas de distracteur → ${q.enonce}`);
      if (q.autres.includes(q.bonne)) signaler(`${ou} : distracteur = bonne réponse → ${q.enonce}`);
      if (new Set(q.autres).size !== q.autres.length) signaler(`${ou} : distracteurs en double → ${q.enonce}`);
      for (const a of q.autres) if (estCorrecte(q, a)) signaler(`${ou} : distracteur accepté → ${a}`);
    }
    if (q.type === "ordre" && (q.intrus ?? []).some((i) => q.mots.includes(i))) signaler(`${ou} : intrus présent dans la phrase`);
  }
}
// ── Cas de correction typiques (réponses rédigées et dictée) ──
const dictee: QuestionDictee = { type: "dictee", consigne: "", enonce: "", explication: "", phrase: "Mes amis sont arrivés en retard ce matin.", conseils: { "arrivés": "Accord avec « mes amis »." } };
const cas = (nom: string, ok: boolean) => { if (!ok) signaler(`correction : ${nom}`); };
cas("dictée parfaite = 1 point", evaluer(dictee, "Mes amis sont arrivés en retard ce matin.").points === 1);
const e1 = evaluer(dictee, "Mes amis sont arriver en retard ce matin.");
cas("dictée 1 faute = ½ point + conseil", e1.points === 0.5 && !!e1.commentaires?.some((c) => c.texte.includes("Accord avec")));
const e2 = evaluer(dictee, "mes ami son arrive en retar ce matin");
cas("dictée beaucoup de fautes = 0", e2.points === 0 && (e2.commentaires?.length ?? 0) >= 4);
cas("dictée accent manquant expliqué", !!evaluer(dictee, "Mes amis sont arrives en retard ce matin.").commentaires?.some((c) => c.texte.includes("accents")));
const red: QuestionRedaction = { type: "redaction", consigne: "", enonce: "", explication: "", modele: "", criteres: [
  { idee: "A", mots: ["barrage"], siAbsent: "Manque A" }, { idee: "B", mots: ["animaux"], siAbsent: "Manque B" }] };
cas("rédaction vide = 0", evaluer(red, "").points === 0);
cas("rédaction 1 idée sur 2 = ½ + commentaire", (() => { const e = evaluer(red, "Le castor construit des barrages dans les ruisseaux."); return e.points === 0.5 && !!e.commentaires?.some((c) => c.texte === "Manque B"); })());
cas("rédaction complète = 1", evaluer(red, "Le castor construit des barrages qui aident les animaux.").points === 1);
cas("rédaction sans accents reconnue", evaluer(red, "Le castor fait des BARRAGES pour les animaux.").points === 1);

// Parcours sans fin : 60 étapes simulées (élève fort, puis faible) ; chaque étape a ses 6 activités et un texte valide,
// la difficulté reste entre 1 et 5, monte à 80 % et plus, descend sous 50 %, et le roman se lit dans l'ordre.
for (const m of MATIERES) if (m.parcours) {
  const hist: EtapeFaite[] = [];
  for (let k = 0; k < 60; k++) {
    const e = prochaineEtape(m.parcours, hist);
    const ou = `Parcours ${m.id} étape ${e.numero}`;
    const avecLecture = m.parcours.lectures.length > 0;
    if (e.activites.length !== m.parcours.activites.length + (avecLecture ? 1 : 0)) signaler(`${ou} : ${e.activites.length} activités`);
    if (new Set([...m.parcours.activites, ...m.unites.map((u) => u.id)]).size !== m.unites.length) signaler(`${ou} : activité inconnue`);
    if (avecLecture && (!e.lecture || !trouverTexte(e.lecture.texteId))) signaler(`${ou} : texte manquant`);
    for (const uid of e.activites) {
      const u = m.unites.find((x) => x.id === uid);
      if (!u) { signaler(`${ou} : unité inconnue ${uid}`); continue; }
      const qs = u.produireTexte && e.lecture ? u.produireTexte(e.lecture.texteId, 8, () => 0.3) : u.produire(e.contenu, 8, () => 0.3);
      if (!qs.length || (u.produireTexte && qs.some((q) => q.texteId !== e.lecture?.texteId))) signaler(`${ou} : ${uid} mal construit`);
    }
    const prec = hist[hist.length - 1];
    if (prec) {
      const attendu = Math.min(5, Math.max(1, prec.contenu + (reussite(prec) >= 0.8 ? 1 : reussite(prec) < 0.5 ? -1 : 0)));
      if (e.contenu !== attendu) signaler(`${ou} : difficulté ${e.contenu} au lieu de ${attendu}`);
    }
    const taux = k < 25 ? 1 : k < 45 ? 0.3 : 0.65; // fort, faible, moyen
    hist.push({ ...e, faites: Object.fromEntries(e.activites.map((u) => [u, { score: 8 * taux, total: 8, etoiles: 2 }])) });
  }
  if (Math.max(...hist.map((e) => e.contenu)) !== 5 || Math.min(...hist.slice(25).map((e) => e.contenu)) !== 1) signaler(`Parcours ${m.id} : la difficulté ne s'adapte pas`);
  // Toutes les unités de la matière sont dans chaque étape.
  if (m.unites.some((u) => !hist[0].activites.includes(u.id) && !["comprehension", "roman", "classiques"].includes(u.id))) signaler(`Parcours ${m.id} : une unité manque dans l'étape`);
  // Questions déjà vues évitées : deux leçons de suite, au même niveau, ne se répètent pas (quand la banque le permet).
  for (const uid of m.parcours.activites) {
    const u = m.unites.find((x) => x.id === uid)!;
    const n = u.nombreQuestions ?? QUESTIONS_PAR_LECON;
    const a = u.produire(2, n, creerHasard(7));
    const b = u.produire(2, n, creerHasard(8), new Set(a.map(cleQuestion)));
    const repetees = b.filter((q) => a.some((x) => cleQuestion(x) === cleQuestion(q))).length;
    if (repetees > 0) signaler(`Parcours ${m.id} : ${uid} répète ${repetees} question(s) déjà vue(s)`);
  }
  if (!m.parcours.lectures.length) continue;
  const chapitres = hist.map((e) => e.lecture?.texteId).filter((t) => t?.startsWith("phare-"));
  if (chapitres.join() !== ["phare-1", "phare-2", "phare-3", "phare-4", "phare-5"].join()) signaler(`Parcours ${m.id} : chapitres du roman ${chapitres.join()}`);
  if (new Set(hist.map((e) => e.lecture?.texteId)).size < 15) signaler(`Parcours ${m.id} : trop peu de textes différents`);
}

// Réponses négatives tapées avec le clavier normal du téléphone (tiret, signe moins, espace).
{
  const neg: Question = { type: "saisie", format: "nombre", consigne: "", enonce: "", explication: "", acceptees: ["-5"] };
  cas("nombre négatif « -5 »", evaluer(neg, "-5").points === 1);
  cas("nombre négatif « − 5 »", evaluer(neg, "− 5").points === 1);
  cas("nombre négatif « –5 »", evaluer(neg, "–5").points === 1);
}

// Scanner : les phrases mal lues (charabia) ne deviennent jamais des questions ; les bonnes phrases restent.
{
  const lu = "1 Les planètes écuse sont SAJarn j 221 04 a\ne Elles sont plus OM os as dusolen CT;;\n• Les planètes rocheuses sont proches du Soleil\nL'ADN contient l'information génétique des êtres vivants.";
  const phrases = decouperPhrases(lu);
  cas("scanner : charabia écarté", !phrases.some((p) => /SAJarn|CT;|OM os/.test(p)));
  cas("scanner : puce et sigle gardés", phrases.includes("Les planètes rocheuses sont proches du Soleil.") && phrases.some((p) => p.startsWith("L'ADN")));
}

// Ancien examen scanné avec du charabia : les questions mal lues ne sont plus posées à l'enfant.
{
  const bonnes = ["Le Soleil est une étoile.", "La Terre tourne autour du Soleil en 365 jours.", "Mars est surnommée la planète rouge.", "Jupiter est la plus grosse planète.", "Saturne possède de grands anneaux.", "La Lune tourne autour de la Terre."];
  const mauvaise = "Les planètes écuse sont SAJarn j 221 04 a e Elles sont plus OM os as dusolen CT;; e Elles sont surtout composées de dass.";
  const q = (p: string): Question => ({ type: "choix", consigne: "Vrai ou faux ?", enonce: p, bonne: "Vrai", autres: ["Faux"], explication: `D'après la fiche : « ${p} »` });
  const d = { profils: [], profilActif: "x", resultats: [], revisions: [{ id: "m", nom: "DÉMO", icone: "🔬", profils: ["x"], creeLe: 0, examens: [{ id: "e", titre: "DÉMO", creeLe: 0, questions: [...bonnes.map(q), q(mauvaise), q(mauvaise + " ")] }] }] } as unknown as Donnees;
  const r = uniteDeRevision(d, "m", "e")!;
  const tirees = r.unite.produire(3, 50, creerHasard(1));
  cas("révision : questions en charabia écartées d'un ancien examen", tirees.length === bonnes.length && !tirees.some((x) => x.enonce.includes("SAJarn")));
}

// Pages imprimées : les consignes et questions d'exercices ne deviennent jamais des questions (capture du 16 déc.).
{
  const lu = "q À l'aide de crayons de couleur différents, identifie les 3 différentes parties sur l'image suivante: eu.\nExplique pourquoi les feuilles sont vertes.\nQuelle est la fonction des racines ?\nLa cellule est l'unité de base de tous les êtres vivants.\nLes racines absorbent l'eau et les sels minéraux du sol.";
  const phrases = decouperPhrases(lu);
  cas("scanner : consignes d'exercices écartées", !phrases.some((p) => /identifie|Explique|Quelle est/.test(p)));
  cas("scanner : notions du cours gardées", phrases.length === 2 && phrases.some((p) => p.startsWith("La cellule")) && phrases.some((p) => p.startsWith("Les racines")));
  const bonnes = ["Le Soleil est une étoile.", "La Terre tourne autour du Soleil en 365 jours.", "Mars est surnommée la planète rouge.", "Jupiter est la plus grosse planète.", "Saturne possède de grands anneaux.", "La Lune tourne autour de la Terre."];
  const consigne = "q À l'aide de crayons de couleur différents, identifie les 3 différentes parties sur l'image suivante: eu.";
  const q = (p: string, enonce = p, bonne = "Vrai"): Question => ({ type: "choix", consigne: "Vrai ou faux ?", enonce, bonne, autres: [bonne === "Vrai" ? "Faux" : "Vrai"], explication: `D'après la fiche : « ${p} »${bonne === "Faux" ? " Le mot juste est « 3 »." : ""}` });
  const d = { profils: [], profilActif: "x", resultats: [], revisions: [{ id: "m", nom: "DÉMO", icone: "🔬", profils: ["x"], creeLe: 0, examens: [{ id: "e", titre: "DÉMO", creeLe: 0, questions: [...bonnes.map((p) => q(p)), q(consigne), q(consigne, consigne.replace("3", "1"), "Faux")] }] }] } as unknown as Donnees;
  const tirees = uniteDeRevision(d, "m", "e")!.unite.produire(3, 50, creerHasard(1));
  cas("révision : consignes écartées d'un ancien examen", tirees.length === bonnes.length && !tirees.some((x) => x.enonce.includes("identifie")));
}

console.log(`${verifiees} questions vérifiées, ${erreurs} problème(s).`);
process.exit(erreurs ? 1 : 0);

