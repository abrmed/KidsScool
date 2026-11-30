// Mathématiques — situations-problèmes complexes, 2e secondaire (PFEQ, compétence « Résoudre une situation-problème »).
// Plusieurs étapes, informations à organiser, arrondis à interpréter. L'élève écrit sa DÉMARCHE puis sa réponse.
// Les données changent à chaque leçon ; la solution complète est calculée.
import { choisir, entier, nb, uniteGeneree } from "./outils";
import type { Niveau, Question } from "./types";

const arr = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const $ = (x: number) => `${nb(arr(x))} $`;
const PRENOMS = ["Alex", "Mia", "Léo", "Zoé", "Sami", "Inès", "Jules", "Rosalie", "Malik", "Chloé"];

const situation = (enonce: string, reponse: number, etapes: string[], unite = ""): Question => ({
  type: "saisie",
  format: "nombre",
  demarche: true,
  consigne: "Situation-problème : écris ta démarche",
  enonce,
  acceptees: [nb(arr(reponse))],
  explication: `${etapes.map((e, i) => `${i + 1}) ${e}`).join(" ")} Réponse : ${nb(arr(reponse))}${unite ? ` ${unite}` : ""}.`,
});

const choixSituation = (enonce: string, bonne: string, autres: string[], etapes: string[]): Question => ({
  type: "choix",
  consigne: "Situation-problème : compare et décide",
  enonce,
  bonne,
  autres,
  explication: etapes.map((e, i) => `${i + 1}) ${e}`).join(" "),
});

type Gabarit = (h: () => number) => Question;

// ── Niveau 1 : 3 étapes, arrondir au bon sens ────────────────
const N1: Gabarit[] = [
  (h) => {
    const objectif = entier(h, 12, 25) * 100, deja = entier(h, 150, 600), profit = choisir(h, [1.25, 1.5, 2]);
    const manque = objectif - deja, barres = Math.ceil(manque / profit);
    return situation(
      `La classe veut amasser ${objectif} $ pour une sortie de fin d'année. Elle a déjà ${deja} $. Elle vend des barres de chocolat à 3 $ chacune et fait un profit de ${$(profit)} par barre. Combien de barres doit-elle vendre, au minimum, pour atteindre son objectif ?`,
      barres,
      [`Il manque ${objectif} − ${deja} = ${manque} $.`, `Chaque barre rapporte ${nb(profit)} $ de profit (pas 3 $ !) : ${manque} ÷ ${nb(profit)} = ${nb(arr(manque / profit))}.`, `On ne vend pas une partie de barre : on arrondit vers le haut, ${barres} barres.`],
      "barres",
    );
  },
  (h) => {
    const L = choisir(h, [4, 4.5, 5, 5.5]), H = choisir(h, [2.4, 2.5, 2.6]), fl = choisir(h, [1, 1.2]), fh = choisir(h, [1, 1.2, 1.5]), couverture = choisir(h, [8, 10, 12]);
    const surface = L * H - fl * fh, litres = (surface * 2) / couverture, pots = Math.ceil(litres);
    return situation(
      `${choisir(h, PRENOMS)} repeint un mur de ${nb(L)} m de large sur ${nb(H)} m de haut. Le mur a une fenêtre de ${nb(fl)} m sur ${nb(fh)} m qu'on ne peint pas. Il faut 2 couches. Un litre de peinture couvre ${couverture} m². La peinture se vend en contenants de 1 L. Combien de contenants faut-il acheter ?`,
      pots,
      [`Aire du mur : ${nb(L)} × ${nb(H)} = ${nb(arr(L * H))} m² ; fenêtre : ${nb(fl)} × ${nb(fh)} = ${nb(arr(fl * fh))} m².`, `Surface à peindre : ${nb(arr(surface))} m², × 2 couches = ${nb(arr(surface * 2))} m².`, `Litres : ${nb(arr(surface * 2))} ÷ ${couverture} = ${nb(arr(litres))} L → on arrondit vers le haut : ${pots} contenants.`],
      "contenants",
    );
  },
  (h) => {
    const p = choisir(h, PRENOMS), taux = choisir(h, [12, 13, 14, 15]), sam = choisir(h, [2.5, 3, 3.25, 3.75]), dim = choisir(h, [1.5, 2, 2.25, 2.75]), pct = choisir(h, [25, 40, 50, 60]);
    const gain = taux * (sam + dim), epargne = (gain * pct) / 100;
    return situation(
      `${p} fait du gardiennage à ${taux} $ de l'heure. Samedi, ${p} garde ${nb(sam)} h et dimanche ${nb(dim)} h. ${p} met ${pct} % de ses gains de côté pour s'acheter un vélo. Quel montant est mis de côté cette fin de semaine (en $) ?`,
      epargne,
      [`Heures travaillées : ${nb(sam)} + ${nb(dim)} = ${nb(sam + dim)} h.`, `Gains : ${nb(sam + dim)} × ${taux} = ${nb(arr(gain))} $.`, `Épargne : ${pct} % de ${nb(arr(gain))} = ${nb(arr(epargne))} $.`],
      "$",
    );
  },
];

// ── Niveau 2 : comparer, taxes du Québec, plusieurs achats ───
const N2: Gabarit[] = [
  (h) => {
    const formats = [
      { nom: "Format A", l: 1.5, p: arr(choisir(h, [2.99, 3.29, 3.49])) },
      { nom: "Format B", l: 2, p: arr(choisir(h, [3.99, 4.29, 4.49])) },
      { nom: "Format C", l: 2.5, p: arr(choisir(h, [4.99, 5.49, 5.79])) },
    ].map((f) => ({ ...f, parL: f.p / f.l }));
    const meilleur = [...formats].sort((a, b) => a.parL - b.parL)[0];
    if (formats.filter((f) => Math.abs(f.parL - meilleur.parL) < 0.005).length > 1) return N2[1](h);
    return choixSituation(
      `Au dépanneur, le jus d'orange se vend en trois formats : A) 1,5 L à ${$(formats[0].p)}, B) 2 L à ${$(formats[1].p)}, C) 2,5 L à ${$(formats[2].p)}. Quel format est le plus avantageux ?`,
      meilleur.nom,
      formats.filter((f) => f !== meilleur).map((f) => f.nom).concat("Ils coûtent tous le même prix au litre"),
      [...formats.map((f) => `${f.nom} : ${nb(f.p)} ÷ ${nb(f.l)} ≈ ${nb(arr(f.parL, 3))} $/L.`), `Le prix au litre le plus bas est celui du ${meilleur.nom}.`],
    );
  },
  (h) => {
    const prix = arr(choisir(h, [39.99, 49.99, 59.99, 79.99])), rabais2 = choisir(h, [25, 50]);
    const deuxieme = arr(prix * (1 - rabais2 / 100)), avant = arr(prix + deuxieme), total = avant * 1.14975;
    return situation(
      `Une boutique offre « ${rabais2} % sur le 2e article ». ${choisir(h, PRENOMS)} achète deux chandails à ${$(prix)} chacun. Au Québec, on ajoute la TPS (5 %) et la TVQ (9,975 %) au prix après rabais. Quel est le montant total à payer (en $, arrondi au cent) ?`,
      total,
      [`2e chandail : ${nb(prix)} − ${rabais2} % = ${nb(deuxieme)} $.`, `Avant taxes : ${nb(prix)} + ${nb(deuxieme)} = ${nb(avant)} $.`, `Taxes : 5 % + 9,975 % = 14,975 %, donc × 1,14975 : ${nb(arr(total))} $.`],
      "$",
    );
  },
  (h) => {
    const eleves = entier(h, 24, 32), places = choisir(h, [12, 15]), prixBus = choisir(h, [180, 220, 250]), adultes = choisir(h, [2, 3, 4]), billet = entier(h, 8, 14);
    const personnes = eleves + adultes, minibus = Math.ceil(personnes / places), total = minibus * prixBus + billet * personnes, parEleve = total / eleves;
    return situation(
      `${eleves} élèves et ${adultes} accompagnateurs vont au musée. Un minibus transporte ${places} personnes et coûte ${prixBus} $. L'entrée coûte ${billet} $ par personne (adultes aussi). Les élèves se partagent tous les frais à parts égales. Combien chaque élève paie-t-il (en $, arrondi au cent) ?`,
      parEleve,
      [`Personnes : ${eleves} + ${adultes} = ${personnes} ; minibus : ${personnes} ÷ ${places} = ${nb(arr(personnes / places))} → ${minibus} minibus.`, `Transport : ${minibus} × ${prixBus} = ${minibus * prixBus} $ ; entrées : ${personnes} × ${billet} = ${personnes * billet} $.`, `Total : ${total} $ ÷ ${eleves} élèves = ${nb(arr(parEleve))} $.`],
      "$",
    );
  },
];

// ── Niveau 3 : mettre en équation ────────────────────────────
const N3: Gabarit[] = [
  (h) => {
    const e = entier(h, 7, 14), ecart = choisir(h, [4, 5, 6]), na = entier(h, 2, 4), ne = entier(h, 2, 5);
    const total = na * (e + ecart) + ne * e;
    return situation(
      `Au cinéma, une famille de ${na} adultes et ${ne} enfants paie ${total} $. Un billet adulte coûte ${ecart} $ de plus qu'un billet enfant. Combien coûte un billet enfant (en $) ?`,
      e,
      [`Soit x le prix enfant ; adulte : x + ${ecart}.`, `${na}(x + ${ecart}) + ${ne}x = ${total} → ${na + ne}x + ${na * ecart} = ${total}.`, `${na + ne}x = ${total - na * ecart} → x = ${e} $.`],
      "$",
    );
  },
  (h) => {
    const f = entier(h, 8, 14), d = 2 * f + 10, m = f + d;
    return situation(
      `Aujourd'hui, une mère a ${d} ans de plus que sa fille. Dans 5 ans, la mère aura le triple de l'âge de sa fille. Quel âge a la fille aujourd'hui ?`,
      f,
      [`Soit x l'âge de la fille ; la mère a x + ${d}.`, `Dans 5 ans : x + ${d} + 5 = 3(x + 5) → x + ${d + 5} = 3x + 15.`, `2x = ${d - 10} → x = ${f} ans (la mère a ${m} ans).`],
      "ans",
    );
  },
  (h) => {
    const l = entier(h, 6, 18), per = 2 * (l + 2 * l);
    return situation(
      `La longueur d'un jardin rectangulaire est le double de sa largeur. Son périmètre est de ${per} m. Quelle est l'aire du jardin (en m²) ?`,
      l * 2 * l,
      [`Soit x la largeur ; longueur 2x ; périmètre 2(x + 2x) = 6x = ${per}.`, `x = ${l} m, longueur = ${2 * l} m.`, `Aire = ${l} × ${2 * l} = ${2 * l * l} m².`],
      "m²",
    );
  },
  (h) => {
    // Gym A : inscription chère, mois moins cher. Gym B : inscription moins chère, mois plus cher.
    const a = entier(h, 6, 15), fixe = choisir(h, [200, 250, 300]), parMoisA = choisir(h, [20, 25]), parMoisB = parMoisA + choisir(h, [5, 10]);
    const fixeB = fixe - a * (parMoisB - parMoisA);
    return situation(
      `Gym A : ${fixe} $ d'inscription + ${parMoisA} $ par mois. Gym B : ${fixeB} $ d'inscription + ${parMoisB} $ par mois. Après combien de mois les deux gyms auront-ils coûté exactement la même somme ?`,
      a,
      [`Soit x le nombre de mois : ${fixe} + ${parMoisA}x = ${fixeB} + ${parMoisB}x.`, `${fixe} − ${fixeB} = ${parMoisB}x − ${parMoisA}x → ${fixe - fixeB} = ${parMoisB - parMoisA}x.`, `x = ${a} mois.`],
      "mois",
    );
  },
];

// ── Niveau 4 : géométrie et mesure ───────────────────────────
const N4: Gabarit[] = [
  (h) => {
    const d = choisir(h, [10, 12, 14, 16, 20]), ecart = choisir(h, [1.5, 2]);
    const c = 3.14 * d, poteaux = Math.ceil(c / ecart);
    return situation(
      `On installe une clôture autour d'un enclos circulaire de ${d} m de diamètre. On plante un poteau tous les ${nb(ecart)} m (au maximum). Combien de poteaux faut-il au minimum ? (π ≈ 3,14)`,
      poteaux,
      [`Circonférence = π × d = 3,14 × ${d} = ${nb(arr(c))} m.`, `${nb(arr(c))} ÷ ${nb(ecart)} = ${nb(arr(c / ecart))}.`, `Autour d'un cercle, autant de poteaux que d'intervalles ; on arrondit vers le haut : ${poteaux} poteaux.`],
      "poteaux",
    );
  },
  (h) => {
    const L = entier(h, 20, 40), l = entier(h, 10, 25), H = entier(h, 5, 15);
    const aire = 2 * (L * l + L * H + l * H), avecMarge = aire * 1.1;
    return situation(
      `On emballe une boîte (prisme rectangulaire) de ${L} cm × ${l} cm × ${H} cm. Il faut 10 % de papier de plus que l'aire totale de la boîte pour les replis. Combien de cm² de papier faut-il ?`,
      avecMarge,
      [`Aire totale = 2(${L}×${l} + ${L}×${H} + ${l}×${H}) = 2(${L * l} + ${L * H} + ${l * H}) = ${aire} cm².`, `+ 10 % : ${aire} × 1,1 = ${nb(arr(avecMarge))} cm².`],
      "cm²",
    );
  },
  (h) => {
    const dG = choisir(h, [36, 40, 45]), pG = choisir(h, [20, 22, 24]), dM = choisir(h, [25, 28, 30]), pM = choisir(h, [11, 12, 13]);
    const aG = 3.14 * (dG / 2) ** 2, aM = 2 * 3.14 * (dM / 2) ** 2;
    const parG = aG / pG, parM = aM / (2 * pM);
    const bonne = parG > parM ? "La grande pizza" : "Les deux moyennes";
    return choixSituation(
      `Option 1 : une grande pizza de ${dG} cm de diamètre à ${pG} $. Option 2 : deux pizzas moyennes de ${dM} cm de diamètre à ${pM} $ chacune. Quelle option donne le plus de pizza par dollar ? (π ≈ 3,14)`,
      bonne,
      [bonne === "La grande pizza" ? "Les deux moyennes" : "La grande pizza", "C'est exactement pareil"],
      [`Grande : 3,14 × ${nb(dG / 2)}² ≈ ${nb(arr(aG, 0))} cm² ÷ ${pG} $ ≈ ${nb(arr(parG, 1))} cm²/$.`, `Deux moyennes : 2 × 3,14 × ${nb(dM / 2)}² ≈ ${nb(arr(aM, 0))} cm² ÷ ${2 * pM} $ ≈ ${nb(arr(parM, 1))} cm²/$.`, `Le plus grand rapport : ${bonne.toLowerCase()}.`],
    );
  },
  (h) => {
    const L = entier(h, 8, 14), l = entier(h, 5, 9), allee = choisir(h, [1, 1.5, 2]), boite = choisir(h, [2.5, 3, 4]);
    const surface = L * l - L * allee, boites = Math.ceil(surface / boite);
    return situation(
      `Un patio rectangulaire mesure ${L} m sur ${l} m. Une allée de ${nb(allee)} m de large traverse le patio sur toute sa longueur et ne sera pas couverte. Une boîte de dalles couvre ${nb(boite)} m². Combien de boîtes faut-il acheter ?`,
      boites,
      [`Patio : ${L} × ${l} = ${L * l} m² ; allée : ${L} × ${nb(allee)} = ${nb(L * allee)} m².`, `À couvrir : ${nb(arr(surface))} m² ; ${nb(arr(surface))} ÷ ${nb(boite)} = ${nb(arr(surface / boite))}.`, `On arrondit vers le haut : ${boites} boîtes.`],
      "boîtes",
    );
  },
];

// ── Niveau 5 : défis (statistiques, probabilités, échelles, taux) ──
const N5: Gabarit[] = [
  (h) => {
    const n1 = entier(h, 60, 90), n2 = entier(h, 60, 90), visee = choisir(h, [75, 80]), p1 = 30, p2 = 30, p3 = 40;
    const besoin = (visee * 100 - n1 * p1 - n2 * p2) / p3;
    if (besoin < 40 || besoin > 100) return N5[1](h);
    return situation(
      `En mathématiques, l'examen 1 compte pour 30 %, l'examen 2 pour 30 % et l'examen final pour 40 % de la note. ${choisir(h, PRENOMS)} a eu ${n1} % et ${n2} % aux deux premiers. Quelle note minimale lui faut-il à l'examen final pour finir avec ${visee} % ? (arrondi au dixième)`,
      arr(besoin, 1),
      [`Points déjà obtenus : ${n1} × 0,3 + ${n2} × 0,3 = ${nb(arr(n1 * 0.3 + n2 * 0.3))}.`, `Il faut ${visee} au total : ${visee} − ${nb(arr(n1 * 0.3 + n2 * 0.3))} = ${nb(arr(visee - n1 * 0.3 - n2 * 0.3))}.`, `÷ 0,4 (poids du final) = ${nb(arr(besoin, 1))} %.`],
      "%",
    );
  },
  (h) => {
    const echelle = choisir(h, [100000, 250000]), cm = entier(h, 8, 30), vitesse = choisir(h, [60, 80, 90, 100]);
    const km = (cm * echelle) / 100000, minutes = (km / vitesse) * 60;
    return situation(
      `Sur une carte à l'échelle 1 : ${echelle.toLocaleString("fr-CA")}, la route entre deux villes mesure ${cm} cm. Une voiture roule en moyenne à ${vitesse} km/h. Combien de minutes dure le trajet ? (arrondi à l'unité)`,
      Math.round(minutes),
      [`Distance réelle : ${cm} × ${echelle.toLocaleString("fr-CA")} = ${(cm * echelle).toLocaleString("fr-CA")} cm = ${nb(km)} km.`, `Temps : ${nb(km)} ÷ ${vitesse} = ${nb(arr(km / vitesse, 3))} h.`, `En minutes : × 60 = ${nb(arr(minutes, 1))} ≈ ${Math.round(minutes)} min.`],
      "min",
    );
  },
  (h) => {
    const cible = choisir(h, [5, 6, 7, 8, 9]);
    const favorables = 6 - Math.abs(7 - cible);
    return situation(
      `On lance deux dés à six faces et on additionne les résultats. Quelle est la probabilité d'obtenir une somme de ${cible} ? (en %, arrondi à l'unité)`,
      Math.round((favorables / 36) * 100),
      [`Résultats possibles : 6 × 6 = 36.`, `Couples qui donnent ${cible} : ${Array.from({ length: 6 }, (_, i) => i + 1).filter((a) => cible - a >= 1 && cible - a <= 6).map((a) => `(${a},${cible - a})`).join(" ")} → ${favorables} cas.`, `${favorables} ÷ 36 ≈ ${nb(arr(favorables / 36, 3))} ≈ ${Math.round((favorables / 36) * 100)} %.`],
      "%",
    );
  },
  (h) => {
    const portions = choisir(h, [4, 6]), farineTasses = choisir(h, [2, 3]), invites = choisir(h, [15, 18, 20, 25]), gParTasse = 125, sac = choisir(h, [1000, 2000]), prixSac = choisir(h, [3.49, 4.99, 6.29]);
    const tasses = (farineTasses / portions) * invites, grammes = tasses * gParTasse, sacs = Math.ceil(grammes / sac), cout = sacs * prixSac;
    return situation(
      `Une recette de biscuits pour ${portions} personnes demande ${farineTasses} tasses de farine. Une tasse de farine pèse ${gParTasse} g. Tu prépares la recette pour ${invites} personnes. La farine se vend en sacs de ${sac / 1000} kg à ${$(prixSac)}. Combien dépenses-tu en farine (en $) ?`,
      cout,
      [`Tasses : ${farineTasses} ÷ ${portions} × ${invites} = ${nb(arr(tasses))} tasses.`, `Grammes : ${nb(arr(tasses))} × ${gParTasse} = ${nb(arr(grammes))} g ; sacs : ${nb(arr(grammes))} ÷ ${sac} = ${nb(arr(grammes / sac))} → ${sacs} sac(s).`, `Coût : ${sacs} × ${nb(prixSac)} = ${nb(arr(cout))} $.`],
      "$",
    );
  },
];

const PAR_NIVEAU: Record<Niveau, Gabarit[]> = { 1: N1, 2: N2, 3: N3, 4: N4, 5: N5 };

export const uniteSituations = {
  ...uniteGeneree(
    { id: "situations", titre: "Situations-problèmes", icone: "🏆", description: "Problèmes complexes en plusieurs étapes, avec ta démarche" },
    (niveau, h) => choisir(h, PAR_NIVEAU[niveau])(h),
  ),
  nombreQuestions: 4,
};
