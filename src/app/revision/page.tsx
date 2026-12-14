"use client";
// Révision créée par un parent : fiche de révision et examens à faire.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { Chargement, LienRetour, Page, boutonPrincipal } from "@/components/ui";
import { questionsParSeance } from "@/lib/revision";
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
              {e.notes?.trim() && (
                <details className="rounded-2xl bg-amber-50 p-4 text-amber-950 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-50 dark:ring-amber-800">
                  <summary className="cursor-pointer font-titre text-lg font-semibold">📝 Fiche de révision (à lire avant)</summary>
                  <p className="mt-2 whitespace-pre-wrap text-lg leading-relaxed">{e.notes}</p>
                </details>
              )}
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
