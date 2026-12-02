"use client";
// Chemin d'apprentissage d'une matière (style Duolingo) : parcours sans fin et adaptatif (étapes qui mélangent tout),
// puis entraînement libre par unité (3 niveaux à débloquer).
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Chargement, LienRetour, Page } from "@/components/ui";
import { NIVEAUX, trouverMatiere, trouverTexte, trouverUnite } from "@/contenu";
import { reussite } from "@/contenu/parcours";
import { parcoursDe } from "@/lib/parcours";
import { NOMS_NIVEAUX, type EtapeFaite, type Matiere, type Niveau } from "@/contenu/types";
import { useDonnees, type Donnees } from "@/lib/stockage";

const BANNIERES = {
  bleu: "from-sky-500 to-blue-700",
  corail: "from-rose-500 to-orange-500",
  vert: "from-emerald-500 to-teal-700",
} as const;
const BULLES = {
  bleu: "from-sky-400 to-blue-600 shadow-blue-700/40",
  corail: "from-rose-400 to-orange-500 shadow-orange-700/40",
  vert: "from-emerald-400 to-teal-600 shadow-teal-700/40",
} as const;
// Décalage en zigzag des bulles, comme un chemin.
const DECALAGES = ["translate-x-0", "translate-x-14", "translate-x-20", "translate-x-8", "-translate-x-10"];

export default function PageMatiere() {
  return (
    <Suspense fallback={<Chargement />}>
      <Chemin />
    </Suspense>
  );
}

function Chemin() {
  const params = useSearchParams();
  const matiere = trouverMatiere(params.get("m"));
  const d = useDonnees();
  const router = useRouter();
  const profil = d?.profils.find((p) => p.id === d.profilActif);
  useEffect(() => {
    if (d && (!profil || !matiere)) router.replace(profil ? "/accueil/" : "/");
  }, [d, profil, matiere, router]);
  if (!d || !profil || !matiere) return <Chargement />;

  const progression = d.progression[profil.id] ?? {};
  const unites = unitesListe();

  return (
    <Page>
      <LienRetour href="/accueil/">← Mes matières</LienRetour>
      <header className="flex items-center gap-3">
        <span aria-hidden className="text-5xl">{matiere.icone}</span>
        <div>
          <h1 className="text-4xl font-bold">{matiere.nom}</h1>
          <p className="font-semibold text-texte-doux">{matiere.parcours ? "Fais ton parcours, une activité à la fois." : "Termine un niveau pour débloquer le suivant."}</p>
        </div>
      </header>

      {matiere.parcours && <Parcours matiere={matiere} d={d} profilId={profil.id} />}

      {matiere.parcours ? (
        <details className="rounded-3xl bg-surface p-4 ring-1 ring-bordure">
          <summary className="cursor-pointer text-lg font-bold">🎯 Entraînement libre (par thème)</summary>
          <p className="mt-1 text-sm font-semibold text-texte-doux">Pour refaire un thème en particulier. Le parcours, lui, contient déjà tout.</p>
          <div className="mt-4 flex flex-col gap-6">{unites}</div>
        </details>
      ) : unites}
    </Page>
  );

  function unitesListe() {
    const m = matiere!;
    return m.unites.map((u, iu) => {
        const etoiles = progression[`${m.id}/${u.id}`] ?? {};
        return (
          <section key={u.id} aria-labelledby={`unite-${u.id}`} className="animate-apparaitre" style={{ animationDelay: `${iu * 70}ms` }}>
            <div className={`relative overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white shadow-lg ${BANNIERES[m.couleur]}`}>
              <span aria-hidden className="absolute -right-1 -top-2 text-6xl opacity-90">{u.icone}</span>
              <p className="text-sm font-bold uppercase tracking-wide opacity-85">Unité {iu + 1}</p>
              <h2 id={`unite-${u.id}`} className="text-2xl font-semibold">{u.titre}</h2>
              <p className="text-sm font-semibold opacity-90">{u.description}</p>
            </div>

            <ol className="flex flex-col items-center gap-5 py-6">
              {NIVEAUX.map((n, i) => {
                const fait = etoiles[n] !== undefined;
                const ouvert = i === 0 || etoiles[NIVEAUX[i - 1]] !== undefined;
                const nbEtoiles = etoiles[n] ?? 0;
                const contenu = (
                  <>
                    <span className={`flex h-20 w-20 items-center justify-center rounded-full text-3xl shadow-[0_6px_0] transition ${ouvert ? `bg-linear-to-br text-white ${BULLES[m.couleur]} group-hover:scale-105 group-active:translate-y-1 group-active:shadow-[0_2px_0]` : "bg-bordure text-texte-doux shadow-black/10"}`}>
                      {!ouvert ? "🔒" : nbEtoiles === 3 ? "👑" : fait ? "✓" : "★"}
                    </span>
                    <span className="mt-1 text-center text-sm font-bold">
                      {NOMS_NIVEAUX[n]}
                    </span>
                    <span aria-label={`${nbEtoiles} étoile(s) sur 3`} className="text-lg leading-none">
                      {[1, 2, 3].map((k) => (k <= nbEtoiles ? "⭐" : "☆")).join("")}
                    </span>
                  </>
                );
                return (
                  <li key={n} className={DECALAGES[i]}>
                    {ouvert ? (
                      <Link href={`/lecon/?m=${m.id}&u=${u.id}&n=${n}`} className="group flex flex-col items-center">
                        {contenu}
                      </Link>
                    ) : (
                      <span className="flex flex-col items-center opacity-70" aria-disabled>
                        {contenu}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      });
  }
}

const ICONES_ACTIVITE: Record<string, string> = { comprehension: "📖", roman: "🏝️", classiques: "📜" };

const NOMS_DIFFICULTE: Record<Niveau, string> = { 1: "Très facile", 2: "Facile", 3: "Intermédiaire", 4: "Difficile", 5: "Très difficile" };
const jauge = (n: Niveau) => "●".repeat(n) + "○".repeat(5 - n);

/** Parcours sans fin : chaque étape contient toutes les activités, dans l'ordre ; la difficulté s'adapte aux points. */
function Parcours({ matiere, d, profilId }: { matiere: Matiere; d: Donnees; profilId: string }) {
  const etapes = parcoursDe(d, profilId, matiere);
  const courante = etapes[etapes.length - 1];
  const terminees = etapes.slice(0, -1).reverse();
  const precedente = terminees[0];
  const activites = (e: EtapeFaite, toutOuvert: boolean) => (
    <ul className="mt-3 flex flex-col gap-2">
      {e.activites.map((uid, k) => {
        const u = trouverUnite(matiere.id, uid)?.unite;
        if (!u) return null;
        const faite = e.faites[uid];
        const dispo = toutOuvert || k === 0 || !!e.faites[e.activites[k - 1]];
        const texte = u.produireTexte && e.lecture ? trouverTexte(e.lecture.texteId) : null;
        const titre = texte ? `${u.titre} : ${texte.titre}` : u.titre;
        const contenu = (
          <>
            <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl ${faite ? "bg-emerald-100 dark:bg-emerald-950" : dispo ? `bg-linear-to-br text-white ${BULLES[matiere.couleur]}` : "bg-bordure"}`}>
              {!dispo ? "🔒" : faite ? "✓" : ICONES_ACTIVITE[uid] ?? u.icone}
            </span>
            <span className="flex-1 font-bold leading-tight">{titre}</span>
            {faite && <span aria-label={`${faite.etoiles} étoile(s) sur 3`} className="shrink-0 text-sm">{[1, 2, 3].map((x) => (x <= faite.etoiles ? "⭐" : "☆")).join("")}</span>}
          </>
        );
        return (
          <li key={uid}>
            {dispo ? (
              <Link href={`/lecon/?m=${matiere.id}&u=${uid}&p=${e.numero}`} className={`flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 ring-1 ring-bordure hover:bg-primaire-doux ${!faite ? "bg-primaire-doux/60" : ""}`}>
                {contenu}
              </Link>
            ) : (
              <span aria-disabled className="flex min-h-14 items-center gap-3 rounded-2xl px-3 py-2 opacity-60 ring-1 ring-bordure">{contenu}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
  const message = !precedente
    ? "Bienvenue ! On commence au niveau Facile. Ensuite, la difficulté s'adapte à tes points."
    : courante.contenu > precedente.contenu
      ? `🚀 Bravo ! ${Math.round(reussite(precedente) * 100)} % à l'étape ${precedente.numero} : la difficulté monte.`
      : courante.contenu < precedente.contenu
        ? `💪 ${Math.round(reussite(precedente) * 100)} % à l'étape ${precedente.numero} : on pratique un peu plus facile, puis ça remontera.`
        : `👍 ${Math.round(reussite(precedente) * 100)} % à l'étape ${precedente.numero} : on reste au même niveau. Vise 80 % pour monter !`;
  return (
    <section aria-labelledby="titre-parcours" className="flex flex-col gap-3">
      <div className={`relative overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white shadow-lg ${BANNIERES[matiere.couleur]}`}>
        <span aria-hidden className="absolute -right-1 -top-2 text-6xl opacity-90">🧭</span>
        <h2 id="titre-parcours" className="text-2xl font-semibold">Mon parcours</h2>
        <p className="text-sm font-semibold opacity-90">
          Un parcours sans fin. Chaque étape contient une lecture, une dictée, des homophones, de la conjugaison, des accords et du vocabulaire. Plus tu as de points, plus ça devient difficile !
        </p>
      </div>
      <div className="rounded-3xl bg-surface p-4 shadow-md ring-2 ring-primaire">
        <p className="text-xl font-bold">👉 Étape {courante.numero}</p>
        <p className="font-bold">
          Difficulté <span aria-hidden className="tracking-widest">{jauge(courante.contenu)}</span> {courante.contenu}/5 · {NOMS_DIFFICULTE[courante.contenu]}
        </p>
        <p className="mt-1 text-sm font-semibold text-texte-doux">{message}</p>
        <p className="mt-1 text-sm font-semibold text-texte-doux">{Object.keys(courante.faites).length} activité(s) sur {courante.activites.length} faite(s)</p>
        <div id={`etape-${courante.numero}`}>{activites(courante, false)}</div>
      </div>
      {terminees.length > 0 && (
        <details className="rounded-3xl bg-surface p-4 ring-1 ring-bordure">
          <summary className="cursor-pointer font-bold">✅ Étapes terminées ({terminees.length})</summary>
          <ul className="mt-3 flex flex-col gap-3">
            {terminees.map((e) => (
              <li key={e.numero}>
                <details>
                  <summary className="cursor-pointer font-semibold">
                    Étape {e.numero} · {NOMS_DIFFICULTE[e.contenu]} · {Math.round(reussite(e) * 100)} % · {Object.values(e.faites).reduce((t, x) => t + x.etoiles, 0)} ⭐
                  </summary>
                  {activites(e, true)}
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
