# Journal des étapes

## Phase 0 — Préparation

### Étape 1 : dépôt GitHub — ✅ 2026-11-24
- Compte GitHub créé, dépôt privé `abrmed/KidsScool` créé.
- Claude relié au dépôt. Testé : récupération du dépôt et premier envoi de fichiers.
- Ajout du cahier des charges, des décisions et du fichier CLAUDE.md.

### Étape 2 : squelette de l'application — ✅ 2026-11-24
- Next.js 16 + React 19 + TypeScript + Tailwind CSS 4. Aucune vulnérabilité connue (`npm audit`).
- Page d'accueil temporaire en français, marquée « Version de démonstration ».
- Mode clair et sombre automatiques. Fiche d'installation PWA (`manifest`) et icône.
- Application non indexée par les moteurs de recherche.
- Testé : `npm run lint` OK, `npm run build` OK, affichage vérifié sur ordinateur et iPhone (clair et sombre).
- Pas encore en ligne : rien n'est publié.

### Garde-fous et nom — ✅ 2026-11-24
- Aide-mémoire `docs/mes-comptes.md` (sans mot de passe). Mots de passe rangés dans 1Password.
- L'application s'appelle maintenant **KidsSchool**.

## Phase 1 — Fondations

### Étape 1 : projet Supabase — ✅ 2026-11-24
- Organisation « Famille » (offre Free, sans carte), projet `kidsschool`, région `ca-central-1` (Canada).
- Réglages : Data API activée, accès automatique aux nouvelles tables **désactivé**, RLS automatique **activé**.
- Environnement Claude Code « KidsScool » créé : accès réseau à l'adresse du projet Supabase seulement.
- Testé : le projet répond (refuse poliment les requêtes sans clé, comme prévu).

### Étape 2 : application reliée à Supabase — ✅ 2026-11-24
- Clé publique (`sb_publishable_…`) ajoutée dans `src/lib/supabase/config.ts` (non secrète).
- Bibliothèques `@supabase/supabase-js` et `@supabase/ssr` installées, 0 vulnérabilité.
- Encadré « État des services » sur l'accueil, qui vérifie réellement la connexion à chaque affichage.
- Testé : « Connexion à Supabase : OK ».
- ⚠️ Constaté : l'inscription publique est **ouverte** dans Supabase (n'importe qui pourrait créer un compte). Aucune donnée n'existe encore, mais il faut la fermer avant d'aller plus loin.

### Étape 3 : inscription publique fermée — ✅ 2026-11-24
- Supabase → Authentication → Sign In / Providers → « Allow new users to sign up » désactivé.
- Testé de l'extérieur : réglage `disable_signup: true`, et une tentative d'inscription est refusée (« Signups not allowed for this instance »).
- Les comptes de la famille seront créés uniquement par le parent administrateur.

### Étape 4a : accès sécurisé de Claude à Supabase — ✅ 2026-11-24
- Jeton d'accès limité au projet `kidsschool` (5 permissions, expire après 7 jours), enregistré dans l'environnement « KidsScool » via la fenêtre sécurisée.
- Un premier jeton collé par erreur dans le chat : révocation demandée au parent, jamais utilisé.
- Testé : lecture du projet (statut ACTIVE_HEALTHY, région ca-central-1, PostgreSQL 17) et requête SQL inoffensive OK.

### Étape 4b : tables famille et profils, règles de sécurité — ✅ 2026-11-24
- Migration `familles_profils` : tables `familles` et `profils` (prénom, rôle, niveau scolaire, sans autre donnée personnelle).
- Rôles : `parent_admin` (parent principal), `parent` (parent familial), `enfant`.
- Règles (RLS) : un enfant ne voit que lui-même ; un parent voit sa famille ; seul le parent principal change un rôle ; aucun accès sans connexion ; droits d'accès donnés table par table.
- Migration `proteger_rls_auto_enable` : correction d'une alerte du conseiller sécurité de Supabase.
- Testé (`supabase/tests/securite_familles_profils.sql`) : **13 tests sur 13 réussis**, données DÉMO annulées (0 famille, 0 profil, 0 compte restant).
- Conseiller sécurité Supabase : **0 alerte**. La RLS automatique sur les nouvelles tables fonctionne toujours.

### Étape 5 : comptes de la famille — 🔄 en cours
- Choix : parents = courriel + mot de passe ; enfants = identifiant simple + mot de passe (sans courriel réel).
- Les prénoms ne sont enregistrés que dans Supabase, jamais dans GitHub. Les mots de passe sont tapés par le parent dans Supabase et rangés dans 1Password.
- 5a ✅ Compte du parent principal créé par le parent (confirmé, avec mot de passe). Famille et profil `parent_admin` créés et reliés. Vérifié : en simulant sa connexion, il voit son profil, son rôle et sa famille.
- 5b ✅ Compte Enfant 1 créé par le parent avec l'adresse technique `identifiant@<domaine>.kidsschool.invalid` (valeur dans `DOMAINE_IDENTIFIANTS`) (domaine réservé qui ne peut recevoir aucun courriel). Supabase l'accepte. Profil `enfant` (2e secondaire) relié.
  - Vérifié : en simulant sa connexion, Enfant 1 ne voit que son propre profil. Une connexion avec un mauvais mot de passe est refusée normalement (« Invalid login credentials »), ce qui prouve que l'adresse technique fonctionne pour se connecter.
- 5c ⏸️ Comptes Enfant 2 et Parent 2 : reportés à la demande du parent. On teste d'abord avec Parent 1 + Enfant 1. Même procédure que 5b le moment venu.

### Étape 6 : page de connexion et accueil selon le rôle — ✅ 2026-11-24
- Page « Se connecter » : identifiant (enfant) ou courriel (parent) + mot de passe, bouton « Afficher », message d'erreur unique qui ne révèle pas si un compte existe.
- Le domaine technique des enfants est dans la variable `DOMAINE_IDENTIFIANTS` (fichier `.env.local`, non enregistré dans GitHub). Modèle : `.env.example`.
- Protection (`src/proxy.ts`) : sans connexion, toute page renvoie vers « Se connecter ».
- Accueil parent : famille, membres, « Bientôt disponible », état des services. Accueil élève : son espace seulement.
- Bouton « Se déconnecter ».
- Testé de bout en bout dans un vrai navigateur avec 2 comptes DÉMO temporaires (`tests/connexion.e2e.cjs`) : **9 tests sur 9 réussis**. Les comptes DÉMO ont ensuite été supprimés (il reste 2 comptes, 2 profils, 1 famille : les vrais).

### Étape 6b : nouveau design coloré et ludique — ✅ 2026-11-24
- Demande du parent : l'ancien visuel faisait trop « formulaire d'assurance ».
- Polices rondes (Fredoka pour les titres, Nunito pour le texte), installées dans le projet (aucun appel à Google).
- Page de connexion en dégradé violet-rose, avec des emojis qui flottent et un bouton « C'est parti ! 🚀 ».
- Espace élève : bannière « Salut … ! » avec niveau et série (à 0 pour l'instant), et 4 grandes tuiles colorées (devoirs, entraînement, lecture, badges).
- Espace parent : bannière, cartes de la famille avec avatars colorés, 4 tuiles d'outils, état des services.
- Animations douces, désactivées si l'appareil demande moins d'animations. Mode sombre vérifié.
- Tests de connexion relancés : 9/9. Comptes DÉMO supprimés ensuite.
- Prénoms réels retirés du code (exemple d'identifiant : « alex »).

### (abandonné) phase 1, étape 7 — mettre l'application en ligne (Vercel, gratuit, sans carte) — ⏳ en attente de confirmation


---

## Nouveau départ — site simple style Duolingo (2026-11-25)

### Étape A : construction du site statique — ✅ 2026-11-25
- Retiré : connexion, Supabase, proxy, tests liés aux comptes.
- Écran d'entrée : première fois, un parent crée le **code parent** et ajoute un **joueur** (prénom + avatar, gardés sur l'appareil). Ensuite : « Qui joue ? ».
- Accueil élève : niveau, points, série de jours, 3 matières avec étoiles.
- Chemin par matière (style Duolingo) : unités, 5 niveaux à débloquer, 0 à 3 étoiles, couronne 👑.
- Leçon : 8 questions (choix, réponse à taper, mots à remettre dans l'ordre). Aucune indication juste/faux. À la fin : score, étoiles, points, message d'encouragement.
- Fiche de résultats : « Envoyer ma fiche à un parent » (partage du téléphone ou courriel) et « Copier le lien ».
- Espace parents (code) : résultats détaillés par enfant (réponse donnée, bonne réponse, explication), import de fiche, gestion des joueurs, changement de code, effacement.
- Contenu : maths 5 unités générées (opérations, fractions, proportions, équations, géométrie) ; français 4 unités (homophones, conjugaison, accords, vocabulaire) ; anglais 4 unités (vocabulary, present, past, sentences) ; 80 questions écrites par matière.
- Testé : `npm run verifier` → 104 000 questions tirées, 0 problème ; `tests/parcours.e2e.cjs` → 11/11 dans un vrai navigateur (dont « l'élève ne voit aucune correction » et « fiche ouverte sur un autre appareil »).

### Étape B : code secret par enfant — ✅ 2026-11-25
- À l'ajout d'un joueur, le parent choisit son code secret. « Qui joue ? » → l'enfant tape son code.
- Espace parents → Joueurs : « Changer son code ».
- Testé : 13/13 (dont mauvais code enfant refusé, bon code accepté).

### Étape C : mise en ligne sur GitHub Pages — ✅ 2026-11-25
- Historique du dépôt remplacé par une seule version propre (sans prénoms, sans infos Supabase, sans domaine d'école).
- Publication automatique : `.github/workflows/pages.yml` (vérification des questions, construction avec `NEXT_PUBLIC_BASE_PATH=/KidsScool`, déploiement).
- Testé dans le sous-dossier `/KidsScool/` : 13/13.
- Le parent a rendu le dépôt public, puis activé Pages (Source : GitHub Actions).
- ✅ En ligne : **https://abrmed.github.io/KidsScool/**. Testé sur le vrai site : 13/13 (`SITE_URL=https://abrmed.github.io/KidsScool node tests/parcours.e2e.cjs`).

### Étape D : lecture et roman en français — ✅ 2026-11-25
- Demande du parent : la compréhension de texte et les romans sont le point faible des enfants.
- Nouvelle unité « Compréhension de texte » : 5 textes originaux de plus en plus longs (≈220 → ≈720 mots) : récit, texte informatif, récit, texte argumentatif, récit long.
- Nouvelle unité « Roman : Le secret du phare » : mini-roman original en 5 chapitres (un par niveau, ≈320 → ≈650 mots).
- 10 questions par texte (8 tirées par leçon) : repérage, inférence, vocabulaire en contexte, personnages et motivations, chronologie (événements à remettre dans l'ordre), figures de style, idée principale, thème, type de texte.
- Le texte reste affiché pendant les questions (paragraphes numérotés, bouton Relire/Réduire). Les parents voient aussi le texte dans la correction.
- Testé : 120 000 questions tirées, 0 problème ; navigateur 14/14.

### Étape E : réponses rédigées, dictée, commentaires, codes — ✅ 2026-11-25
- Chaque texte et chaque chapitre a 2 questions à réponse rédigée (toujours incluses dans la leçon), avec idées attendues, commentaires et réponse modèle (`src/contenu/redactions.ts`).
- Nouvelle unité « Dictée » : 30 phrases originales sur 5 niveaux, 5 phrases par leçon, lues par la voix de l'appareil (normale ou lente) ou par un parent (avec son code). Correction mot à mot : accents, accords, mots manquants ou en trop, majuscule, point, conseils par mot difficile.
- Espace parents : réponse modèle, commentaires, note ajustable (0, ½, 1), mot du parent, « Montrer à l'enfant » (sur l'appareil) ou « Envoyer à l'enfant (lien) ».
- Côté enfant : bandeau « nouveau message », page « Messages de mes parents » (réponses écrites et dictées seulement), « Changer mon code secret ».
- Limite connue : la correction automatique des réponses rédigées repère des mots-clés ; elle peut être trop sévère ou trop généreuse. Le parent ajuste la note avant de montrer.
- Testé : 125 000 questions + 8 cas de correction, 0 problème ; navigateur 24/24.

### Étape F : installation, impression, problèmes, verbes irréguliers — ✅ 2026-11-25
- Problème signalé : le fils, sur son téléphone, tombait sur la création du code parent (chaque appareil est indépendant).
- Écran d'accueil d'un appareil neuf : « Je suis un élève » (demande ton lien) / « Je suis un parent ».
- Espace parents → Joueurs → « 📲 Lien d'installation » : l'enfant ouvre le lien, son profil et le code parent s'installent ; il entre avec son code.
- Espace parents → « 🖨️ Imprimer » : feuille d'exercices (texte, cases, lignes d'écriture) et corrigé, pour toutes les unités ; dictée : phrases à lire dans le corrigé.
- Maths : unité « Résolution de problèmes » en premier (argent, taxes, recettes, vitesse, équations en contexte, volumes, moyenne, disque, échelle, probabilités, débit), démarche détaillée pour les parents. Opérations : niveaux décalés vers le haut + défi avec exposants.
- Anglais : unité « Irregular verbs » en premier (65 verbes) : past simple, participe passé, sens, phrases, pièges « -ed », « didn't + base », present perfect, les 3 formes.
- Testé : 141 000 questions + cas de correction, 0 problème ; navigateur 31/31.

### Étape G : invitation de l'autre parent — ✅ 2026-11-25
- Problème signalé : la conjointe a dû créer un nouveau code et un nouveau joueur (son appareil ne connaissait pas la famille).
- Espace parents → Joueurs → « 📨 Inviter l'autre parent » : lien qui installe le même code parent et tous les joueurs ; case « effacer ce qui a été créé en double » cochée par défaut ; ouverture directe de l'Espace parents.
- Les liens fonctionnent aussi si le site est déjà ouvert dans l'onglet.
- Testé : navigateur 34/34 (dont le scénario exact : code et joueur en double, puis invitation).

### Étape H : correction immédiate — ✅ 2026-11-25
- Après « Valider » : « Bravo ! » ou « Pas tout à fait… », bonne réponse, explication ; bonnes et mauvaises réponses colorées dans les choix ; commentaires et exemple de bonne réponse pour les réponses écrites et la dictée ; bouton « Continuer ».
- Testé : navigateur 35/35 (dont « chaque réponse est validée avec une explication »).
- Envoi des résultats : voir étape I.

### Étape I : envoi de la fiche à la fin de chaque module — ✅ 2026-11-25
- Choix du parent : option 2 (sans courriel ni service).
- La fiche est préparée dès la correction de la dernière question ; le bouton « Voir mon score et l'envoyer » ouvre la fenêtre de partage du téléphone avec la fiche. Écran de fin : « ✅ Ta fiche est partie chez tes parents ! », ou bouton de secours si l'envoi a été annulé.
- Testé : navigateur 37/37 (fenêtre de partage simulée).

### Étape J : situations-problèmes avec démarche — ✅ 2026-11-30
- Nouvelle unité « Situations-problèmes » (🏆, en premier en maths), 4 problèmes par leçon : collecte de fonds, peinture, gardiennage (N1) ; meilleur achat, rabais + TPS/TVQ, sortie en minibus (N2) ; mise en équation : billets, âges, jardin, gyms (N3) ; clôture circulaire, emballage, pizzas, patio (N4) ; moyenne pondérée, échelle + vitesse, deux dés, recette + achats (N5).
- Zone « ✏️ Ta démarche » obligatoire, puis « 🎯 Ta réponse finale » ; « Solution complète » étape par étape après validation ; démarche visible dans l'Espace parents et sur les feuilles imprimées (7 lignes).
- Testé : 145 000 questions, 0 problème ; navigateur 39/39.

### Étape K : catalogue de lecture, textes longs, annotation — ✅ 2026-11-30
- Problème signalé : à l'impression, un seul texte par niveau, sans aperçu de son contenu.
- Espace parents → Imprimer → Compréhension de texte / Roman : catalogue filtrable par niveau (résumé, genre, nombre de mots, ≈ pages, liste des exercices) ; la feuille contient toutes les questions du texte choisi + marge « Mes notes » et consignes d'annotation.
- 4 nouveaux textes originaux : « Les aurores boréales » (N2, informatif), « La finale de robotique » (N3, récit), « Pourquoi les ados ont-ils tant de mal à se lever ? » (N4, explicatif, ≈ 2 pages), « La lettre de 1918 » (N5, récit historique, ≈ 2 pages) — 10 questions + 2 réponses écrites chacun.
- Le nombre de mots est maintenant calculé automatiquement (les anciennes indications « environ N mots » étaient surestimées et ont été retirées).
- Annotation dans l'application : bouton « 🖍️ Annoter le texte », surligneur (jaune important, vert personnages/indices, rose mots difficiles, gomme), « ✏️ Note » par paragraphe, consigne selon le niveau ; annotations gardées pendant toute la leçon, enregistrées avec le résultat et visibles dans l'Espace parents (et dans la fiche envoyée).
- Testé : 145 000 questions, 0 problème ; navigateur 43/43.

### Étape L : textes longs et défi concentration — ✅ 2026-11-30
- 3 nouveaux textes originaux longs : « L'affaire du trophée disparu » (N3, enquête, 736 mots), « Le Saint-Laurent, un fleuve qui respire » (N4, informatif, 869 mots), « La nuit sur le mont Albert » (N5, nouvelle, 1 217 mots) — 10 questions + 2 réponses écrites chacun.
- Redistribution : longueurs par niveau N1 201 · N2 277-331 · N3 343-736 · N4 494-869 · N5 645-1 217 mots.
- Défi concentration (N3+) : phase de lecture avant les questions, chronomètre, temps conseillé, bouton actif après 40 % du temps conseillé, annotation possible ; temps de lecture visible pour les parents ; +5 points.
- Défi mémoire (N5) : questions sans le texte, +15 points.
- Testé : 145 000 questions, 0 problème ; navigateur 46/46.
- Alloprof : impossible d'intégrer leurs livres et romans (droit d'auteur). Alternatives proposées : liens, classiques du domaine public, « mon propre livre ».

### Étape M : matières de révision créées par les parents — ✅ 2026-12-02
- Espace parents → « 📚 Révisions » : créer une matière (nom, icône), choisir les enfants qui la voient, créer/modifier/supprimer des examens (choix multiple, vrai ou faux, réponse courte, réponse écrite avec idées attendues), fiche de révision facultative.
- Examen préparé par Claude à partir des photos du cahier : le parent envoie les photos dans la conversation, Claude écrit l'examen (JSON hors du dépôt, dossier `revisions-privees/` ignoré par Git), puis `npx tsx scripts/creer-revision.ts <fichier.json>` donne un lien `…/#revision=…` à coller dans « Importer » (ou à ouvrir).
- « 📲 Envoyer cette matière aux appareils des enfants » : lien `…/#revision=…` ; l'enfant l'ouvre, touche « Ajouter la révision ».
- Côté enfant : section « 📚 Mes révisions » (seulement les matières qui lui sont assignées), fiche de révision, examen avec correction immédiate, score et fiche envoyée aux parents comme les autres modules.
- Testé : 145 000 questions, 0 problème ; navigateur 51/51.

### Étape N : 3 niveaux — ✅ 2026-12-02
- Chemin de chaque unité : Facile → Intermédiaire → Difficile (plus de Débutant), noms sans numéro ; impression et Espace parents suivent les mêmes noms.
- Difficile mélange les anciens contenus Avancé et Défi ; Défi concentration dès Intermédiaire, Défi mémoire au niveau Difficile.
- La progression déjà faite aux niveaux Facile et Intermédiaire est gardée ; les étoiles des anciens niveaux Débutant et Défi ne comptent plus.
- Testé : 145 000 questions (5 niveaux de contenu), 0 problème ; navigateur 51/51.

### Étape O : scanner le cahier avec le téléphone — ✅ 2026-12-02
- Espace parents → Révisions → « 📥 Ajouter un examen » : **📷 Scanner le cahier** ou **🔗 Coller un lien**.
- Scanner : choisir la matière et la langue (français/anglais), « Photographier la page » (caméra) ou « Choisir des photos » ; le texte est lu dans le téléphone (aucun envoi), affiché pour correction ; « ✨ Créer l'examen » propose jusqu'à 10 questions et une fiche de révision ; le parent vérifie, corrige, retire, puis enregistre.
- Fichiers de lecture (≈ 15 Mo, chargés seulement quand on scanne) copiés dans `public/ocr/` à chaque construction du site.
- Testé : 145 000 questions, 0 problème ; navigateur 54/54 (photo DÉMO imprimée lue correctement). Non testé : la caméra d'un vrai téléphone et l'écriture à la main.

### Étape P : onglets de l'Espace parents sans barre de défilement — ✅ 2026-12-02
- Les 6 onglets tiennent sur 2 lignes de 3 au téléphone (1 ligne à l'ordinateur), texte un peu plus petit ; « Importer une fiche » devient « 📥 Importer ».
- Testé : iPhone SE et iPhone 13 (aucun défilement, aucun nom coupé) ; navigateur 54/54.

### Étape Q : rappel d'envoi des résultats — ✅ 2026-12-02
- Fin de module : si la fenêtre d'envoi a été fermée sans envoyer (ou n'existe pas sur l'appareil), une fenêtre « 📨 Envoie tes résultats à tes parents ! » s'ouvre par-dessus le score (Envoyer à mes parents · Plus tard).
- Accueil de l'enfant : bandeau orange « Tu as N résultats pas encore envoyés à tes parents » + « Envoyer maintenant » (un seul message avec un lien par fiche). Seuls les modules faits à partir d'aujourd'hui sont suivis.
- Test rendu fiable : au niveau Facile, la première situation-problème peut être à choix multiple (le test recharge jusqu'à une question avec démarche).
- Testé : navigateur 59/59 (4 fois de suite) ; envoi réussi, envoi annulé puis envoyé depuis le rappel, rappel sur l'accueil.

### Étape R : résultats envoyés tout seuls à l'Espace parents — ✅ en ligne 2026-12-02 (reste : liens renvoyés aux appareils)
- Fin de module : le résultat part tout seul (aucun bouton, aucune fenêtre) ; l'enfant voit « ✅ Tes réponses sont arrivées chez tes parents ! » ou, sans Internet, « ⏳ … partiront toutes seules » (renvoi automatique depuis l'accueil).
- Espace parents → Résultats : « 🔄 Les résultats des enfants arrivent tout seuls. Vérifié à … · N nouveaux résultats reçus » (à l'ouverture, chaque minute, au retour sur la page).
- Sécurité : résultats chiffrés dans l'appareil (AES-GCM) avec le jeton de famille ; la base ne voit qu'une empreinte et du texte illisible ; table fermée, deux fonctions seulement (`deposer`, `lire`).
- À faire par le parent : (1) préparer la base avec `supabase/kidsschool.sql` ; (2) donner l'adresse du projet et la clé publishable ; (3) renvoyer une fois les liens d'installation aux enfants et l'invitation à l'autre parent (pour leur donner le jeton de famille).
- Base préparée par le parent (`supabase/kidsschool.sql`) ; site branché (projet baxwiciijopstxcqbwbh, clé publishable dans le workflow). Vrai test sur le site en ligne avec une famille DÉMO : module fait sur un téléphone → reçu tout seul sur un autre appareil ; contenu illisible dans la base ; lecture directe de la table refusée.
- Testé avec une boîte simulée : navigateur 59/59 (envoi sans bouton, sans Internet puis retour d'Internet, autre parent et ordinateur qui reçoivent les résultats, contenu illisible dans la boîte).

### Étape S : ménage dans Supabase — ✅ 2026-12-02
- Le parent a supprimé les anciens comptes (Authentication → Users), les anciennes tables `familles` et `profils`, et les 2 lignes DÉMO de test. Reste : la table `depots`.
- Vérifié : la boîte répond toujours ; l'ancienne table n'existe plus. Appareils de la famille reliés (liens renvoyés), envoi automatique confirmé par le parent.

### Étape T : 4 nouveaux textes originaux — ✅ 2026-12-02
- Choix du parent pour remplacer Alloprof : classiques libres, plus de textes originaux, livre lu à l'école (une étape à la fois ; commencé par les textes originaux).
- `src/contenu/lecture4.ts` : « Biscuit, le chien qui ne voulait pas sortir » (Facile, récit, 479 mots), « Le sirop d'érable : de l'arbre à la table » (Intermédiaire, informatif, 750 mots), « Lettre ouverte : faut-il abolir les devoirs ? » (Difficile, argumentatif, 743 mots), « La radio de grand-papa Rosaire » (Difficile, nouvelle, 1 062 mots) — 10 questions + 2 réponses écrites chacun, dans le catalogue d'impression.
- Testé : 145 000 questions, 0 problème ; navigateur 59/59.

### Étape U : Grands classiques (domaine public) — ✅ publié et confirmé 2026-12-02
- Français → « 📜 Grands classiques » : Facile = trois fables de La Fontaine (vers par vers) ; Intermédiaire = La chèvre de monsieur Seguin (Daudet) ; Difficile = La Parure (Maupassant). Textes intégraux de Wikisource, 10 questions + 2 réponses écrites originales par texte, dans le catalogue d'impression.
- Testé : navigateur 60/60.

### Étape V : parcours de Français sans fin et adaptatif — ✅ publié 2026-12-02, ⏳ à confirmer par le parent
- Première version (12 étapes fixes) refusée par le parent : « je veux que ce soit d'une façon continue ».
- Français → « 🧭 Mon parcours » : étapes sans fin ; chacune contient les 6 activités (lecture, dictée, homophones, conjugaison, accords, vocabulaire), une à la fois.
- Difficulté de 1 à 5 (départ 2) : 80 % et plus à une étape → la suivante monte ; moins de 50 % → elle descend ; sinon elle reste. Bilan affiché à la fin de chaque étape.
- Lecture : roman dans l'ordre des chapitres, textes de compréhension et grands classiques, en rotation, le plus proche du niveau.
- Testé : 153 000 questions + 60 étapes simulées, 0 problème ; navigateur 70/70 (étape 1 complète, bilan, étape 2).

### Étape W : parcours sans fin en anglais et en maths, questions jamais répétées, bouton Valider — ✅ publié 2026-12-02, ⏳ à confirmer par le parent
- Parcours français confirmé par le parent (« oui ça fonctionne »).
- Anglais (5 thèmes) et Maths (7 thèmes) : même parcours sans fin et adaptatif.
- Nouveaux générateurs : conjugaison (48 verbes, 5 temps), accords, homophones (90 phrases), synonymes/contraires, dictées construites ; anglais : present, past, vocabulaire par thème et faux amis, phrases à ordonner. Les questions déjà vues dans le parcours sont évitées.
- Bouton Valider/Continuer juste sous les réponses.
- Testé : 153 000 questions + simulations du parcours, 0 problème ; navigateur 73/73.

### Étape X : parcours au visuel Duolingo — ✅ publié 2026-12-02, ⏳ à confirmer par le parent
- Le parent n'aimait pas la liste de cartes : retour aux grosses bulles rondes en zigzag (une par activité), bannière de couleur par étape (difficulté, message), « À toi ! » sur l'activité à faire.
- Testé : navigateur 73/73.

### Étape Y : clavier normal pour les réponses — ✅ publié 2026-12-03, ⏳ à confirmer par le parent
- En maths, le clavier numérique du téléphone n'avait pas le signe −. Le champ de réponse utilise maintenant le clavier normal ; « -5 », « − 5 » et « –5 » sont acceptés.
- Testé : vérificateur 0 problème ; navigateur 74/74.

### Étape Z : correction des Révisions (rien n'arrivait chez les enfants) — ✅ publié 2026-12-14, ⏳ à confirmer par le parent
- Problème signalé : matière créée, pages scannées, lien envoyé… et rien chez les enfants.
- Causes trouvées : (1) l'examen scanné n'était gardé qu'après « Enregistrer » tout en bas (facile à manquer) ; (2) une matière sans examen est cachée aux enfants ; (3) le scanner était sous la liste, pas dans la matière, et proposait par défaut la première matière ; (4) photos de téléphone très lourdes (lecture lente, page qui peut se fermer) ; (5) sur iPhone, l'icône d'écran d'accueil ne partage pas sa mémoire avec Safari, où le lien s'ouvre ; (6) profil d'enfant créé à part sur son appareil (autre identifiant).
- Corrections : scanner dans la matière ; examen scanné gardé tout de suite, marqué « à vérifier » et caché aux enfants jusqu'à « Enregistrer » (bouton aussi en haut) ; photos réduites avant lecture ; étapes de chargement affichées ; les révisions partent **toutes seules** par la boîte chiffrée (comme les résultats) et l'enfant est retrouvé par identifiant ou prénom ; le lien reste en secours.
- Testé : vérificateur 0 problème ; navigateur 78/78 (scan dans la matière, examen gardé, arrivée automatique sur un appareil neuf, matière non assignée invisible).

### Étape AA : le parent ouvre le profil d'un enfant — ✅ publié 2026-12-14, ⏳ à confirmer par le parent
- Demande : les enfants ont changé leur code, le parent ne pouvait plus voir leur profil.
- « Qui joue ? » → toucher l'enfant → « 🔒 Je suis un parent » → code parent : ouvre son profil, et permet de lui donner un nouveau code. Espace parents → Joueurs → « 👀 Ouvrir son profil ».
- Testé : navigateur 81/81.

### Étape AB : révisions plus longues et plus exigeantes — ✅ publié 2026-12-14, ⏳ à confirmer par le parent
- Accès parent confirmé (« ça fonctionne »). Demande : 10 questions, c'est trop peu pour réviser.
- Choix du parent : **grande banque** + **questions « de prof » préparées par Claude** à partir des photos qu'il enverra (examen JSON dans `revisions-privees/`, lien d'import).
- Le scan crée maintenant toutes les questions possibles (ex. 8 phrases → 80 questions) ; chaque séance en tire 25 (réglable), celles jamais vues d'abord, une par phrase. Liste compacte pour la relecture du parent.
- Testé : navigateur 82/82.

### Étape AC : programme de révision progressif — ✅ publié 2026-12-14, ⏳ à confirmer par le parent
- Demande : retirer « examen préparé par Claude » et l'onglet Importer ; seulement : ajouter une matière, scanner le cahier d'exercices, obtenir un programme de révision dont la difficulté monte.
- Chaque scan crée 5 étapes : Découverte (vrai/faux), Choix, Avec indice (1re lettre + nombre de lettres), Sans indice, Examen final. Étape suivante ouverte à 80 %. Barre de progression, « À toi ! », cadenas.
- Testé : navigateur 83/83 (étapes 1 et 2 réussies → étape 3 ouverte avec indice, étape 4 encore fermée).

### Étape AD : scan qui donnait des caractères incompréhensibles — ✅ publié 2026-12-16, ⏳ à confirmer par le parent
- Problème signalé : après le scan, le texte était du charabia.
- Cause reproduite avec des photos DÉMO : une photo **couchée** (téléphone tenu en paysage, ou sens de la photo ignoré par le navigateur) ou **à l'envers** donne exactement ce charabia (confiance 35-40 au lieu de 94).
- Corrections : photo ouverte en respectant son sens ; si la confiance est basse, la photo est tournée automatiquement et le meilleur sens est gardé ; lignes mal lues (écriture à la main, taches) retirées ; message clair si la photo est illisible.
- Testé : photos DÉMO droite, couchée, à l'envers, sombre et floue → texte correct ; photo très floue → message « illisible » ; navigateur 83/83.

### Étape AE : savoir si un appareil est relié à la famille — ✅ publié 2026-12-16, ⏳ à confirmer par le parent
- Signalé : la révision créée sur le téléphone n'apparaît pas dans le profil de l'enfant ouvert sur l'ordinateur.
- Cause la plus probable : l'ordinateur n'est pas relié à la même famille (configuré à part), donc rien n'y arrive.
- Ajout : « 🏠 Famille n° XXXX » dans l'Espace parents (même numéro = appareils reliés) ; avertissement si l'appareil n'est pas relié.
- Testé : navigateur 84/84 + avertissement vérifié.

### Étape AF : plus jamais de questions en charabia — ✅ publié 2026-12-16, ⏳ à confirmer par le parent
- Signalé (capture) : examen de sciences du 14 décembre avec des phrases incompréhensibles (« SAJarn j 221 04 … CT;; »).
- Causes : scan fait avant la correction du 16 décembre ; liste à puces lue comme « e » et collée en une seule phrase.
- Corrections : puces et numéros séparés ; filtre « phrase lisible » (au plus un mot douteux) à la création ; les anciens examens écartent aussi ces questions quand l'enfant joue.
- Testé : vérificateur 0 problème (cas de la capture inclus) ; navigateur 84/84.

### Étape AG : consignes d'exercices exclues des révisions — ✅ publié 2026-12-16, ⏳ à confirmer par le parent
- Signalé (capture, sciences du 14 décembre) : « q À l'aide de crayons de couleur différents, identifie les 1 différentes parties sur l'image suivante: eu. » posée en vrai ou faux ; demande d'exclure ce qui vient des exercices des pages imprimées.
- Cause : la consigne d'exercice était prise pour une notion du cours (et la case à cocher lue « q »).
- Corrections : `phraseConsigne` écarte les phrases d'exercices (verbe de consigne en début de phrase ou de proposition : identifie, explique, complète, réponds…, question finissant par « ? », « ci-dessous », « l'image suivante : »…) ; cases à cocher (q, ❑, □) traitées comme des puces ; les anciens examens écartent aussi ces questions quand l'enfant joue.
- Testé : vérificateur 0 problème (cas de la capture inclus) ; navigateur 84/84.

### Prochaines étapes — ⏳ en attente de confirmation
1. Supprimer l'ancien jeton d'accès Supabase « KidsSchool – Claude » (expiré, plus utilisé) : supabase.com → Account preferences → Access Tokens → Revoke.
2. (fait) Mise en ligne sur GitHub Pages. (fait) Anciens comptes et tables Supabase supprimés.
3. Lecture (choix du parent) : (fait) textes originaux ; à faire : extraits de classiques libres de droits (accès réseau à Wikisource/Gutenberg à autoriser), « livre lu à l'école » (questionnaire à partir des photos d'un chapitre).
4. Alléger les documents publics (retirer le contexte familial), si le parent est d'accord.
