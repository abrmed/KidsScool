# KidsSchool (dépôt GitHub : KidsScool)

Site web familial **simple et statique**, style Duolingo : anglais, français et mathématiques pour la 2e secondaire (Québec).
Depuis le 2026-11-25 : **aucun compte, aucune connexion** (ni courriel, ni Classroom, ni IA). Depuis le 2026-12-02, une seule exception validée par le parent : une **boîte de dépôt Supabase** (projet `kidsschool`, Canada) qui reçoit les résultats des enfants **chiffrés dans l'appareil**, pour qu'ils arrivent tout seuls dans l'Espace parents (`src/lib/synchro.ts`, `supabase/kidsschool.sql`).

## À lire au début de chaque session
- `docs/decisions.md` : choix validés (dont le changement de cap du 2026-11-25). Ne pas les remettre en question sans raison.
- `docs/journal.md` : où en est le projet. Le mettre à jour à la fin de chaque étape.
- `docs/mes-comptes.md` : aide-mémoire des plateformes (sans aucun mot de passe).
- `docs/cahier-des-charges.md` : cahier des charges d'origine. Les parties « comptes, Classroom, courriel, synchronisation, IA » sont abandonnées ; les règles pédagogiques restent valables.

## Façon de travailler avec le parent (non-développeur)
- Toujours répondre en **français**, simplement, en tutoyant.
- **Une seule étape de configuration à la fois.** Attendre sa confirmation explicite avant la suivante.
- Pour toute action de sa part : dire précisément où cliquer, quoi saisir et comment vérifier.
- Ne jamais déclarer une fonction opérationnelle sans l'avoir réellement testée.
- Jamais de configuration externe, de frais, de publication ou de connexion de compte sans son accord.
- Les données fictives doivent toujours être clairement marquées « DÉMO ».
- Terminer chaque étape par : ce qui a été fait, ce qu'il doit vérifier, les problèmes éventuels, et la question « Est-ce que cette étape fonctionne chez toi ? Puis-je passer à la suivante ? »

## Règles du produit
- **Correction immédiate** (demande du parent, 2026-11-25) : après chaque réponse, l'enfant voit si c'est juste, la bonne réponse et l'explication (« Pourquoi ? »), puis « Continuer ». À la fin : score, étoiles, points.
- Réponses rédigées et dictée : commentaires automatiques (idées attendues, explication des fautes). Le **parent** les lit d'abord, peut ajuster la note (0, ½, 1) et ajouter un mot, puis les **montre à l'enfant** (« Messages de mes parents »), sur l'appareil ou par lien `…/messages/#retour=…`. Les messages des parents portent sur les réponses écrites et la dictée.
- Les corrections détaillées sont dans l'**Espace parents**, protégé par un code parent (empreinte SHA-256 salée, stockée sur l'appareil).
- Chaque enfant a son **profil** et son **code secret** (choisi par un parent, réinitialisable dans l'Espace parents). Les parents partagent **un seul code parent**.
- Appareil d'un enfant : le parent envoie un **lien d'installation** (`…/#installer=…`, Espace parents → Joueurs) qui installe le profil et le code parent ; l'enfant ne voit jamais l'écran de création du code parent.
- Autre parent : « 📨 Inviter l'autre parent » (Espace parents → Joueurs) envoie un lien `…/#installer=…` (pour = parent) avec le même code parent et tous les joueurs ; option (par défaut) d'effacer ce qui a été créé en double sur son appareil.
- **Envoi automatique** (2026-12-02) : à la fin d'un module, le résultat est chiffré (AES-GCM, clé tirée du **jeton de famille** `famille`) et déposé dans la boîte ; l'Espace parents le récupère à l'ouverture, chaque minute et au retour sur la page. Le jeton est créé avec le code parent et voyage dans les liens d'installation et d'invitation. Sans Internet : dépôt plus tard (accueil, événement `online`). Aucune fenêtre d'envoi ni rappel quand la synchronisation est active. Configuration : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_CLE` (clé publishable, publique par conception) dans `.github/workflows/pages.yml`.
- Ancien mécanisme (appareil sans jeton ou site non configuré) : en touchant « Voir mon score et l'envoyer », la fenêtre de partage du téléphone s'ouvre **automatiquement** avec la fiche (option 2 choisie par le parent : pas de courriel, pas de service ; un site ne peut pas envoyer un texto seul, l'enfant confirme « Envoyer »). Si la fiche n'est pas partie (annulé ou impossible) : **fenêtre de rappel** « Envoie tes résultats à tes parents ! » (bouton Envoyer, « Plus tard ») ; les fiches non envoyées (`envoi: "attente"`) sont rappelées sur l'accueil de l'enfant, avec « Envoyer maintenant » qui les envoie toutes en un seul message.
- Deux moyens pour les parents : consulter l'appareil de l'enfant, ou ouvrir la **fiche de résultats** (lien `…/parents/#fiche=…` compressé, envoyé par l'enfant).
- Lecture : l'élève peut **annoter** le texte (🖍️ surligner des mots en 3 couleurs, notes en marge) selon des consignes par niveau (`CONSIGNES_ANNOTATION`) ; les annotations sont dans le résultat et visibles des parents. Impression : **catalogue de lecture** (résumé, mots, pages, exercices) et marge d'annotation.
- Lecture Intermédiaire et Difficile : **Défi concentration** (lire tout le texte d'abord, chronomètre, temps minimum = 40 % du temps conseillé à 150 mots/min ; en test, `window.__KIDSSCHOOL_TEST`) ; Difficile : **Défi mémoire** facultatif (questions sans le texte, +15 points). Les textes allongent d'un niveau à l'autre.
- **Révisions** (Espace parents → 📚 Révisions) : matières et examens créés par les parents, visibles seulement des enfants assignés, envoyés par lien `…/#revision=…`. Ajouter un examen : **📷 Scanner le cahier** (photo → texte lu dans le navigateur par Tesseract, fichiers copiés dans `public/ocr/` par `scripts/copier-ocr.mjs` ; examen automatique sans IA dans `src/lib/examenAuto.ts`, toujours vérifié par le parent) ou **🔗 Coller un lien**. Pour un cahier photographié envoyé à Claude : écrire l'examen en JSON dans `revisions-privees/` (ignoré par Git, **jamais** dans le dépôt) puis `npx tsx scripts/creer-revision.ts <fichier.json>` donne le lien d'import (modèle : `tests/revision-demo.json`).
- **Parcours SANS FIN et ADAPTATIF dans les 3 matières** (2026-12-02, `src/contenu/parcours.ts`, `src/lib/parcours.ts`, config `parcours` de chaque matière) : chaque étape contient **tous les thèmes** de la matière, un à la fois, avec « ➡️ Activité suivante » (Français : lecture + dictée, homophones, conjugaison, accords, vocabulaire ; Anglais : les 5 thèmes ; Maths : les 7 thèmes). Difficulté = contenu 1 à 5 (départ 2) ; l'étape suivante **monte** si la réussite ≥ 80 %, **descend** sous 50 %, sinon reste. Lecture : rotation roman (chapitres dans l'ordre) / compréhension / grand classique / compréhension, texte proche du niveau jamais lu d'abord. **Jamais les mêmes questions d'une étape à l'autre** : les questions déjà vues dans le parcours (résultats de l'enfant) sont évitées ; les thèmes de français et d'anglais sont des unités **mixtes** (banque écrite à la main + générateurs `gen-francais.ts`, `gen-anglais.ts`). Étapes stockées dans `Donnees.parcours[profil][matière]`. Unités séparées dans « 🎯 Entraînement libre ». **Visuel style Duolingo** (demande du parent) : bannière de couleur par étape + grosses bulles rondes en zigzag, « À toi ! » sur l'activité à faire ; 2 dernières étapes visibles, les plus anciennes repliées.
- Écran de question : le bouton **Valider / Continuer** est juste sous la zone de réponse (pas collé en bas de l'écran). Champ de réponse : **clavier normal** du téléphone (`inputMode="text"`), même en maths, pour avoir le signe − (demande du parent, 2026-12-03).
- **Pas de contenu d'Alloprof ni de romans protégés** dans le site (droit d'auteur) : seulement des textes originaux, des liens, ou le **domaine public** (unité Français « 📜 Grands classiques », `src/contenu/classiques.ts` : textes copiés de Wikisource, auteur et « domaine public » indiqués dans le genre ; questions originales ; un seul texte par niveau, Difficile = contenu 4).
- Exercices **originaux** (pas de copie d'Alloprof). **3 niveaux** (2026-12-02) : Facile, Intermédiaire, Difficile (`NIVEAUX = [2, 3, 4]` ; Difficile tire le contenu 4 ou 5 ; le contenu 1 ne sert plus qu'au chapitre 1 du roman et à l'impression).
- Ne jamais écrire les prénoms réels de la famille dans le dépôt : ils ne vivent que dans le navigateur de chaque appareil.

## Technique
- Next.js 16 en export statique (`output: "export"`, dossier `out/`), Tailwind 4, polices Fredoka/Nunito installées localement.
- Données : `localStorage` (`src/lib/stockage.ts`), toujours protégé par try/catch.
- Contenu : `src/contenu/` (maths générées, français et anglais en banques). Après toute modification : `npm run verifier` (doit afficher 0 problème).
- Test navigateur : `NEXT_PUBLIC_SUPABASE_URL=https://boite-demo.supabase.co NEXT_PUBLIC_SUPABASE_CLE=demo npm run build` (la boîte est simulée par le test, aucune donnée envoyée), servir `out/` sur le port 3200, puis `node tests/parcours.e2e.cjs <dossier-captures>` (74 vérifications).
- En ligne (GitHub Pages) : construire avec `NEXT_PUBLIC_BASE_PATH=/KidsScool`.
