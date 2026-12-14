"use client";
// Révision créée par un parent : fiche de révision et examens à faire.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Chargement, LienRetour, Page, boutonPrincipal } from "@/components/ui";
import { ETAPES_PROGRAMME, estProgramme, etatProgramme, questionsParSeance } from "@/lib/revision";
import { examensPrets, useDonnees } from "@/lib/stockage";

export default function PageRevision() {
  return (
    <Suspense fallback={<Chargement />}>
      <Revision />
    </Suspense>
  );
}

function Revision() {
  const params = useSearchParams();
  const d = useDonnees();
  const router = useRouter();
  const profil = d?.profils.find((p) => p.id === d.profilActif);
  const m = d?.revisions?.find((x) => x.id === params.get("m"));
  const visible = !!(m && profil && m.profils.includes(profil.id));
  useEffect(() => {
    if (d && (!profil || !visible)) router.replace(profil ? "/accueil/" : "/");
  }, [d, profil, visible, router]);
  if (!d || !profil || !m || !visible) return <Chargement />;

  const faits = (examenId: string) => d.resultats.filter((r) => r.profilId === profil.id && r.uniteId === examenId);

  return (
    <Page>
      <LienRetour href="/accueil/">← Mes matières</LienRetour>
      <header className="flex items-center gap-3">
        <span aria-hidden className="text-5xl">{m.icone}</span>
        <div>
          <h1 className="text-4xl font-bold">{m.nom}</h1>
          <p className="font-semibold text-texte-doux">Révision préparée par tes parents 📚</p>
        </div>
      </header>
      <ul className="flex flex-col gap-4">
        {examensPrets(m).map((e) => {
          const fiche = e.notes?.trim() && (
            <details className="rounded-2xl bg-amber-50 p-4 text-amber-950 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-50 dark:ring-amber-800">
              <summary className="cursor-pointer font-titre text-lg font-semibold">📝 Fiche de révision (à lire avant)</summary>
              <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed">{e.notes}</p>
            </details>
          );
          if (estProgramme(e)) {
            const etat = etatProgramme(d, profil.id, e);
            const faites = etat.filter((x) => x.reussie).length;
            const courante = etat.find((x) => x.ouverte && !x.reussie)?.etape.n;
            return (
              <li key={e.id} className="flex flex-col gap-3 rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-bordure">
                <div>
                  <h2 className="text-2xl font-semibold">{e.titre}</h2>
                  <p className="text-sm font-bold text-texte-doux">Programme de révision · {faites}/{ETAPES_PROGRAMME.length} étapes réussies · banque de {e.questions.length} questions</p>
                  <div className="mt-2 h-3 overflow-hidden rounded-full bg-fond" aria-hidden><div className="h-full rounded-full bg-linear-to-r from-emerald-400 to-emerald-600" style={{ width: `${(faites / ETAPES_PROGRAMME.length) * 100}%` }} /></div>
                </div>
                {fiche}
                <ol className="flex flex-col gap-2">
                  {etat.map(({ etape, meilleur, ouverte, reussie, essais }) => {
                    const contenu = (
                      <>
                        <span aria-hidden className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl shadow ${reussie ? "bg-emerald-500" : ouverte ? "bg-linear-to-br from-fuchsia-500 to-violet-700" : "bg-fond grayscale"}`}>
                          {ouverte ? etape.icone : "🔒"}
                        </span>
                        <span className="flex-1">
                          <span className="block font-titre text-lg font-semibold">Étape {etape.n} : {etape.nom}{etape.n === courante && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 font-sans text-xs font-bold text-white">À toi !</span>}</span>
                          <span className="block text-sm text-texte-doux">{ouverte ? etape.but : `Réussis l'étape ${etape.n - 1} à 80 % pour l'ouvrir.`}</span>
                          {meilleur !== null && <span className="block text-sm font-bold">{reussie ? "✓" : "↻"} Meilleur score : {Math.round(meilleur * 100)} %{essais > 1 ? ` · ${essais} essais` : ""}</span>}
                        </span>
                      </>
                    );
                    return (
                      <li key={etape.n}>
                        {ouverte ? (
                          <Link href={`/lecon/?perso=${m.id}&e=${e.id}&etape=${etape.n}`} className={`flex items-center gap-3 rounded-2xl p-3 ring-2 transition hover:bg-primaire-doux ${etape.n === courante ? "ring-primaire" : "ring-bordure"}`}>{contenu}</Link>
                        ) : (
                          <div className="flex items-center gap-3 rounded-2xl p-3 opacity-60 ring-1 ring-bordure">{contenu}</div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </li>
            );
          }
          const essais = faits(e.id);
          const meilleur = essais.length ? Math.max(...essais.map((r) => r.score / r.total)) : null;
          return (
            <li key={e.id} className="flex flex-col gap-3 rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-bordure">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl font-semibold">{e.titre}</h2>
                <span className="text-sm font-bold text-texte-doux">
                  {questionsParSeance(e) < e.questions.length ? `${questionsParSeance(e)} questions par séance · banque de ${e.questions.length}` : `${e.questions.length} questions`}{meilleur !== null ? ` · meilleur score : ${Math.round(meilleur * 100)} %` : ""}
                </span>
              </div>
              {fiche}
              <Link href={`/lecon/?perso=${m.id}&e=${e.id}`} className={`${boutonPrincipal} w-full`}>
                {essais.length ? "🔁 Refaire l'examen" : "🚀 Commencer l'examen"}
              </Link>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
