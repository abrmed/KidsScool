"use client";
// Les données vivent dans le navigateur de l'appareil. Seuls les résultats des modules sont aussi déposés,
// chiffrés, dans la boîte en ligne de la famille (voir synchro.ts), pour arriver tout seuls dans l'Espace parents.
import { useSyncExternalStore } from "react";
import type { Annotation, Commentaire, Etape, EtapeFaite, MatiereId, Niveau, Question } from "@/contenu/types";

export type CodeProtege = { sel: string; empreinte: string };
/** Un joueur. « code » : code secret de l'enfant (empreinte seulement, jamais le code lui-même). */
export type Profil = { id: string; prenom: string; avatar: string; code?: CodeProtege };

export type ReponseEleve = {
  question: Question;
  donnee: string;
  correcte: boolean;
  bonneReponse: string;
  /** 0, ½ ou 1 (réponses rédigées et dictée peuvent valoir ½). Absent = 1 si correcte, sinon 0. */
  points?: number;
  /** Commentaires automatiques (réponses rédigées, dictée). */
  commentaires?: Commentaire[];
  /** Démarche écrite par l'élève (situations-problèmes). */
  demarche?: string;
};

/** Révision d'un parent : notes ajustées, mot pour l'enfant, publication. */
export type Revue = { ajustements: Record<number, number>; motParent: string; publieeLe?: number };

/** Ce que l'enfant voit après publication par un parent (jamais les réponses des choix multiples). */
export type Retour = {
  id: string;
  profilId: string;
  prenom: string;
  titre: string;
  date: number;
  scoreInitial: number;
  scoreRevise: number;
  total: number;
  motParent: string;
  items: { numero: number; consigne: string; enonce: string; texteId?: string; donnee: string; points: number; commentaires: Commentaire[]; modele: string }[];
  vu: boolean;
};

export type Resultat = {
  id: string;
  profilId: string;
  prenom: string;
  /** Matière (« anglais », « francais », « maths ») ou révision créée par un parent (« perso:… »). */
  matiere: MatiereId | `perso:${string}`;
  matiereNom: string;
  uniteId: string;
  uniteTitre: string;
  niveau: Niveau;
  debut: number;
  fin: number;
  score: number;
  total: number;
  reponses: ReponseEleve[];
  /** Fiche reçue d'un autre appareil (importée par un parent). */
  importee?: boolean;
  /** Envoi de la fiche aux parents : « attente » tant que l'enfant ne l'a pas envoyée (rappel sur son accueil). */
  envoi?: "attente" | "fait";
  revue?: Revue;
  /** Annotations de l'élève sur le texte de lecture (par identifiant de texte). */
  annotations?: Record<string, Annotation>;
  /** Défi concentration : temps passé à lire le texte avant les questions (ms). */
  tempsLecture?: number;
  /** Défi mémoire : l'élève a répondu sans revoir le texte. */
  defiMemoire?: boolean;
  /** Parcours progressif : numéro de l'étape. */
  parcours?: number;
};

/** Points gagnés pour une leçon (bonus de lecture et de défi mémoire). */
export const pointsLecon = (r: Pick<Resultat, "score" | "tempsLecture" | "defiMemoire">) =>
  Math.round(10 + r.score * 2 + (r.tempsLecture ? 5 : 0) + (r.defiMemoire ? 15 : 0));

type Progression = Record<string, Partial<Record<Niveau, number>>>; // « matiere/unite » → niveau → meilleures étoiles

export type Donnees = {
  version: 1;
  profils: Profil[];
  profilActif: string | null;
  progression: Record<string, Progression>; // profilId → …
  xp: Record<string, number>;
  serie: Record<string, { dernierJour: string; jours: number }>;
  resultats: Resultat[];
  parent: CodeProtege | null;
  /** Commentaires publiés par un parent, visibles par l'enfant. */
  retours: Retour[];
  /** Matières de révision créées par les parents (ex. un examen fait à partir du cahier). */
  revisions?: MatiereRevision[];
  /** Jeton secret de la famille : identifie et chiffre les résultats envoyés à l'Espace parents. Transmis par les liens d'installation. */
  famille?: string;
  /** Espace parents : date (ms) du dernier résultat reçu de la boîte en ligne. */
  synchroLe?: number;
  /** Date (ms) de la dernière révision reçue de la boîte en ligne (appareils des enfants et des parents). */
  revisionsLe?: number;
  /** Parcours sans fin : étapes commencées, par enfant puis par matière. */
  parcours?: Record<string, Record<string, EtapeFaite[]>>;
};

/** Examen de révision (créé par un parent ou importé). */
export type ExamenRevision = {
  id: string;
  titre: string;
  /** Fiche de révision : notions à revoir avant l'examen (facultatif). */
  notes?: string;
  questions: Question[];
  creeLe: number;
  /** Questions par séance (pioche dans la banque de l'examen). Absent : tout si ≤ 30 questions, sinon 25. */
  parSeance?: number;
  /** Examen créé par le scanner, pas encore relu par le parent : les enfants ne le voient pas. */
  aVerifier?: boolean;
};

/** Matière de révision créée par un parent ; visible seulement des enfants choisis. */
export type MatiereRevision = {
  id: string;
  nom: string;
  icone: string;
  /** Enfants qui la voient (identifiants de profils). */
  profils: string[];
  /** Prénoms de ces enfants, ajoutés à l'envoi : retrouvent l'enfant sur un appareil où son profil a été créé à part (autre identifiant). */
  prenoms?: string[];
  examens: ExamenRevision[];
  creeLe: number;
  /** Dernière modification (ms) : la version la plus récente gagne quand elle arrive par la boîte en ligne. */
  majLe?: number;
};

const CLE = "kidsschool.v1";
const VIDE: Donnees = { version: 1, profils: [], profilActif: null, progression: {}, xp: {}, serie: {}, resultats: [], parent: null, retours: [] };
const MAX_RESULTATS = 400;

let cache: Donnees | null = null;
const abonnes = new Set<() => void>();

function lire(): Donnees {
  if (cache) return cache;
  try {
    const brut = window.localStorage.getItem(CLE);
    cache = brut ? { ...VIDE, ...(JSON.parse(brut) as Donnees) } : VIDE;
  } catch {
    cache = VIDE;
  }
  return cache;
}

export function modifier(fn: (d: Donnees) => Donnees) {
  cache = fn(lire());
  try {
    window.localStorage.setItem(CLE, JSON.stringify(cache));
  } catch {
    // Stockage plein ou bloqué (navigation privée) : on garde au moins en mémoire.
  }
  abonnes.forEach((f) => f());
}

function abonner(f: () => void) {
  abonnes.add(f);
  const surStockage = (e: StorageEvent) => {
    if (e.key === CLE) {
      cache = null;
      f();
    }
  };
  window.addEventListener("storage", surStockage);
  return () => {
    abonnes.delete(f);
    window.removeEventListener("storage", surStockage);
  };
}

/** Données actuelles (hors React). */
export const lireDonnees = () => lire();

/** Données de l'appareil, ou null pendant le premier rendu (avant lecture du navigateur). */
export function useDonnees(): Donnees | null {
  return useSyncExternalStore(abonner, lire, () => null);
}

export const nouvelId = () =>
  (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random()));

const jourLocal = (t = Date.now()) => new Date(t).toLocaleDateString("fr-CA", { timeZone: "America/Toronto" });

/** Enregistre une leçon terminée : résultat détaillé, étoiles, points et série de jours. */
/** Fiches pas encore envoyées aux parents par cet enfant. */
export const fichesNonEnvoyees = (d: Donnees, profilId: string) =>
  d.resultats.filter((r) => r.profilId === profilId && r.envoi === "attente" && !r.importee);

export function marquerEnvoyees(ids: string[]) {
  modifier((d) => ({ ...d, resultats: d.resultats.map((r) => (ids.includes(r.id) ? { ...r, envoi: "fait" as const } : r)) }));
}

/** Enregistre un résultat. Dans le parcours (« etape »), l'activité est notée dans l'étape (créée au besoin). */
export function enregistrerResultat(r: Resultat, etoilesGagnees: number, etape?: Etape) {
  modifier((d) => {
    const prog = { ...(d.progression[r.profilId] ?? {}) };
    let parcours = d.parcours;
    if (etape) {
      const etapes = [...(d.parcours?.[r.profilId]?.[r.matiere] ?? [])];
      const i = etapes.findIndex((e) => e.numero === etape.numero);
      const e: EtapeFaite = i >= 0 ? etapes[i] : { ...etape, faites: {} };
      const avant = e.faites[r.uniteId];
      const faite = !avant || etoilesGagnees >= avant.etoiles ? { score: r.score, total: r.total, etoiles: etoilesGagnees } : avant;
      const nouvelle = { ...e, faites: { ...e.faites, [r.uniteId]: faite } };
      if (i >= 0) etapes[i] = nouvelle; else etapes.push(nouvelle);
      parcours = { ...d.parcours, [r.profilId]: { ...d.parcours?.[r.profilId], [r.matiere]: etapes } };
    } else {
      const cle = `${r.matiere}/${r.uniteId}`;
      const unite = { ...(prog[cle] ?? {}) };
      unite[r.niveau] = Math.max(unite[r.niveau] ?? 0, etoilesGagnees);
      prog[cle] = unite;
    }

    const aujourdHui = jourLocal(r.fin);
    const hier = jourLocal(r.fin - 86_400_000);
    const s = d.serie[r.profilId];
    const serie =
      s?.dernierJour === aujourdHui ? s : { dernierJour: aujourdHui, jours: s?.dernierJour === hier ? s.jours + 1 : 1 };

    return {
      ...d,
      progression: { ...d.progression, [r.profilId]: prog },
      ...(parcours ? { parcours } : {}),
      xp: { ...d.xp, [r.profilId]: (d.xp[r.profilId] ?? 0) + pointsLecon(r) },
      serie: { ...d.serie, [r.profilId]: serie },
      resultats: [r, ...d.resultats].slice(0, MAX_RESULTATS),
    };
  });
}

/** Série affichée : remise à 0 si le dernier jour joué est avant hier. */
export function serieActuelle(d: Donnees, profilId: string) {
  const s = d.serie[profilId];
  if (!s) return 0;
  return s.dernierJour === jourLocal() || s.dernierJour === jourLocal(Date.now() - 86_400_000) ? s.jours : 0;
}

export const niveauXp = (xp: number) => ({ niveau: Math.floor(xp / 100) + 1, dansNiveau: xp % 100 });

// ── Codes secrets (parent et enfants) ─────────────────────────
async function empreinte(sel: string, code: string) {
  const donnees = new TextEncoder().encode(`${sel}:${code}`);
  const h = await crypto.subtle.digest("SHA-256", donnees);
  return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Transforme un code en empreinte salée (le code n'est jamais enregistré tel quel). */
export async function protegerCode(code: string): Promise<CodeProtege> {
  const sel = nouvelId();
  return { sel, empreinte: await empreinte(sel, code) };
}

export async function codeValide(protege: CodeProtege | null | undefined, code: string) {
  return !!protege && (await empreinte(protege.sel, code)) === protege.empreinte;
}

export const formatCodeValide = (code: string, min = 4) => new RegExp(`^\\d{${min},8}$`).test(code);

/** Jeton de famille aléatoire (256 bits). */
export function nouveauJetonFamille() {
  let s = "";
  crypto.getRandomValues(new Uint8Array(32)).forEach((x) => (s += String.fromCharCode(x)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Appareil d'un parent : crée le jeton de famille s'il n'existe pas encore. */
export function assurerFamille() {
  if (!lire().famille) modifier((d) => (d.famille ? d : { ...d, famille: nouveauJetonFamille() }));
  return lire().famille!;
}

export async function definirCodeParent(code: string) {
  const parent = await protegerCode(code);
  modifier((d) => ({ ...d, parent, famille: d.famille ?? nouveauJetonFamille() }));
}

export async function verifierCodeParent(code: string) {
  return codeValide(lire().parent, code);
}

export async function ajouterJoueur(prenom: string, avatar: string, code: string) {
  const protege = await protegerCode(code);
  modifier((d) => ({ ...d, profils: [...d.profils, { id: nouvelId(), prenom: prenom.slice(0, 20), avatar, code: protege }] }));
}

export async function changerCodeJoueur(profilId: string, code: string) {
  const protege = await protegerCode(code);
  modifier((d) => ({ ...d, profils: d.profils.map((p) => (p.id === profilId ? { ...p, code: protege } : p)) }));
}

// ── Révision par un parent et commentaires pour l'enfant ─────
export const pointsDe = (r: ReponseEleve) => r.points ?? (r.correcte ? 1 : 0);

/** Points d'une réponse après ajustement éventuel du parent. */
export const pointsRevises = (res: Resultat, i: number) => res.revue?.ajustements[i] ?? pointsDe(res.reponses[i]);
export const scoreRevise = (res: Resultat) => res.reponses.reduce((t, _, i) => t + pointsRevises(res, i), 0);

/** Questions dont l'enfant peut voir les commentaires (jamais les choix multiples). */
export const estCommentable = (r: ReponseEleve) => r.question.type === "redaction" || r.question.type === "dictee";

export function enregistrerRevue(resultatId: string, revue: Revue, resultatImporte?: Resultat) {
  modifier((d) => {
    const existe = d.resultats.some((r) => r.id === resultatId);
    const resultats = existe
      ? d.resultats.map((r) => (r.id === resultatId ? { ...r, revue } : r))
      : resultatImporte ? [{ ...resultatImporte, revue }, ...d.resultats] : d.resultats;
    return { ...d, resultats };
  });
}

/** Prépare ce que l'enfant verra (sans les réponses des choix multiples). */
export function creerRetour(res: Resultat): Retour {
  const revue = res.revue ?? { ajustements: {}, motParent: "" };
  return {
    id: res.id,
    profilId: res.profilId,
    prenom: res.prenom,
    titre: `${res.matiereNom} · ${res.uniteTitre} · niveau ${res.niveau}`,
    date: res.fin,
    scoreInitial: res.score,
    scoreRevise: scoreRevise(res),
    total: res.total,
    motParent: revue.motParent,
    items: res.reponses
      .map((r, i) => ({ r, i }))
      .filter(({ r }) => estCommentable(r))
      .map(({ r, i }) => ({
        numero: i + 1,
        consigne: r.question.consigne,
        enonce: r.question.enonce,
        texteId: r.question.texteId,
        donnee: r.donnee,
        points: pointsRevises(res, i),
        commentaires: r.commentaires ?? [],
        modele: r.bonneReponse,
      })),
    vu: false,
  };
}

/** Ajoute (ou remplace) un retour sur cet appareil. */
export function ajouterRetour(retour: Retour) {
  modifier((d) => ({ ...d, retours: [retour, ...(d.retours ?? []).filter((x) => x.id !== retour.id)] }));
}

export function marquerRetourVu(id: string) {
  modifier((d) => ({ ...d, retours: (d.retours ?? []).map((x) => (x.id === id ? { ...x, vu: true } : x)) }));
}

/** Installe sur cet appareil le code parent et les profils reçus par un lien d'installation. */
export function installerProfils(parent: CodeProtege, profils: Profil[], remplacer = false, famille?: string) {
  modifier((x) => {
    // Le jeton de la famille (s'il est dans le lien) remplace celui de l'appareil : tous les appareils partagent le même.
    const d = famille ? { ...x, famille } : x;
    // « remplacer » : on efface les joueurs créés en double sur cet appareil (et leurs résultats).
    if (remplacer) {
      const garder = new Set(profils.map((p) => p.id));
      return {
        ...d,
        parent,
        profils,
        profilActif: null,
        resultats: d.resultats.filter((r) => garder.has(r.profilId) || r.importee),
        retours: (d.retours ?? []).filter((r) => garder.has(r.profilId)),
      };
    }
    const ids = new Set(d.profils.map((p) => p.id));
    const fusion = d.profils.map((p) => profils.find((n) => n.id === p.id) ?? p);
    return { ...d, parent, profils: [...fusion, ...profils.filter((p) => !ids.has(p.id))] };
  });
}

// ── Matières de révision (créées par les parents) ────────────
/** Enregistre (ou remplace) une matière ; renvoie la version enregistrée (avec sa date de modification). */
export function enregistrerRevision(m: MatiereRevision): MatiereRevision {
  const maj = { ...m, majLe: Date.now() };
  modifier((d) => {
    const liste = d.revisions ?? [];
    return { ...d, revisions: liste.some((x) => x.id === maj.id) ? liste.map((x) => (x.id === maj.id ? maj : x)) : [...liste, maj] };
  });
  return maj;
}

export function supprimerRevision(id: string) {
  modifier((d) => ({ ...d, revisions: (d.revisions ?? []).filter((x) => x.id !== id) }));
}

/** Enfants de CET appareil qui doivent voir la matière : même identifiant, ou même prénom
 *  (profil créé séparément sur l'appareil). Ancien envoi sans prénoms et aucun identifiant connu : tous les enfants de l'appareil. */
function profilsIci(d: Donnees, m: MatiereRevision, existants?: string[]) {
  if (!m.profils.length) return existants?.length ? existants : d.profils.map((p) => p.id);
  const nom = (t: string) => t.trim().toLocaleLowerCase("fr");
  const prenoms = new Set((m.prenoms ?? []).map(nom));
  const trouves = d.profils.filter((p) => m.profils.includes(p.id) || prenoms.has(nom(p.prenom))).map((p) => p.id);
  if (trouves.length || m.prenoms) return [...new Set([...m.profils, ...trouves])];
  return d.profils.map((p) => p.id);
}

/** Ajoute les prénoms des enfants choisis (pour l'envoi vers un autre appareil). */
export const avecPrenoms = (d: Donnees, m: MatiereRevision): MatiereRevision =>
  ({ ...m, prenoms: d.profils.filter((p) => m.profils.includes(p.id)).map((p) => p.prenom) });

/** Installe des révisions reçues par lien (fusion par identifiant ; les examens s'ajoutent). */
export function installerRevisions(recues: MatiereRevision[]) {
  modifier((d) => {
    const liste = [...(d.revisions ?? [])];
    for (const recue of recues) {
      const i = liste.findIndex((x) => x.id === recue.id);
      const m = { ...recue, profils: profilsIci(d, recue, i >= 0 ? liste[i].profils : undefined) };
      if (i < 0) liste.push(m);
      else {
        const ids = new Set(m.examens.map((e) => e.id));
        liste[i] = { ...m, examens: [...liste[i].examens.filter((e) => !ids.has(e.id)), ...m.examens] };
      }
    }
    return { ...d, revisions: liste };
  });
}

/** Révisions reçues de la boîte en ligne : la version la plus récente de chaque matière remplace l'ancienne. */
export type RevisionRecue = { matiere?: MatiereRevision; supprimee?: string; majLe: number };
export function appliquerRevisionsRecues(recues: RevisionRecue[], jusquA: number) {
  let changees = 0;
  modifier((d) => {
    let liste = [...(d.revisions ?? [])];
    for (const r of [...recues].sort((a, b) => a.majLe - b.majLe)) {
      const id = r.matiere?.id ?? r.supprimee;
      const ici = liste.find((x) => x.id === id);
      if (ici && (ici.majLe ?? 0) >= r.majLe) continue; // déjà la même version (ou plus récente) sur cet appareil
      if (r.supprimee) { if (ici) { liste = liste.filter((x) => x.id !== id); changees++; } continue; }
      const m = { ...r.matiere!, majLe: r.majLe };
      // Les examens encore « à vérifier » restent seulement sur l'appareil du parent qui les a créés.
      const brouillons = ici?.examens.filter((e) => e.aVerifier && !m.examens.some((x) => x.id === e.id)) ?? [];
      const nouvelle = { ...m, profils: profilsIci(d, m, ici?.profils), examens: [...m.examens, ...brouillons] };
      liste = ici ? liste.map((x) => (x.id === id ? nouvelle : x)) : [...liste, nouvelle];
      changees++;
    }
    return { ...d, revisions: liste, revisionsLe: Math.max(d.revisionsLe ?? 0, jusquA) };
  });
  return changees;
}

/** Examens que les enfants peuvent faire (ceux relus par le parent). */
export const examensPrets = (m: MatiereRevision) => m.examens.filter((e) => !e.aVerifier);

/** Révisions visibles par un enfant (seulement celles que les parents lui ont assignées, avec au moins un examen relu). */
export const revisionsDe = (d: Donnees, profilId: string) =>
  (d.revisions ?? []).filter((m) => m.profils.includes(profilId) && examensPrets(m).length > 0);
