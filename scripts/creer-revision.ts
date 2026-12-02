// Transforme un examen (JSON) en lien d'import « …/#revision=… » pour l'Espace parents.
// Usage : npx tsx scripts/creer-revision.ts <fichier.json> [adresse-du-site]
// Le fichier JSON : { "nom": "Sciences", "icone": "🔬", "examens": [{ "titre": "...", "notes": "...", "questions": [...] }] }
// ⚠️ Le contenu des cahiers ne doit jamais être mis dans le dépôt (public) : garder ces fichiers hors de Git.
import { readFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import type { Question } from "../src/contenu/types";

type Entree = { id?: string; nom: string; icone?: string; examens: { id?: string; titre: string; notes?: string; questions: Question[] }[] };

const slug = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

const [fichier, site = "https://abrmed.github.io/KidsScool"] = process.argv.slice(2);
if (!fichier) throw new Error("Usage : npx tsx scripts/creer-revision.ts <fichier.json> [adresse-du-site]");
const e = JSON.parse(readFileSync(fichier, "utf8")) as Entree;

const problemes: string[] = [];
const maintenant = Date.now();
const matiere = {
  id: e.id ?? `r-${slug(e.nom)}`,
  nom: e.nom,
  icone: e.icone ?? "📘",
  profils: [] as string[], // assignés sur l'appareil (tous les enfants par défaut)
  creeLe: maintenant,
  examens: e.examens.map((x) => {
    x.questions.forEach((q, i) => {
      const où = `« ${x.titre} », question ${i + 1}`;
      if (!q.enonce || !q.explication) problemes.push(`${où} : énoncé ou explication manquant`);
      if (q.type === "choix" && (q.autres.includes(q.bonne) || q.autres.length < 1)) problemes.push(`${où} : choix invalides`);
      if (q.type === "saisie" && !q.acceptees.length) problemes.push(`${où} : aucune réponse acceptée`);
      if (q.type === "redaction" && !q.criteres.length) problemes.push(`${où} : aucun critère`);
    });
    return { id: x.id ?? `e-${slug(x.titre)}`, titre: x.titre, notes: x.notes, questions: x.questions, creeLe: maintenant };
  }),
};
if (problemes.length) { console.error(problemes.join("\n")); process.exit(1); }

const code = deflateRawSync(Buffer.from(JSON.stringify({ v: 1, revisions: [matiere] }))).toString("base64url");
const n = matiere.examens.reduce((t, x) => t + x.questions.length, 0);
console.log(`${matiere.icone} ${matiere.nom} : ${matiere.examens.length} examen(s), ${n} questions, lien de ${code.length + site.length + 11} caractères`);
console.log(`${site}/#revision=${code}`);
