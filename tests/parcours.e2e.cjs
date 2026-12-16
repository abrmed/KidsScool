// Test de bout en bout du site statique (navigateur réel).
// Usage : construire avec une boîte de dépôt fictive
//   NEXT_PUBLIC_SUPABASE_URL=https://boite-demo.supabase.co NEXT_PUBLIC_SUPABASE_CLE=demo npm run build
// (la boîte en ligne est SIMULÉE par ce test : aucune donnée n'est envoyée nulle part), servir le dossier out/ sur http://localhost:3200 (ou SITE_URL=https://abrmed.github.io/KidsScool), puis :
//   node tests/parcours.e2e.cjs <dossier-captures>
const { chromium, devices } = require("playwright");
const URL = process.env.SITE_URL || "http://localhost:3200";
const out = [];
const ok = (c, m) => { out.push(`[${c ? "OK" : "ÉCHEC"}] ${m}`); console.log(out[out.length - 1]); };

async function repondreAuHasard(p) {
  // Répond sans connaître la réponse (le site ne la montre jamais à l'élève).
  if (await p.locator("#demarche").count()) await p.fill("#demarche", "1) Je calcule ce qui manque.\n2) Je divise.");
  if (await p.locator('[role="radio"]').count()) await p.locator('[role="radio"]').first().click();
  else if (await p.locator("#reponse").count()) await p.fill("#reponse", "3");
  else if (await p.locator("#redaction").count()) await p.fill("#redaction", "Je pense que le personnage est content parce que c'est la fin.");
  else if (await p.locator("#dictee").count()) await p.fill("#dictee", "le chat dort sur le tapis");
  else {
    const zone = p.locator("main section .flex-wrap").last();
    const n = await zone.locator("button:not([disabled])").count();
    for (let i = 0; i < n; i++) await zone.locator("button:not([disabled])").first().click();
  }
}

/** Valide la réponse, vérifie la correction immédiate, puis passe à la suite. */
async function valider(p) {
  await p.locator("button", { hasText: /^Valider$/ }).click();
  await p.waitForSelector('[role="status"] >> text=/Bravo|Excellent|Super|Parfait|Presque|Pas tout à fait/');
  const txt = await p.textContent('[role="status"]');
  await p.locator("button", { hasText: /Continuer|Voir mon score/ }).click();
  await p.waitForTimeout(400);
  return txt;
}

/** Fenêtre « Envoie tes résultats à tes parents » (quand la fiche n'est pas partie) : « Plus tard ». */
async function fermerRappel(p) {
  await p.waitForTimeout(300);
  if (await p.isVisible('[role="dialog"] >> text=Plus tard')) await p.click('[role="dialog"] >> text=Plus tard');
}

async function faireLecon(p, nombre, { garderRappel = false } = {}) {
  for (let i = 0; i < nombre; i++) {
    await repondreAuHasard(p);
    await valider(p);
  }
  await p.waitForSelector("text=Ton score");
  if (!garderRappel) await fermerRappel(p);
}

/** Boîte de dépôt en ligne SIMULÉE (remplace Supabase pendant le test, même sur le vrai site). */
const boite = { lignes: [], horsLigne: false, n: 0 };
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "POST, OPTIONS" };
async function brancherBoite(ctx) {
  await ctx.route("**/rest/v1/rpc/**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    if (boite.horsLigne) return route.abort("internetdisconnected");
    const f = req.url().split("/rpc/")[1];
    const c = JSON.parse(req.postData() || "{}");
    if (f === "deposer") {
      if (!boite.lignes.some((l) => l.famille === c.p_famille && l.id === c.p_id)) {
        boite.lignes.push({ famille: c.p_famille, id: c.p_id, contenu: c.p_contenu, recu_le: new Date(Date.UTC(2026, 0, 1) + ++boite.n * 1000).toISOString() });
      }
      return route.fulfill({ status: 204, headers: CORS, body: "" });
    }
    if (f === "lire") {
      const r = boite.lignes.filter((l) => l.famille === c.p_famille && l.recu_le > c.p_apres).map(({ id, contenu, recu_le }) => ({ id, contenu, recu_le }));
      return route.fulfill({ status: 200, headers: { ...CORS, "Content-Type": "application/json" }, body: JSON.stringify(r) });
    }
    return route.fulfill({ status: 404, headers: CORS });
  });
}
/** Ouvre « Entraînement libre » (unités séparées) sur la page d'une matière. */
const ouvrirLibre = async (p) => { await p.waitForSelector("text=Mon parcours"); if (!(await p.locator("details[open] >> text=Entraînement libre").count())) await p.click("text=Entraînement libre"); };
const attendre = async (cond, ms = 10000) => { const t = Date.now(); while (!(await cond()) && Date.now() - t < ms) await new Promise((r) => setTimeout(r, 200)); return cond(); };

const capture = async (p, S, nom) => { await p.waitForTimeout(900); await p.screenshot({ path: `${S}/${nom}.png`, fullPage: true }); };

(async () => {
  const S = process.argv[2] || ".";
  const b = await chromium.launch();
  const tel = devices["iPhone 13"];
  const ctx = await b.newContext({ ...tel, permissions: ["clipboard-read", "clipboard-write"] });
  await brancherBoite(ctx);
  // En test, on n'attend pas le temps minimum de lecture du « Défi concentration ».
  await ctx.addInitScript(() => { window.__KIDSSCHOOL_TEST = true; });
  const p = await ctx.newPage();

  // 1. Première utilisation : code parent + premier joueur
  await p.goto(URL + "/");
  await p.waitForSelector("text=Qui es-tu ?");
  await capture(p, S, "s0-bienvenue");
  await p.click("text=Je suis un élève");
  ok(await p.isVisible("text=Demande ton lien à un parent"), "Appareil neuf : l'élève est invité à demander son lien (pas de code parent)");
  await p.click("text=← Retour"); await p.click("text=Je suis un parent");
  await p.waitForSelector("text=Réservé à un parent");
  await p.fill("#code", "2468"); await p.fill("#code2", "2468"); await p.click("text=Enregistrer le code");
  await p.fill("#prenom", "Démo Élève"); await p.click('[aria-label="Avatar 🐼"]'); await p.fill("#code-enfant", "1357"); await p.click("text=C'est parti");
  await p.waitForSelector("text=Qui joue ?");
  ok(true, "Configuration : code parent et premier joueur créés");

  // 2. Code enfant
  await p.click("text=Démo Élève"); await p.waitForSelector("text=Tape ton code secret");
  await p.fill("#code-secret", "0000"); await p.click("text=Entrer");
  ok(await p.isVisible("text=pas le bon code"), "Code enfant : mauvais code refusé");
  await p.fill("#code-secret", "1357"); await p.click("text=Entrer");
  await p.waitForSelector("text=Mes matières");
  ok(true, "Code enfant : bon code accepté, profil ouvert");
  ok(await p.isVisible("text=Anglais") && await p.isVisible("text=Français") && await p.isVisible("text=Mathématiques"), "Accueil élève : 3 matières");

  // 2b. Nouvelles unités
  await p.goto(URL + "/matiere/?m=anglais"); await p.waitForSelector("text=Mon parcours");
  ok(await p.isVisible("text=👉 Étape 1") && (await p.locator("#etape-1 li").count()) === 5, "Anglais : parcours sans fin, étape 1 avec les 5 thèmes");
  await capture(p, S, "s3a-parcours-anglais");
  await ouvrirLibre(p); await p.waitForSelector("text=Irregular verbs");
  ok(true, "Anglais : unité « Irregular verbs » présente");
  await p.click('a[href*="u=irregular&n=2"]'); await p.waitForSelector("text=1/8");
  await capture(p, S, "s3b-irreguliers");
  await p.goto(URL + "/matiere/?m=maths"); await p.waitForSelector("text=Mon parcours");
  ok(await p.isVisible("text=👉 Étape 1") && (await p.locator("#etape-1 li").count()) === 7, "Maths : parcours sans fin, étape 1 avec les 7 thèmes");
  await ouvrirLibre(p); await p.waitForSelector("text=Résolution de problèmes");
  ok(true, "Maths : unité « Résolution de problèmes » présente");
  await p.click('a[href*="u=situations&n=2"]'); await p.waitForSelector("text=1/4");
  // Au niveau Facile, certaines situations sont à choix multiple : on recharge jusqu'à tomber sur une question avec démarche.
  for (let i = 0; i < 15 && !(await p.locator("#demarche").count()); i++) { await p.reload(); await p.waitForSelector("text=1/4"); }
  ok(await p.locator("button", { hasText: /^Valider$/ }).isDisabled(), "Situation-problème : impossible de valider sans démarche");
  await p.fill("#demarche", "1) Il manque 1 155 $.\n2) 1 155 ÷ 1,25 = 924");
  await p.fill("#reponse", "924");
  ok((await p.getAttribute("#reponse", "inputmode")) === "text", "Maths : clavier normal pour la réponse (le signe − est disponible)");
  await p.locator("button", { hasText: /^Valider$/ }).click(); await p.waitForSelector('[role="status"]');
  ok(/Solution complète/.test(await p.textContent('[role="status"]')), "Situation-problème : la solution complète s'affiche après la réponse");
  await capture(p, S, "s3c-situation");
  await p.goto(URL + "/accueil/"); await p.waitForSelector("text=Mes matières");

  // 3. Chemin + leçon de maths
  await p.click("text=Mathématiques"); await ouvrirLibre(p); await p.waitForSelector("text=Nombres et opérations");
  ok(await p.locator('a[href*="u=operations&n=2"]').count() === 1 && await p.locator('a[href*="n=1"]').count() === 0 && await p.isVisible("text=Facile"), "Chemin : 3 niveaux, « Facile » ouvert (plus de Débutant)");
  ok(await p.locator('a[href*="u=operations&n=3"]').count() === 0, "Chemin : « Intermédiaire » verrouillé au départ");
  await p.click('a[href*="u=operations&n=2"]'); await p.waitForSelector("text=1/8");
  let explications = 0;
  for (let i = 0; i < 8; i++) {
    await repondreAuHasard(p);
    if (i === 0) {
      // Le bouton Valider est juste sous la zone de réponse (pas tout en bas de la page).
      const zone = await p.locator('[role="radiogroup"], #reponse, [aria-label="Ta phrase"]').last().boundingBox();
      const bouton = await p.locator("button", { hasText: /^Valider$/ }).boundingBox();
      ok(zone && bouton && bouton.y - (zone.y + zone.height) < 120 && bouton.y > zone.y, "Bouton Valider placé juste sous les réponses");
      await p.locator("button", { hasText: /^Valider$/ }).click();
      await p.waitForSelector('[role="status"]');
      await capture(p, S, "s5e-correction-immediate");
      if (/Pourquoi/.test(await p.textContent('[role="status"]'))) explications++;
      await p.locator("button", { hasText: /Continuer/ }).click(); await p.waitForTimeout(400);
    } else if (/Pourquoi/.test(await valider(p))) explications++;
  }
  await p.waitForSelector("text=Ton score");
  await p.waitForSelector("text=Tes réponses sont arrivées chez tes parents");
  ok(!(await p.isVisible('[role="dialog"]')) && !(await p.isVisible("text=Envoyer ma fiche")) && boite.lignes.length >= 1, "Fin de module : réponses envoyées toutes seules aux parents (aucun bouton, aucune fenêtre)");
  ok(!boite.lignes[0].contenu.includes("Démo") && !boite.lignes[0].contenu.includes("reponses"), "Boîte en ligne : les réponses y sont chiffrées (illisibles)");
  await capture(p, S, "s5h-envoi-automatique");
  const fin = await p.textContent("main");
  ok(/\d(,5)?\/8/.test(fin), "Fin de leçon : le score s'affiche");
  ok(explications === 8, "Correction immédiate : chaque réponse est validée avec une explication (8/8)");
  await p.click("text=Mon chemin"); await ouvrirLibre(p); await p.waitForSelector("text=Nombres et opérations");
  ok(await p.locator('a[href*="u=operations&n=3"]').count() === 1 && await p.isVisible("text=Difficile"), "Chemin : « Intermédiaire » débloqué après la leçon");

  // 4. Lecture : texte affiché + réponses rédigées
  await p.goto(URL + "/matiere/?m=francais"); await p.waitForSelector("text=Mon parcours");
  await p.click("text=Entraînement libre"); await p.waitForSelector("text=Compréhension de texte");
  await p.click('a[href*="u=comprehension&n=2"]'); await p.waitForSelector('[aria-label^="Texte :"]');
  ok(await p.locator('[aria-label^="Texte :"] p').count() > 2, "Lecture : le texte s'affiche avec la question");
  // Annotation : surligner deux mots et écrire une note en marge
  await p.click("text=Annoter le texte");
  ok(await p.isVisible("text=Surligne en jaune la phrase la plus importante"), "Annotation : consigne adaptée au niveau");
  await p.click('[role="radio"]:has-text("Personnages, indices")');
  await p.locator('[aria-label^="Texte :"] p button').nth(0).click();
  await p.click('[role="radio"]:has-text("Important")');
  await p.locator('[aria-label^="Texte :"] p button').nth(4).click();
  await p.locator("main button", { hasText: "✏️ Note" }).first().click();
  await p.fill('[aria-label="Note du paragraphe 1"]', "Il neige beaucoup : pas d'école !");
  await p.click("text=Terminer l'annotation");
  ok(await p.isVisible("text=2 mots surlignés, 1 note"), "Annotation : mots surlignés et note enregistrés");
  await capture(p, S, "s5f-annotation");
  for (let i = 0; i < 6; i++) { await repondreAuHasard(p); await valider(p); }
  ok(await p.locator("#redaction").count() === 1, "Lecture : une question à réponse rédigée apparaît");
  await capture(p, S, "s5c-redaction");
  await repondreAuHasard(p);
  const retro = await valider(p);
  ok(/exemple de bonne réponse/i.test(retro), "Réponse rédigée : commentaires et exemple de bonne réponse affichés tout de suite");
  await repondreAuHasard(p); await valider(p);
  await p.waitForSelector("text=Ton score"); await fermerRappel(p);
  ok(await p.isVisible("text=Tes parents vont lire tes réponses écrites"), "Fin de lecture : l'élève sait que ses parents vont lire ses réponses");

  // 4b. Défi concentration (niveau Difficile) : lecture d'abord, puis questions sans le texte (défi mémoire)
  await p.goto(URL + "/lecon/?m=francais&u=comprehension&n=4"); await p.waitForSelector("text=Défi concentration");
  ok(await p.isVisible("text=Temps conseillé") && await p.isVisible("text=J'ai fini de lire"), "Défi concentration : phase de lecture avec chronomètre");
  await capture(p, S, "s5g-defi-lecture");
  await p.click("text=Défi mémoire"); await p.click("text=J'ai fini de lire");
  await p.waitForSelector("text=1/8");
  ok(await p.isVisible("text=réponds sans revoir le texte") && !(await p.isVisible("text=Relire")), "Défi mémoire : les questions s'affichent sans le texte");
  await faireLecon(p, 8);
  ok(await p.isVisible("text=dont 15 pour le défi mémoire"), "Défi mémoire : points bonus à la fin");

  // 4c. Grands classiques (domaine public) : les fables s'affichent vers par vers
  await p.goto(URL + "/lecon/?m=francais&u=classiques&n=2"); await p.waitForSelector('[aria-label="Texte : Trois fables de La Fontaine"]');
  const vers = await p.locator('[aria-label="Texte : Trois fables de La Fontaine"]').innerText();
  ok(/ayant chanté\s*\n\s*Tout l'été/.test(vers) && vers.includes("domaine public") === false, "Grands classiques : fables de La Fontaine affichées vers par vers");
  await capture(p, S, "s5i-classiques");

  // 4d. Parcours sans fin : chaque étape contient les 6 activités, à faire dans l'ordre ; la difficulté s'adapte aux points
  await p.goto(URL + "/matiere/?m=francais"); await p.waitForSelector("text=Mon parcours");
  ok(await p.isVisible("text=👉 Étape 1") && await p.isVisible("text=/Difficulté.*Facile/") && await p.isVisible("text=À toi !") && (await p.locator('a[href*="&p=1"]').count()) === 1
    && (await p.locator("#etape-1 li").count()) === 6, "Parcours : étape 1 avec 6 activités (lecture, dictée, homophones, conjugaison, accords, vocabulaire), une à la fois");
  await capture(p, S, "s5j-parcours");
  await p.click('a[href*="&p=1"]'); await p.waitForSelector('[aria-label="Texte : Chapitre 1 — L\'île aux Brumes"]');
  ok(await p.isVisible("text=Étape 1 · Roman"), "Parcours : la lecture de l'étape 1 est le chapitre 1 du roman");
  await faireLecon(p, 8);
  await p.click("text=Activité suivante"); await p.waitForSelector("text=Écoute et écris la phrase");
  ok(await p.isVisible("text=Étape 1 · Dictée"), "Parcours : « Activité suivante » mène à la dictée de la même étape");
  await p.goto(URL + "/matiere/?m=francais"); await p.waitForSelector("text=Mon parcours");
  ok((await p.locator('a[href*="&p=1"]').count()) === 2 && await p.isVisible("text=1 activité(s) sur 6"), "Parcours : la dictée se débloque après la lecture");
  // Les 5 autres activités, enchaînées avec « Activité suivante »
  await p.click('a[href*="u=dictee&p=1"]'); await p.waitForSelector("text=1/5"); await faireLecon(p, 5);
  for (const u of ["homophones", "conjugaison", "accords", "vocabulaire"]) {
    await p.click("text=Activité suivante"); await p.waitForSelector("text=1/8");
    ok(await p.isVisible(`text=/Étape 1 · /`), `Parcours : ${u} dans l'étape 1`);
    await faireLecon(p, 8);
  }
  ok(await p.isVisible("text=/Étape 1 terminée avec \\d+ % de réussite/"), "Parcours : bilan de l'étape et difficulté de la suivante annoncée");
  await capture(p, S, "s5k-parcours-bilan");
  await p.click("text=Activité suivante"); await p.waitForSelector("text=/Étape 2 · /");
  await p.goto(URL + "/matiere/?m=francais"); await p.waitForSelector("text=Mon parcours");
  ok(await p.isVisible("text=👉 Étape 2") && await p.isVisible("text=/Terminée · \\d+ %/") && (await p.locator("#etape-2 li").count()) === 6,
    "Parcours sans fin : l'étape 2 s'ouvre avec ses 6 activités, la difficulté ajustée selon les points");
  await capture(p, S, "s5l-parcours-etape2");

  // 5. Dictée
  await p.goto(URL + "/lecon/?m=francais&u=dictee&n=2"); await p.waitForSelector("text=Écoute et écris la phrase");
  ok(await p.isVisible("text=Écouter") && await p.isVisible("text=Lentement"), "Dictée : boutons d'écoute présents");
  await p.click("text=Un parent lit la phrase"); await p.fill('[aria-label="Code parent"]', "2468"); await p.click("form >> text=OK");
  ok(await p.isVisible("text=Phrase à lire (pour le parent)"), "Dictée : un parent peut afficher la phrase avec son code");
  await p.click("text=Cacher la phrase");
  await capture(p, S, "s5d-dictee");
  await faireLecon(p, 5);

  // 6. Espace parents : révision et publication
  await p.goto(URL + "/parents/");
  await p.fill("#code", "0000"); await p.click("text=Ouvrir");
  ok(await p.isVisible("text=Code incorrect"), "Espace parents : mauvais code refusé");
  await p.fill("#code", "2468"); await p.click("text=Ouvrir");
  await p.waitForSelector("text=Corrections détaillées");
  const det = p.locator("details", { hasText: "Compréhension de texte · Niveau Facile" }).first();
  await det.locator("summary").first().click();
  ok(/Réponse modèle/.test(await det.textContent()) && /Ta note/.test(await det.textContent()), "Espace parents : réponse modèle, commentaires et note ajustable");
  ok(/2 mots surlignés, 1 note/.test(await det.textContent()), "Espace parents : les annotations de l'enfant sont visibles");
  await det.locator('[aria-label="Note de la question 7"] button', { hasText: "1" }).first().click();
  await det.locator("textarea").fill("Bravo pour tes efforts ! Relis le paragraphe 3.");
  await det.locator("button", { hasText: "Montrer à" }).click();
  ok(await p.isVisible("text=Commentaires montrés à"), "Espace parents : commentaires montrés à l'enfant");
  await capture(p, S, "s7-revision");

  // 7. Ajouter un 2e enfant
  await p.click("text=🎒 Joueurs");
  await p.fill("#prenom", "Démo Élève 2"); await p.fill("#code-enfant", "9753"); await p.click("button:has-text('Ajouter')");
  ok(await p.isVisible("text=Démo Élève 2 est ajouté"), "Espace parents : 2e enfant ajouté");

  // 7b. Lien d'installation pour l'appareil d'un enfant
  await p.locator("li", { hasText: "Démo Élève 2" }).locator("button", { hasText: "Lien d'installation" }).click();
  await p.waitForSelector("text=Lien d'installation de Démo Élève 2 copié");
  const lienInstall = await p.evaluate(() => navigator.clipboard.readText());
  const ctxE = await b.newContext({ ...tel });
  await brancherBoite(ctxE);
  // Simule la fenêtre de partage du téléphone (Messages, etc.) pour vérifier l'envoi automatique.
  await ctxE.addInitScript(() => {
    window.__partages = [];
    navigator.share = async (d) => {
      // « refus » : simule un enfant qui ferme la fenêtre d'envoi sans envoyer (une seule fois).
      if (sessionStorage.getItem("refus") === "1") { sessionStorage.removeItem("refus"); throw new DOMException("annulé", "AbortError"); }
      window.__partages.push(d);
    };
  });
  const pe = await ctxE.newPage();
  await pe.goto(lienInstall); await pe.waitForSelector("text=Installer mon profil");
  await capture(pe, S, "s7b-installation");
  await pe.click("text=Installer mon profil"); await pe.waitForSelector("text=Tape ton code secret");
  await pe.fill("#code-secret", "9753"); await pe.click("text=Entrer"); await pe.waitForSelector("text=Mes matières");
  ok((await pe.textContent("main")).includes("Démo Élève 2"), "Lien d'installation : profil installé sur un appareil neuf, sans code parent");
  await pe.goto(URL + "/"); await pe.waitForSelector("text=Qui joue ?");
  ok(await pe.locator("text=Démo Élève 2").count() === 1, "Appareil de l'enfant : « Qui joue ? » affiche son profil");
  // Code de l'enfant oublié : un parent ouvre son profil avec le code parent et lui donne un nouveau code
  await pe.click("text=Démo Élève 2"); await pe.click("text=Je suis un parent");
  await pe.fill("#code-secret", "9753"); await pe.click("text=Ouvrir 🔓");
  ok(await pe.isVisible("text=Ce n'est pas le code parent"), "Accès parent : le code de l'enfant n'ouvre pas l'accès parent");
  await pe.fill("#code-secret", "2468"); await pe.click("text=Ouvrir 🔓"); await pe.waitForSelector("text=Code parent accepté");
  await pe.fill("#nouveau-code-enfant", "9753"); await pe.click("text=Enregistrer le nouveau code"); await pe.waitForSelector("text=Nouveau code enregistré");
  await pe.click("text=Ouvrir son profil"); await pe.waitForSelector("text=Mes matières");
  ok((await pe.textContent("main")).includes("Démo Élève 2"), "Accès parent : le parent ouvre le profil de l'enfant avec le code parent et lui redonne un code");
  await pe.goto(URL + "/lecon/?m=maths&u=operations&n=2"); await pe.waitForSelector("text=1/8");
  await faireLecon(pe, 8);
  await pe.waitForSelector("text=Tes réponses sont arrivées chez tes parents");
  ok((await pe.evaluate(() => window.__partages.length)) === 0 && !(await pe.isVisible('[role="dialog"]')), "Appareil de l'enfant : réponses déposées automatiquement, sans fenêtre d'envoi");
  await capture(pe, S, "s6b-envoi-auto");
  // Sans Internet : l'enfant est prévenu ; les réponses partent toutes seules au retour d'Internet
  boite.horsLigne = true;
  await pe.goto(URL + "/lecon/?m=maths&u=operations&n=2"); await pe.waitForSelector("text=1/8");
  await faireLecon(pe, 8);
  await pe.waitForSelector("text=Pas d'Internet pour l'instant");
  ok(true, "Sans Internet : l'enfant est prévenu que ses réponses partiront plus tard");
  const avant = boite.lignes.length;
  boite.horsLigne = false;
  await pe.goto(URL + "/accueil/"); await pe.waitForSelector("text=Mes matières");
  ok(await attendre(() => boite.lignes.length === avant + 1) && !(await pe.isVisible("text=pas encore envoyé")), "Retour d'Internet : les réponses en attente partent toutes seules (aucun rappel)");
  await ctxE.close();

  // 7b'. Inviter l'autre parent (qui a déjà créé son propre code et un joueur en double)
  await p.click("text=Inviter l'autre parent >> nth=1");
  await p.waitForSelector("text=Lien d'invitation copié");
  const lienParent = await p.evaluate(() => navigator.clipboard.readText());
  const ctxP = await b.newContext({ ...tel });
  await brancherBoite(ctxP);
  const pp = await ctxP.newPage();
  await pp.goto(URL + "/"); await pp.click("text=Je suis un parent");
  await pp.fill("#code", "1111"); await pp.fill("#code2", "1111"); await pp.click("text=Enregistrer le code");
  await pp.fill("#prenom", "Doublon"); await pp.fill("#code-enfant", "4444"); await pp.click("text=C'est parti");
  await pp.waitForSelector("text=Qui joue ?");
  await pp.goto(lienParent); await pp.waitForSelector("text=Bienvenue dans la famille");
  ok(await pp.isChecked('input[type="checkbox"]'), "Invitation parent : effacer les doublons proposé par défaut");
  await capture(pp, S, "s7d-invitation-parent");
  await pp.click("text=Rejoindre la famille"); await pp.waitForSelector("#code");
  await pp.fill("#code", "2468"); await pp.click("text=Ouvrir"); await pp.waitForSelector("text=Corrections détaillées");
  ok(true, "Autre parent : le code parent commun ouvre l'Espace parents");
  await pp.waitForSelector("text=/Vérifié à/");
  const statut = await pp.textContent('[role="status"]');
  ok(/résultats? reçus?/.test(statut) && (await pp.locator("details", { hasText: "Démo Élève 2" }).count()) >= 2, "Autre parent : les résultats faits sur l'appareil de l'enfant arrivent tout seuls");
  await capture(pp, S, "s7d2-resultats-recus");
  await pp.click("text=🎒 Joueurs");
  const joueurs = await pp.textContent("main");
  ok(joueurs.includes("Démo Élève 2") && !joueurs.includes("Doublon"), "Autre parent : mêmes joueurs, doublon effacé");
  await ctxP.close();

  // 7c. Impression
  await p.click("text=🖨️ Imprimer"); await p.waitForSelector("text=Imprimer une feuille");
  await p.click('[aria-label="Filtrer par niveau"] button:has-text("Intermédiaire")');
  const cartes = await p.locator('[aria-label="Catalogue des textes"] li').count();
  ok(cartes === 4, `Impression : catalogue du niveau Intermédiaire avec résumé et nombre de pages (${cartes} textes)`);
  await p.click('button:has-text("Tous les niveaux")');
  await p.locator('[aria-label="Catalogue des textes"] button', { hasText: "La lettre de 1918" }).click();
  ok(await p.isVisible("text=Feuille d'exercices") && await p.isVisible("text=Mes notes"), "Impression : texte choisi avec marge d'annotation");
  await capture(p, S, "s7e-catalogue");
  await p.emulateMedia({ media: "print" });
  await p.pdf({ path: S + "/feuille-francais.pdf", format: "Letter" }).catch(() => {});
  await p.emulateMedia({ media: "screen" });
  await p.click("text=Voir le corrigé à l'écran");
  ok(await p.isVisible("text=Corrigé (parents)") && await p.isVisible("text=Réponse modèle"), "Impression : corrigé disponible pour les parents");

  // 7d. Révisions créées par les parents (matière assignée à un seul enfant) + import d'un examen préparé par Claude
  await p.click("text=📚 Révisions"); await p.click("text=Nouvelle matière de révision");
  await p.fill("#nom-matiere", "DÉMO Univers social");
  await p.locator("label", { hasText: "Démo Élève 2" }).locator("input").uncheck();
  await p.click("text=Créer la matière"); await p.click("text=Créer un examen moi-même");
  await p.fill("#titre-examen", "DÉMO Chapitre 2");
  await p.fill('[aria-label="Énoncé de la question 1"]', "Quelle ville a été fondée en 1608 ?");
  await p.fill('[aria-label="Bonne réponse de la question 1"]', "Québec");
  await p.fill('[aria-label="Mauvaises réponses de la question 1"]', "Montréal\nTrois-Rivières");
  await p.click("text=Ajouter une question");
  await p.selectOption('[aria-label="Type de la question 2"]', "vraifaux");
  await p.fill('[aria-label="Énoncé de la question 2"]', "Champlain a fondé Québec.");
  await p.click("text=Enregistrer l'examen");
  ok(await p.isVisible("text=Examen « DÉMO Chapitre 2 » enregistré"), "Révisions : le parent crée une matière et un examen");
  await capture(p, S, "s7f-revision-parent");
  ok(await attendre(() => p.isVisible("text=Envoyé tout seul aux appareils des enfants")), "Révisions : l'examen enregistré part tout seul vers les appareils des enfants");
  await p.click("text=Envoyer aussi par lien"); await p.waitForSelector("text=Lien copié");
  const lienRevision = await p.evaluate(() => navigator.clipboard.readText());
  ok(!(await p.isVisible("text=J'ai un lien d'examen")) && !(await p.isVisible("text=📥 Importer")), "Révisions : plus de section « lien préparé par Claude » ni d'onglet Importer");
  await p.click("text=Toutes les matières"); await p.click("text=Nouvelle matière de révision");
  await p.fill("#nom-matiere", "DÉMO Sciences"); await p.click('button:has-text("🔬")'); await p.click("text=Créer la matière");
  // Scanner une page de cahier (photo DÉMO) DEPUIS la matière : texte lu dans le navigateur, examen gardé de côté puis vérifié par le parent
  const photo = await b.newPage({ viewport: { width: 900, height: 700 } });
  await photo.setContent(`<body style="background:#fff;font:26px Georgia;padding:40px;line-height:1.5"><h2>DÉMO Chapitre 3 — Les volcans</h2>
    <p>Un volcan est une ouverture dans la croûte terrestre. Le magma remonte vers la surface et devient de la lave.
    Le Kilauea se trouve à Hawaï et il est très actif. Les cendres volcaniques peuvent voyager sur des centaines de kilomètres.
    Une éruption explosive projette des gaz et des roches. Les scientifiques qui étudient les volcans sont des volcanologues.</p></body>`);
  const droite = (await photo.screenshot()).toString("base64");
  // Photo COUCHÉE (tournée de 90°, comme un téléphone tenu en paysage) : le scanner doit la redresser tout seul.
  const couchee = await photo.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = document.createElement("canvas"); c.width = img.height; c.height = img.width;
    const g = c.getContext("2d"); g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(img, 0, 0);
    return c.toDataURL("image/png").split(",")[1];
  }, droite);
  require("fs").writeFileSync(S + "/cahier-demo.png", Buffer.from(couchee, "base64")); await photo.close();
  await p.click("text=📷 Scanner le cahier d'exercices");
  await p.setInputFiles('input[aria-label="Choisir des photos"]', S + "/cahier-demo.png");
  await p.waitForSelector("#texte-lu", { timeout: 120000 });
  const lu = await p.inputValue("#texte-lu");
  ok(/volcan/i.test(lu) && /magma/i.test(lu), "Scanner : photo couchée redressée toute seule, texte lu dans le navigateur");
  await p.fill("#titre-scan", "DÉMO Les volcans"); await p.click("text=Créer le programme de révision");
  await p.waitForSelector("text=Vérifie l'examen proposé");
  const nbQ = Number((await p.textContent("main")).match(/Banque de (\d+) questions/)?.[1] ?? 0);
  ok(nbQ >= 30, `Scanner : grande banque de questions proposée à vérifier (${nbQ} questions)`);
  await capture(p, S, "s7g-scan-examen");
  await p.locator("button", { hasText: /^Annuler$/ }).click();
  ok(await p.isVisible("text=Pas encore relu : les enfants ne le voient pas"), "Scanner : examen gardé même si le parent quitte sans enregistrer (marqué « à vérifier »)");
  await p.click("text=🔍 Vérifier"); await p.waitForSelector("text=Vérifie l'examen proposé");
  await p.locator("button", { hasText: /^💾 Enregistrer l'examen$/ }).click();
  ok(await p.isVisible("text=Examen « DÉMO Les volcans » enregistré"), "Scanner : examen enregistré dans la matière");
  await attendre(() => p.isVisible("text=Envoyé tout seul"));
  await capture(p, S, "s7h-matiere");
  // Appareil de l'enfant 2 (neuf) : la matière arrive TOUTE SEULE (sans lien), avec ses 2 examens ; l'autre matière (pas assignée) n'apparaît pas
  const ctxK = await b.newContext({ ...tel }); await brancherBoite(ctxK);
  const pk = await ctxK.newPage();
  await pk.goto(lienInstall); await pk.click("text=Installer mon profil"); await pk.waitForSelector("text=Tape ton code secret");
  await pk.fill("#code-secret", "9753"); await pk.click("text=Entrer"); await pk.waitForSelector("text=Mes matières");
  await pk.waitForSelector("text=Mes révisions", { timeout: 10000 }).catch(() => {});
  const accueilK = await pk.textContent("main");
  ok(accueilK.includes("DÉMO Sciences") && !accueilK.includes("DÉMO Univers social"), "Révisions : la matière arrive toute seule sur l'appareil de l'enfant assigné (sans lien)");
  await pk.click("text=DÉMO Sciences"); await pk.waitForSelector("text=DÉMO Les volcans");
  ok(await pk.isVisible("text=Programme de révision · 0/5 étapes réussies") && await pk.locator("a", { hasText: "Étape 1 : Découverte" }).count() === 1 && await pk.locator("a", { hasText: "Étape 2" }).count() === 0,
    "Programme de révision : 5 étapes, seule l'étape 1 est ouverte");
  await capture(pk, S, "s7i-revision-enfant");
  // L'enfant réussit l'étape 1 puis l'étape 2 (réponses prises dans la banque de l'appareil) : les étapes suivantes s'ouvrent
  const banque = await pk.evaluate(() => JSON.parse(localStorage.getItem("kidsschool.v1")).revisions.flatMap((m) => m.examens).find((e) => e.titre === "DÉMO Les volcans").questions);
  const repondreJuste = async (page, consigne) => {
    const texte = await page.textContent("main");
    const q = banque.filter((x) => x.consigne === consigne && texte.includes(x.enonce)).sort((a, b) => b.enonce.length - a.enonce.length)[0];
    await page.locator('[role="radio"]', { hasText: new RegExp(`^\\s*${q.bonne}\\s*$`) }).first().click();
    await valider(page);
  };
  for (const [n, consigne] of [[1, "Vrai ou faux ?"], [2, "Choisis la bonne réponse"]]) {
    await pk.locator("a", { hasText: `Étape ${n} :` }).click(); await pk.waitForURL(/lecon/); await pk.waitForSelector("text=Valider");
    const total = Number((await pk.textContent("main")).match(/1\/(\d+)/)[1]);
    for (let i = 0; i < total; i++) await repondreJuste(pk, consigne);
    await pk.waitForSelector("text=Ton score");
    await pk.goto(URL + "/revision/?m=" + (await pk.evaluate(() => JSON.parse(localStorage.getItem("kidsschool.v1")).revisions.find((m) => m.nom === "DÉMO Sciences").id)));
    await pk.waitForSelector("text=DÉMO Les volcans");
  }
  ok(await pk.isVisible("text=2/5 étapes réussies") && await pk.locator("a", { hasText: "Étape 3 : Avec indice" }).count() === 1 && await pk.locator("a", { hasText: "Étape 4" }).count() === 0,
    "Programme de révision : étapes 1 et 2 réussies → l'étape 3 s'ouvre (pas encore la 4)");
  await pk.locator("a", { hasText: "Étape 3 :" }).click(); await pk.waitForSelector("text=/indice : il commence par/");
  ok(true, "Programme de révision : l'étape 3 donne un indice (première lettre et nombre de lettres)");
  await capture(pk, S, "s7j-etape-indice");

  await ctxK.close();
  await p.click("text=Toutes les matières");

  // 8. L'enfant voit le message de ses parents (sans les choix multiples)
  await p.goto(URL + "/");
  ok(await p.locator("text=Démo Élève 2").count() === 1, "Qui joue ? : les deux enfants apparaissent");
  await p.click("text=Démo Élève >> nth=0"); await p.fill("#code-secret", "1357"); await p.click("text=Entrer");
  await p.waitForSelector("text=nouveau message");
  ok(!(await p.isVisible("text=pas encore envoyé")), "Accueil : aucun rappel d'envoi (tout part automatiquement)");
  await p.click("text=nouveau message"); await p.waitForSelector("text=Messages de mes parents");
  await p.locator("article button").first().click();
  const msg = await p.textContent("main");
  ok(msg.includes("Bravo pour tes efforts") && msg.includes("Ta réponse") && !msg.includes("Choix proposés"), "Messages : l'enfant voit le mot du parent et les commentaires (pas les choix multiples)");
  await capture(p, S, "s8-messages");

  // 8b. L'enfant fait sa révision ; l'autre enfant ne voit pas la matière qui ne lui est pas assignée
  await p.goto(URL + "/accueil/"); await p.waitForSelector("text=Mes révisions");
  await p.click("text=DÉMO Univers social"); await p.click("text=Commencer l'examen");
  await p.waitForSelector("text=1/2");
  await faireLecon(p, 2);
  ok(await p.isVisible("text=Ton score"), "Révisions : l'enfant fait l'examen de révision (correction immédiate, score)");
  await p.goto(lienRevision); await p.waitForSelector("text=Nouvelle révision");
  await p.click("text=Ajouter la révision"); await p.waitForSelector("text=Révision ajoutée");
  ok(true, "Révisions : lien reçu sur l'appareil de l'enfant et ajouté");
  await p.click("text=Démo Élève 2"); await p.fill("#code-secret", "9753"); await p.click("text=Entrer"); await p.waitForSelector("text=Mes matières");
  const accueil2 = await p.textContent("main");
  ok(accueil2.includes("DÉMO Sciences") && !accueil2.includes("DÉMO Univers social"), "Révisions : visibles seulement pour les enfants assignés");
  await p.goto(URL + "/"); await p.click("text=Démo Élève >> nth=0"); await p.fill("#code-secret", "1357"); await p.click("text=Entrer"); await p.waitForSelector("text=Mes matières");

  // 9. L'enfant change son code
  await p.goto(URL + "/accueil/"); await p.click("text=Changer mon code secret");
  await p.fill('[aria-label="Mon code actuel"]', "1357"); await p.fill('[aria-label="Mon nouveau code"]', "8642"); await p.click("button:has-text('Changer mon code')");
  ok(await p.isVisible("text=Retiens bien ton nouveau code"), "L'enfant change son code");
  await p.goto(URL + "/"); await p.click("text=Démo Élève >> nth=0"); await p.fill("#code-secret", "8642"); await p.click("text=Entrer");
  await p.waitForSelector("text=Mes matières");
  ok(true, "Le nouveau code de l'enfant fonctionne");

  // 10. Ordinateur d'un parent : la lecture arrive toute seule avec sa correction, puis commentaires renvoyés par lien
  const ctx2 = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, permissions: ["clipboard-read", "clipboard-write"] });
  await brancherBoite(ctx2);
  const p2 = await ctx2.newPage();
  await p2.goto(lienParent); await p2.waitForSelector("text=Bienvenue dans la famille");
  await p2.click("text=Rejoindre la famille"); await p2.waitForSelector("#code");
  await p2.fill("#code", "2468"); await p2.click("text=Ouvrir"); await p2.waitForSelector("text=/Vérifié à/");
  const det2 = p2.locator("details", { hasText: "Compréhension de texte" }).first();
  await det2.locator("summary").first().click();
  ok((await det2.textContent()).includes("Réponse donnée"), "Ordinateur d'un parent : la lecture faite ailleurs est arrivée avec sa correction");
  await capture(p2, S, "s9-fiche-ordi");
  await det2.locator("button", { hasText: "Envoyer à" }).first().click();
  await p2.waitForSelector("text=Lien copié");
  const lienRetour = await p2.evaluate(() => navigator.clipboard.readText());
  await p.goto(lienRetour); await p.waitForSelector("text=Nouveau message reçu");
  ok(true, "Commentaires envoyés par lien : reçus sur l'appareil de l'enfant");
  // Les deux appareils de parents affichent le même numéro de famille (ils sont reliés)
  const numero = async (page) => (await page.textContent("main")).match(/Famille n° (\w{4})/)?.[1];
  const n2 = await numero(p2);
  await p.goto(URL + "/parents/"); await p.fill("#code", "2468"); await p.click("text=Ouvrir"); await p.waitForSelector("text=/Famille n°/");
  ok(n2 && n2 === (await numero(p)), `Espace parents : même numéro de famille sur les deux appareils (${n2})`);
  // Espace parents → Joueurs : ouvrir directement le profil d'un enfant (sans son code)
  await p2.click("text=🎒 Joueurs"); await p2.locator("li", { hasText: "Démo Élève 2" }).locator("text=Ouvrir son profil").click();
  await p2.waitForSelector("text=Mes matières");
  ok((await p2.textContent("main")).includes("Salut Démo Élève 2"), "Espace parents → Joueurs : le parent ouvre le profil d'un enfant sans son code");

  await b.close();
  console.log(out.filter((l) => l.startsWith("[OK]")).length + "/" + out.length + " réussis");
  process.exit(out.every((l) => l.startsWith("[OK]")) ? 0 : 1);
})().catch((e) => { console.error("ERREUR", e.message); console.log(out.join("\n")); process.exit(1); });
