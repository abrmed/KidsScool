"use client";
// Accueil de l'élève : niveau, série, et les 3 matières.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Chargement, LienRetour, Page } from "@/components/ui";
import { MATIERES, NIVEAUX } from "@/contenu";
import { parcoursDe } from "@/lib/parcours";
import { encoderFiche, lienFiche } from "@/lib/fiche";
import { deposerEnAttente, recupererRevisions, synchroActive } from "@/lib/synchro";
import { changerCodeJoueur, codeValide, fichesNonEnvoyees, formatCodeValide, lireDonnees, marquerEnvoyees, niveauXp, revisionsDe, serieActuelle, useDonnees, type Profil, type Resultat } from "@/lib/stockage";
import { champ } from "@/components/ui";

const DEGRADES = {
  bleu: "from-sky-500 to-blue-700",
  corail: "from-rose-500 to-orange-500",
  vert: "from-emerald-500 to-teal-700",
} as const;

export default function AccueilEleve() {
  const d = useDonnees();
  const router = useRouter();
  const profil = d?.profils.find((p) => p.id === d.profilActif);
  useEffect(() => {
    if (d && !profil) router.replace("/");
  }, [d, profil, router]);
  // Résultats pas encore partis (pas d'Internet à la fin du module) : on les envoie tout seuls, maintenant et au retour d'Internet.
  const actif = synchroActive(d);
  useEffect(() => {
    if (!actif) return;
    // … et on reçoit les révisions préparées par les parents (à l'ouverture, au retour d'Internet et sur la page).
    const envoyer = () => {
      const x = lireDonnees();
      if (x) deposerEnAttente(x).catch(() => {});
      recupererRevisions(lireDonnees()).catch(() => {});
    };
    envoyer();
    const surFocus = () => document.visibilityState === "visible" && envoyer();
    window.addEventListener("online", envoyer);
    document.addEventListener("visibilitychange", surFocus);
    return () => { window.removeEventListener("online", envoyer); document.removeEventListener("visibilitychange", surFocus); };
  }, [actif]);
  if (!d || !profil) return <Chargement />;

  const index = d.profils.indexOf(profil);
  const xp = d.xp[profil.id] ?? 0;
  const { niveau, dansNiveau } = niveauXp(xp);
  const serie = serieActuelle(d, profil.id);
  const progression = d.progression[profil.id] ?? {};
  const nonLus = (d.retours ?? []).filter((r) => r.profilId === profil.id && !r.vu).length;

  return (
    <Page>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar emoji={profil.avatar} index={index} />
          <div>
            <p className="font-titre text-xl font-bold leading-tight">{profil.prenom}</p>
            <p className="text-sm font-semibold text-texte-doux">⭐ {xp} points</p>
          </div>
        </div>
        <LienRetour href="/">🔄 Changer</LienRetour>
      </header>

      <section className="relative animate-apparaitre overflow-hidden rounded-[2rem] bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-6 text-white shadow-xl shadow-violet-500/25 sm:p-8">
        <span aria-hidden className="absolute -right-4 -top-6 animate-flotter text-8xl sm:text-9xl">🚀</span>
        <h1 className="relative max-w-[75%] text-4xl font-bold sm:text-5xl">Salut {profil.prenom} !</h1>
        <p className="relative mt-2 font-semibold text-white/90">Choisis ta matière et lance une mission.</p>
        <div className="relative mt-6 rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-sm font-bold">
            <span>⚡ Niveau {niveau}</span>
            <span>🔥 Série : {serie} jour{serie > 1 ? "s" : ""}</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuenow={dansNiveau} aria-valuemin={0} aria-valuemax={100} aria-label="Points vers le prochain niveau">
            <div className="h-full rounded-full bg-linear-to-r from-amber-300 to-yellow-200 transition-all" style={{ width: `${Math.max(3, dansNiveau)}%` }} />
          </div>
          <p className="mt-2 text-xs font-semibold text-white/80">{100 - dansNiveau} points avant le niveau {niveau + 1}</p>
        </div>
      </section>

      {!actif && <RappelEnvoi fiches={fichesNonEnvoyees(d, profil.id)} />}

      <Link
        href="/messages/"
        className={`flex items-center gap-3 rounded-3xl p-4 font-titre text-lg font-semibold shadow-sm ring-1 transition hover:-translate-y-0.5 ${nonLus ? "bg-linear-to-r from-amber-300 to-orange-400 text-amber-950 ring-amber-400" : "bg-surface ring-bordure"}`}
      >
        <span aria-hidden className="text-3xl">{nonLus ? "📬" : "📭"}</span>
        <span className="flex-1">
          {nonLus ? `Tu as ${nonLus} nouveau${nonLus > 1 ? "x" : ""} message${nonLus > 1 ? "s" : ""} de tes parents !` : "Messages de mes parents"}
        </span>
        <span aria-hidden>→</span>
      </Link>

      <section aria-labelledby="titre-matieres">
        <h2 id="titre-matieres" className="mb-3 text-2xl font-semibold">🎮 Mes matières</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {MATIERES.map((m, i) => {
            const parcours = parcoursDe(d, profil.id, m);
            const max = m.unites.length * NIVEAUX.length * 3 + parcours.reduce((t, e) => t + e.activites.length * 3, 0);
            const gagnees = m.unites.reduce(
              (t, u) => t + NIVEAUX.reduce((a, n) => a + (progression[`${m.id}/${u.id}`]?.[n] ?? 0), 0),
              0,
            ) + parcours.reduce((t, e) => t + Object.values(e.faites).reduce((a, x) => a + x.etoiles, 0), 0);
            return (
              <li key={m.id} className="animate-apparaitre" style={{ animationDelay: `${i * 90}ms` }}>
                <Link
                  href={`/matiere/?m=${m.id}`}
                  className={`group relative flex min-h-44 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-1 hover:shadow-xl ${DEGRADES[m.couleur]}`}
                >
                  <span aria-hidden className="absolute -right-2 -top-2 text-7xl transition duration-300 group-hover:rotate-6 group-hover:scale-110">{m.icone}</span>
                  <span aria-hidden className="absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-white/15" />
                  <h3 className="relative text-3xl font-semibold">{m.nom}</h3>
                  <p className="relative text-sm font-semibold opacity-90">{m.slogan}</p>
                  <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-white/25" aria-hidden>
                    <div className="h-full rounded-full bg-white" style={{ width: `${(gagnees / max) * 100}%` }} />
                  </div>
                  <p className="relative mt-1 text-xs font-bold">⭐ {gagnees} / {max} étoiles</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {revisionsDe(d, profil.id).length > 0 && (
        <section aria-labelledby="titre-revisions">
          <h2 id="titre-revisions" className="mb-3 text-2xl font-semibold">📚 Mes révisions</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {revisionsDe(d, profil.id).map((m) => (
              <li key={m.id}>
                <Link href={`/revision/?m=${m.id}`} className="group relative flex min-h-32 flex-col justify-end overflow-hidden rounded-3xl bg-linear-to-br from-fuchsia-500 to-violet-700 p-5 text-white shadow-lg transition hover:-translate-y-1">
                  <span aria-hidden className="absolute -right-2 -top-2 text-6xl transition group-hover:scale-110">{m.icone}</span>
                  <h3 className="relative text-2xl font-semibold">{m.nom}</h3>
                  <p className="relative text-sm font-semibold opacity-90">{m.examens.length} examen{m.examens.length > 1 ? "s" : ""} de révision</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ChangerMonCode profil={profil} />
    </Page>
  );
}

/** Rappel : fiches de résultats pas encore envoyées aux parents ; un seul message les envoie toutes. */
function RappelEnvoi({ fiches }: { fiches: Resultat[] }) {
  const [etat, setEtat] = useState<string | null>(null);
  if (!fiches.length) return etat ? <p role="status" className="rounded-2xl bg-emerald-100 px-4 py-3 font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">{etat}</p> : null;
  async function toutEnvoyer() {
    const lignes = await Promise.all(fiches.map(async (r) => `• ${r.uniteTitre} (${r.matiereNom}) : ${lienFiche(await encoderFiche(r))}`));
    const texte = `${fiches[0].prenom} t'envoie ${fiches.length} fiche${fiches.length > 1 ? "s" : ""} de résultats KidsSchool :\n${lignes.join("\n")}`;
    const partage = "share" in navigator;
    try {
      if (partage) await navigator.share({ title: "KidsSchool : fiches de résultats", text: texte });
      else await navigator.clipboard.writeText(texte);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      return setEtat("Impossible d'envoyer sur cet appareil.");
    }
    marquerEnvoyees(fiches.map((r) => r.id));
    setEtat(partage ? "✅ Tes fiches sont parties chez tes parents !" : "✅ Lien copié : colle-le dans un message à un parent.");
  }
  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-linear-to-r from-amber-300 to-orange-400 p-4 text-amber-950 shadow-sm ring-1 ring-amber-400" aria-labelledby="titre-rappel">
      <p id="titre-rappel" className="font-titre text-lg font-semibold">
        📨 Tu as {fiches.length} résultat{fiches.length > 1 ? "s" : ""} pas encore envoyé{fiches.length > 1 ? "s" : ""} à tes parents
      </p>
      <button type="button" onClick={toutEnvoyer} className="h-12 rounded-2xl bg-white/90 font-bold text-amber-950 shadow hover:bg-white">Envoyer maintenant</button>
    </section>
  );
}

/** L'enfant change lui-même son code secret (il doit connaître l'ancien). */
function ChangerMonCode({ profil }: { profil: Profil }) {
  const [ancien, setAncien] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  return (
    <details className="rounded-3xl bg-surface p-4 ring-1 ring-bordure">
      <summary className="cursor-pointer font-titre text-lg font-semibold">🔑 Changer mon code secret</summary>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (profil.code && !(await codeValide(profil.code, ancien))) return setMessage({ ok: false, texte: "Ton code actuel n'est pas le bon." });
          if (!formatCodeValide(nouveau)) return setMessage({ ok: false, texte: "Ton nouveau code doit avoir de 4 à 8 chiffres." });
          await changerCodeJoueur(profil.id, nouveau);
          setAncien(""); setNouveau("");
          setMessage({ ok: true, texte: "C'est fait ! Retiens bien ton nouveau code. 🔐" });
        }}
      >
        <input aria-label="Mon code actuel" placeholder="Mon code actuel" type="password" inputMode="numeric" autoComplete="off" className={champ} value={ancien} onChange={(e) => setAncien(e.target.value.trim())} />
        <input aria-label="Mon nouveau code" placeholder="Mon nouveau code (4 à 8 chiffres)" type="password" inputMode="numeric" autoComplete="off" className={champ} value={nouveau} onChange={(e) => setNouveau(e.target.value.trim())} />
        {message && <p role="status" className={`font-semibold ${message.ok ? "text-succes" : "text-accent"}`}>{message.texte}</p>}
        <button type="submit" className="h-12 rounded-2xl bg-primaire font-bold text-white dark:text-fond">Changer mon code</button>
      </form>
    </details>
  );
}
