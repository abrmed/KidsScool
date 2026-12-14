# Décisions prises

Chaque décision validée par le parent administrateur est notée ici, avec sa date.

| Date | Décision | Raison |
|---|---|---|
| 2026-11-24 | Nom de l'application : **KidsSchool** (au départ « Cap Réussite »). Dépôt GitHub : `abrmed/KidsScool` (privé) | Choix du parent |
| 2026-11-24 | Forme : **application web installable (PWA)**, pas d'application native | Un seul projet pour iPhone, Android et ordinateur. Gratuit, mises à jour instantanées, pas de magasin d'applications |
| 2026-11-24 | Technologies : **Next.js + TypeScript + Tailwind CSS** | Interface et serveur dans un même projet |
| 2026-11-24 | Données, comptes et fichiers : **Supabase, région Canada (Montréal)** | Règles de sécurité au niveau de la base (chaque enfant ne voit que ses données). Données stockées au Canada |
| 2026-11-24 | Hébergement : **Vercel** (offre gratuite au départ) | Simple et gratuit pour un usage familial |
| 2026-11-24 | Tâche de 17 h : **planificateur Supabase (pg_cron)** qui vérifie chaque heure et ne lance le traitement qu'à 17 h, heure America/Toronto | Le cron gratuit de Vercel n'est pas précis à l'heure. Gère automatiquement l'heure d'été et d'hiver |
| 2026-11-24 | IA : **API Claude (Anthropic)**, clés côté serveur uniquement, plafond mensuel | Modèle économique pour les résumés, modèle plus puissant pour les corrections |
| 2026-11-24 | Messagerie du parent : **Outlook / Hotmail**, via **Microsoft Graph** en lecture seule | Fournisseur du parent |
| 2026-11-24 | Ordre des phases : **0 → 1 → 4 (exercices) → 2 → 3 → 5 → 6 → 7** | Avoir une application utile même si l'école bloque Google Classroom |

## Risques connus

- **Google Classroom :** l'accès API demande le compte scolaire de l'enfant. L'administrateur du centre de services peut bloquer les applications externes pour les moins de 18 ans. À tester réellement avant de construire dessus.
  - Solution de secours : résumés « tuteur » de Classroom reçus par courriel, puis analysés.
  - Autre solution : import manuel par photo ou PDF.
- **Coûts estimés :** 10 à 35 $ CA par mois au début (surtout l'IA). 45 à 70 $ CA par mois avec Supabase Pro, recommandé en phase 7 pour les sauvegardes.

## Garde-fous (validés le 2026-11-24)
- Aucune carte de crédit sur GitHub, Supabase et Vercel.
- IA en crédits prépayés seulement, sans recharge automatique.
- Connexion avec GitHub partout où c'est possible.
- Aide-mémoire des plateformes : [mes-comptes.md](mes-comptes.md). Le tenir à jour à chaque nouveau service.

## Changement de cap — 2026-11-25
Le parent trouve le projet trop lourd (trop de connexions et de plateformes). Nouvelle direction, validée :
- **Site web simple, statique, style Duolingo** : anglais, français, mathématiques.
- **Abandonnés** : comptes et connexion, Supabase, Outlook, Google Classroom, synchronisation de 17 h, IA, Vercel.
- **Conservés** : design coloré, règles pédagogiques du cahier des charges (programme du Québec, 2e secondaire, 5 niveaux, exercices originaux), GitHub.
- **Score seulement pour l'enfant** ; corrections réservées aux parents.
- Accès des parents aux corrections : **les deux** méthodes — code parent sur l'appareil + fiche de résultats envoyée par l'enfant.
- Hébergement choisi : **GitHub Pages** (gratuit, sans nouveau compte). ⚠️ Exige un dépôt **public** : l'historique sera nettoyé avant (prénoms, anciennes infos Supabase).
- Limite connue et acceptée : un ado très débrouillard en informatique pourrait trouver les réponses dans le code de la page ou dans le stockage du navigateur.
- 2026-11-25 : **un profil par enfant, protégé par son propre code secret** (4 à 8 chiffres, choisi par un parent). **Un seul code parent** partagé par les deux parents. Chaque enfant joue sur **son propre appareil** (la progression reste sur cet appareil).
- 2026-11-25 : **réponses rédigées** en compréhension de texte et **dictée** (voix de l'appareil, ou un parent lit). Commentaires automatiques ; **le parent révise d'abord, puis montre les commentaires à l'enfant**. Les choix multiples restent invisibles pour l'enfant. L'enfant peut **changer lui-même son code** (en connaissant l'ancien) ; les parents peuvent ajouter des enfants et changer leurs codes.
- 2026-11-25 : **lien d'installation** par enfant pour configurer son appareil (son fils tombait sur l'écran « code parent »). **Impression** de feuilles d'exercices + corrigé (Espace parents). Maths : nouvelle unité **Résolution de problèmes** (2e secondaire) et opérations plus corsées. Anglais : unité **Irregular verbs** (65 verbes), en premier.
- 2026-11-25 : **invitation de l'autre parent** par lien (même code parent, tous les joueurs, doublons effacés). Les résultats restent sur l'appareil où la leçon a été faite ; les enfants peuvent envoyer leur fiche à l'un ou l'autre parent.
- 2026-11-25 : **correction immédiate après chaque réponse** pour l'enfant (juste/faux, bonne réponse, explication ; commentaires pour les réponses écrites et la dictée). Remplace la règle « score seulement ».
- 2026-11-25 : demande d'**envoi automatique des résultats aux parents** : impossible sans un service en ligne (le site n'a pas de serveur). Décision du parent en attente (courriel automatique via un service gratuit, tableau partagé en ligne, ou garder sans connexion).
- 2026-11-25 : envoi des résultats — **option 2 retenue** (pas de courriel, pas de service en ligne) : à la fin de chaque module, la fenêtre d'envoi s'ouvre automatiquement avec la fiche ; l'enfant choisit Messages et appuie sur Envoyer (un site ne peut pas envoyer un texto seul).
- 2026-11-30 : maths jugées trop faciles → unité **Situations-problèmes** en premier (4 problèmes complexes par leçon, plusieurs étapes, arrondis à interpréter, taxes du Québec, équations, géométrie, probabilités) ; l'élève **écrit sa démarche** (obligatoire) avant sa réponse ; la solution complète s'affiche ensuite ; les parents voient la démarche.
- 2026-11-30 : lecture — **catalogue d'impression** (titre, genre, niveau, mots, ≈ pages à 300 mots/page, résumé, exercices) ; **annotation** dans l'application (surligneur 3 couleurs + notes en marge, consignes par niveau) et sur papier (marge « Mes notes ») ; 4 nouveaux textes plus longs (niveaux 2 à 5), jusqu'à ≈ 2 pages.
- 2026-11-30 : textes **de plus en plus longs** dès le niveau 3 (3 nouveaux textes : 736, 869, 1 217 mots ; anciens textes redistribués pour que la longueur minimale augmente à chaque niveau) ; **Défi concentration** (niveau 3+) et **Défi mémoire** (niveau 5). Les livres et romans d'Alloprof ne peuvent pas être copiés (droit d'auteur) ; alternatives proposées au parent.
- 2026-12-02 : **matières de révision créées par les parents** (Espace parents → Révisions), visibles seulement des enfants choisis. Le site ne lit pas les photos lui-même (pas d'IA) : le parent envoie les photos du cahier à Claude, qui prépare l'examen et donne un lien d'import. Le contenu des cahiers ne va **jamais** dans le dépôt public : il voyage seulement par liens vers les appareils.
- 2026-12-02 : **3 niveaux seulement** : Facile, Intermédiaire, Difficile (le niveau Débutant disparaît). Le contenu existant est gardé : Facile = ancien Facile, Intermédiaire = ancien Intermédiaire, Difficile = ancien Avancé ou Défi (tiré au hasard à chaque leçon), Défi mémoire offert au niveau Difficile. Le chapitre 1 du roman reste lisible au niveau Facile.
- 2026-12-02 : ajout d'un examen par **deux moyens au choix** : coller un lien (examen préparé par Claude) ou **scanner le cahier avec le téléphone**. Le scan lit le texte **dans le téléphone** (Tesseract, hébergé sur le site, aucune photo envoyée) et propose un examen automatique (phrases à compléter, choix multiples, vrai ou faux) que le parent vérifie avant d'enregistrer. Limite connue : l'écriture à la main se lit mal.
- 2026-12-02 : les enfants oublient d'envoyer leurs résultats → **fenêtre de rappel** à la fin de chaque module tant que la fiche n'est pas partie, et **rappel sur l'accueil** de l'enfant (« Envoyer maintenant » envoie toutes les fiches en attente dans un seul message). Un site ne peut toujours pas envoyer seul : l'enfant doit appuyer sur Envoyer.
- 2026-12-02 : **retour de Supabase, pour une seule chose** (accord écrit du parent : « oui, vas-y avec Supabase ») : une boîte de dépôt qui reçoit les résultats des enfants pour qu'ils arrivent **tout seuls** dans l'Espace parents, sans bouton ni fenêtre d'envoi. Toujours **aucun compte** pour les enfants ni les parents. Les résultats sont **chiffrés dans l'appareil** avec un jeton secret de la famille (la base ne voit que du texte illisible). Projet `kidsschool` existant, région Canada, offre gratuite, sans carte de crédit.
- 2026-12-02 : **classiques du domaine public acceptés** (choix du parent : « Classiques libres ») : La Fontaine (fables), Daudet (La chèvre de M. Seguin), Maupassant (La Parure), copiés de Wikisource, texte intégral non modifié. Les questions restent originales.
- 2026-12-02 : **Français = un parcours progressif** (demande du parent : séparées, les unités ne sont pas toutes faites) : chaque étape contient toutes les activités et la difficulté monte. Les unités séparées restent en « Entraînement libre ».
- 2026-12-02 (suite) : le parcours de 12 étapes est **remplacé par un parcours sans fin** (le parent : « je veux que ce soit d'une façon continue ») : chaque étape garde les 6 activités et la difficulté s'adapte aux points (≥ 80 % : monte ; < 50 % : descend).
- 2026-12-02 (suite) : parcours sans fin étendu à l'**anglais** et aux **maths** ; questions **jamais répétées** d'une étape à l'autre (générateurs de questions en français et en anglais) ; bouton Valider sous les réponses.
- 2026-12-14 : les **révisions passent aussi par la boîte chiffrée** (même projet, même chiffrement, aucune configuration nouvelle) pour arriver toutes seules sur les appareils des enfants, car le lien ne suffisait pas (bug signalé par le parent). Un examen scanné est gardé tout de suite mais reste caché aux enfants tant que le parent ne l'a pas relu et enregistré.
- 2026-12-14 : un examen de révision est une **banque de questions** ; chaque séance en pioche une partie (25 par défaut), jamais vues d'abord. Les questions « de prof » (définitions, explications, réponses à développer) sont préparées par Claude à partir des photos envoyées par le parent, jamais publiées dans le dépôt.
- 2026-12-14 (suite) : le parent **ne veut plus** d'examens préparés par Claude ni de l'onglet Importer. Une révision = matière → scan du cahier d'exercices → **programme en 5 étapes progressives** (ouverture à 80 %).
