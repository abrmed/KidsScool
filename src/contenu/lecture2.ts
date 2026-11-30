// Lecture — textes supplémentaires (plus longs : jusqu'à 2-3 pages). Tous ORIGINAUX, écrits pour KidsSchool.
import type { Niveau, Question, QuestionRedaction, Texte } from "./types";

export type Lecture = { niveau: Niveau; texte: Texte; questions: Question[] };

const c = (enonce: string, bonne: string, autres: string[], explication: string, consigne = "Choisis la bonne réponse"): Question =>
  ({ type: "choix", consigne, enonce, bonne, autres, explication });
const chrono = (evenements: string[], explication: string): Question =>
  ({ type: "ordre", consigne: "Remets les événements dans l'ordre", enonce: "Du premier au dernier.", mots: evenements, explication });
const r = (enonce: string, criteres: QuestionRedaction["criteres"], modele: string, minMots = 10): QuestionRedaction => ({
  type: "redaction",
  consigne: "Réponds par écrit, en phrases complètes",
  enonce,
  criteres,
  modele,
  minMots,
  explication: `Idées attendues : ${criteres.map((x) => x.idee).join(" ; ")}.`,
});

// ── Niveau 2 : texte informatif ──────────────────────────────
const aurores: Texte = {
  id: "aurores",
  titre: "Les aurores boréales, un spectacle venu du Soleil",
  genre: "Texte informatif",
  resume: "D'où viennent les aurores boréales, pourquoi elles ont des couleurs différentes et où les observer au Québec.",
  paragraphes: [
    "Par une nuit froide et claire, le ciel du Nord se met parfois à danser. De longs rubans verts ondulent au-dessus des arbres, puis se teintent de rose ou de violet. Ce phénomène porte un nom poétique : l'aurore boréale. Pendant longtemps, les humains ont inventé des légendes pour l'expliquer. Aujourd'hui, les scientifiques savent qu'il commence très loin d'ici, sur le Soleil.",
    "Le Soleil n'envoie pas seulement de la lumière et de la chaleur. Il projette aussi dans l'espace un flot continu de particules électrisées, qu'on appelle le vent solaire. Lors d'une éruption solaire, ce vent devient beaucoup plus fort. Il voyage alors pendant un à trois jours avant d'atteindre la Terre.",
    "Heureusement, notre planète possède un bouclier invisible : le champ magnétique terrestre. Il dévie la plupart des particules. Cependant, près des pôles, ce bouclier est plus faible. Les particules peuvent donc y entrer dans l'atmosphère. En frappant les gaz de l'air, elles leur donnent de l'énergie, et ces gaz se mettent à briller, un peu comme le néon d'une enseigne lumineuse.",
    "La couleur de l'aurore dépend du gaz touché et de l'altitude. L'oxygène situé vers 100 à 250 kilomètres de hauteur produit le vert, la couleur la plus fréquente. Plus haut, ce même oxygène donne un rouge plus rare. L'azote, lui, colore le bas de l'aurore en rose ou en violet.",
    "Au Québec, on peut observer des aurores surtout dans le Nord, par exemple au Nunavik ou sur la Côte-Nord. Lors d'une forte activité solaire, elles sont parfois visibles jusqu'à Montréal ou Québec. Pour mettre toutes les chances de son côté, il faut s'éloigner des lumières de la ville, choisir une nuit sans nuages et regarder vers le nord.",
    "Les aurores ne sont pas seulement belles. Les tempêtes solaires qui les provoquent peuvent aussi perturber les satellites, le GPS et même les réseaux électriques. En 1989, une forte tempête solaire a d'ailleurs causé une grande panne d'électricité au Québec. C'est pourquoi des scientifiques surveillent le Soleil jour et nuit.",
  ],
};

// ── Niveau 3 : récit (≈ 2 pages) ─────────────────────────────
const robotique: Texte = {
  id: "robotique",
  titre: "La finale de robotique",
  genre: "Récit",
  resume: "Une équipe d'élèves se dispute la veille d'une compétition de robotique ; Maëlle doit choisir entre avoir raison et sauver son équipe.",
  paragraphes: [
    "Depuis le mois de septembre, Maëlle, Karim, Félix et Anne-Sophie passaient tous leurs midis dans le local de sciences. Leur robot, qu'ils avaient baptisé Tortue, devait traverser un parcours, ramasser trois cubes et les déposer dans une boîte. La finale régionale avait lieu samedi, et leur école n'avait jamais dépassé les quarts de finale.",
    "Le jeudi soir, pendant le dernier essai, Tortue a foncé droit dans le mur au lieu de tourner. Karim a lancé sa tablette sur la table. « C'est ton code, Maëlle ! Je te l'avais dit que ta boucle était trop compliquée ! » Maëlle a rougi jusqu'aux oreilles. Elle avait passé trois fins de semaine à écrire ce programme. « Mon code marche très bien. C'est ton capteur qui est mal fixé ! » Félix et Anne-Sophie se regardaient sans rien dire.",
    "Le ton a monté. Karim a fini par prendre son sac en disant qu'il ne viendrait pas à la finale « pour perdre avec une équipe pareille ». La porte a claqué. Dans le silence, on n'entendait plus que le petit moteur de Tortue qui tournait dans le vide.",
    "Ce soir-là, Maëlle n'arrivait pas à se concentrer sur ses devoirs. Elle relisait son code ligne par ligne, cherchant la preuve qu'elle avait raison. Vers vingt-deux heures, elle a trouvé quelque chose, mais pas ce qu'elle cherchait : dans sa boucle, un seul chiffre était inversé. Le robot recevait l'ordre de tourner… un dixième de seconde trop tard. Karim avait raison. Du moins, en partie.",
    "Elle a tourné longtemps son téléphone entre ses mains. Avouer son erreur lui semblait plus difficile que de résoudre n'importe quel problème de mathématiques. Elle a écrit un message, l'a effacé, l'a récrit. Finalement, elle a envoyé : « Tu avais raison pour la boucle. J'ai corrigé. Mais ton capteur bouge vraiment, je te le jure. On a besoin de toi samedi. »",
    "La réponse est arrivée vingt minutes plus tard, vingt minutes qui lui ont paru une heure. « J'ai vérifié le capteur. Il bougeait. J'ai apporté de la colle chez moi. Je serai là. » Puis, une minute après : « Désolé pour la tablette. »",
    "Le samedi matin, le gymnase de l'école secondaire voisine était rempli de bruit et de câbles. Seize équipes, seize robots, des parents partout. Au premier tour, Tortue a ramassé deux cubes sur trois. Au deuxième, les trois. En demi-finale, elle a terminé le parcours avec quatre secondes d'avance. L'équipe n'en revenait pas.",
    "En finale, contre une équipe de Sherbrooke, un des cubes est tombé à côté de la boîte. Tortue a terminé deuxième. Sur le podium, Karim a tendu la médaille d'argent à Maëlle. « Sans ton code, on ne serait même pas ici. » Elle a souri. « Sans ta colle non plus. » Ils ont éclaté de rire, et Félix a pris une photo qui est encore affichée aujourd'hui dans le local de sciences.",
  ],
};

// ── Niveau 4 : texte explicatif (≈ 2-3 pages) ────────────────
const sommeil: Texte = {
  id: "sommeil",
  titre: "Pourquoi les ados ont-ils tant de mal à se lever ?",
  genre: "Texte explicatif",
  resume: "Le texte explique pourquoi l'horloge biologique des adolescents change, quelles sont les conséquences du manque de sommeil et comment mieux dormir.",
  paragraphes: [
    "Six heures quarante-cinq. Le réveil sonne pour la troisième fois. Sous les couvertures, une main sort, tâtonne et appuie encore sur « Répéter ». Dans bien des maisons du Québec, cette scène se répète tous les matins de semaine. Beaucoup d'adultes pensent que les adolescents sont simplement paresseux. Pourtant, les scientifiques qui étudient le sommeil ont une tout autre explication.",
    "Notre corps possède une horloge interne, qu'on appelle l'horloge biologique. Elle règle, sur environ vingt-quatre heures, le moment où nous avons faim, où notre température change et où nous avons sommeil. Pour nous signaler qu'il est temps de dormir, le cerveau fabrique une hormone, la mélatonine, quand la lumière diminue le soir.",
    "Or, à la puberté, cette horloge se décale. Chez la plupart des adolescents, la mélatonine commence à être libérée environ deux heures plus tard que chez les enfants ou les adultes. Résultat : un jeune de quatorze ans a souvent du mal à s'endormir avant vingt-trois heures, même s'il est fatigué. Ce n'est donc pas de la mauvaise volonté, c'est de la biologie.",
    "Le problème, c'est que les besoins en sommeil, eux, ne diminuent pas. Les spécialistes recommandent entre huit et dix heures de sommeil par nuit pour les jeunes de treize à dix-huit ans. Si un élève s'endort à vingt-trois heures et se lève à six heures quarante-cinq, il dort moins de huit heures. Plusieurs études menées au Canada montrent qu'une grande partie des élèves du secondaire ne dorment pas assez les soirs de semaine.",
    "Les écrans aggravent la situation. La lumière bleue des téléphones, des tablettes et des ordinateurs ressemble à la lumière du jour. Elle peut retarder encore la production de mélatonine. De plus, les vidéos, les jeux et les messages stimulent le cerveau au moment où il devrait se calmer. Une dernière vidéo devient vite cinq, et l'heure du coucher recule.",
    "Le manque de sommeil a des conséquences importantes. À l'école, il nuit à la concentration et à la mémoire : c'est pendant le sommeil que le cerveau classe et consolide ce qu'on a appris dans la journée. Il influence aussi l'humeur, en rendant plus irritable ou plus anxieux. Chez les sportifs, il augmente le risque de blessure. Enfin, il affaiblit le système immunitaire, ce qui rend plus vulnérable aux rhumes.",
    "Que faire, alors ? Les spécialistes proposent quelques habitudes simples. D'abord, garder des heures de coucher et de lever régulières, même la fin de semaine, pour ne pas dérégler l'horloge. Ensuite, déposer les écrans au moins une heure avant de dormir, idéalement hors de la chambre. Il est aussi conseillé de s'exposer à la lumière du jour le matin, ce qui aide l'horloge à se remettre à l'heure. Finalement, une chambre fraîche, sombre et calme favorise un sommeil profond.",
    "Certaines écoles, ailleurs dans le monde, ont même décidé de commencer les cours plus tard le matin. Les premiers résultats semblent encourageants : les élèves arrivent moins fatigués et sont plus attentifs. Ce choix demande toutefois de réorganiser les horaires des autobus et des activités, ce qui n'est pas simple. En attendant, la prochaine fois qu'un adolescent aura du mal à se lever, on pourra se rappeler que son horloge interne n'est tout simplement pas à la même heure que le réveil.",
  ],
};

// ── Niveau 5 : récit historique (≈ 3 pages) ──────────────────
const lettre: Texte = {
  id: "lettre-1918",
  titre: "La lettre de 1918",
  genre: "Récit historique",
  resume: "En vidant le grenier de sa grand-mère, Thomas découvre une lettre écrite pendant l'épidémie de grippe espagnole de 1918 ; elle lui révèle une histoire de courage dans sa propre famille.",
  paragraphes: [
    "Le grenier de grand-maman Lucille sentait la poussière, le vieux bois et la naphtaline. Thomas, quatorze ans, aurait préféré passer son samedi n'importe où ailleurs. Mais sa grand-mère déménageait dans une résidence, et il fallait tout trier avant la fin du mois. Des boîtes de vaisselle, des piles de revues jaunies, un vélo sans roues… Thomas soupirait à chaque nouvelle boîte.",
    "C'est sous une couverture de laine qu'il a trouvé la malle. Elle était petite, en cuir craquelé, fermée par une boucle rouillée. À l'intérieur, enveloppées dans un mouchoir brodé des lettres « M. B. », se trouvaient une photographie et une enveloppe épaisse. Le timbre portait l'effigie d'un roi, et la date du cachet était à peine lisible : octobre 1918.",
    "Thomas est descendu à la cuisine, l'enveloppe à la main. Grand-maman Lucille a mis ses lunettes, puis elle est restée silencieuse un long moment. « Marguerite Bélanger, a-t-elle murmuré. Ma grand-mère. Je croyais que cette lettre avait été perdue. » Elle lui a tendu le papier. « Lis-la-moi, veux-tu ? Mes yeux ne sont plus ce qu'ils étaient. »",
    "L'écriture était fine et penchée, l'encre un peu pâlie. Thomas a commencé à lire à voix haute. « Mon cher Joseph, je t'écris de l'hôpital improvisé qu'on a installé dans l'école du village. La grippe espagnole frappe partout. Les églises, les écoles et les théâtres sont fermés. On dit qu'à Québec et à Montréal, on manque de cercueils. Ici, il n'y a plus assez d'infirmières, alors je suis venue aider, même si je n'ai que dix-neuf ans. »",
    "« Je sais que tu m'avais demandé de rester à la maison, a-t-il continué. Mais comment rester assise près du poêle quand les enfants des Gagnon toussent à s'en déchirer la poitrine ? Je porte un masque de gaze, je me lave les mains au savon du pays dix fois par jour, et je fais bouillir les draps. Le docteur dit que c'est ce qu'il y a de mieux à faire, faute de remède. Hier, la petite Rose, qui a sept ans, a enfin pu manger un bouillon. J'ai pleuré dans le corridor, de fatigue et de joie. »",
    "Thomas s'est arrêté. Il pensait aux semaines de cours en ligne, quelques années plus tôt, aux masques et aux mains lavées dix fois par jour. Il n'avait jamais imaginé que d'autres avant lui avaient vécu quelque chose de semblable, avec bien moins de moyens. Grand-maman Lucille lui a fait signe de continuer.",
    "« Ne t'inquiète pas trop pour moi, Joseph. Je suis solide comme les pins de notre terre. Quand tu reviendras d'Europe, cette guerre sera finie et cette maladie aussi, j'en suis certaine. Nous nous marierons au printemps, comme promis, et nous appellerons notre première fille Rose, en souvenir de toutes celles qu'on a sauvées. Ta Marguerite qui t'attend. »",
    "Un silence a rempli la cuisine. Puis grand-maman Lucille a pris la photographie. On y voyait une jeune femme en tablier blanc, debout devant une école de bois, l'air fatigué mais le menton relevé. « Joseph est revenu de la guerre en 1919, a-t-elle expliqué. Ils se sont mariés au printemps. Leur première fille s'appelait Rose. C'était ma mère. »",
    "Thomas a regardé la photo longtemps. Il pensait à cette jeune femme de dix-neuf ans, à peine plus vieille que sa cousine, qui avait choisi d'aller vers le danger plutôt que de rester à l'abri. Sans elle, ni Rose, ni grand-maman Lucille, ni sa mère, ni lui-même n'existeraient peut-être pas tout à fait de la même façon.",
    "Le soir même, Thomas a numérisé la lettre et la photographie. Il a créé un dossier qu'il a appelé « Marguerite » et l'a partagé avec toute la famille. Puis il est remonté au grenier. Les boîtes poussiéreuses ne lui semblaient plus aussi ennuyantes. Après tout, qui sait quelles autres histoires dormaient encore sous les couvertures de laine ?",
  ],
};

export const COMPREHENSION_PLUS: Lecture[] = [
  {
    niveau: 2,
    texte: aurores,
    questions: [
      c("Selon le paragraphe 1, où commence le phénomène des aurores boréales ?", "Sur le Soleil", ["Dans les nuages", "Au pôle Nord", "Dans les forêts du Nord"], "Paragraphe 1 : « il commence très loin d'ici, sur le Soleil »."),
      c("Qu'est-ce que le vent solaire ?", "Un flot de particules électrisées envoyé par le Soleil", ["Un vent très chaud qui souffle au Québec", "La lumière du Soleil", "Une tempête de neige"], "Paragraphe 2."),
      c("Combien de temps le vent solaire met-il à atteindre la Terre après une éruption ?", "D'un à trois jours", ["Quelques secondes", "Une heure", "Un mois"], "Paragraphe 2."),
      c("Pourquoi voit-on surtout les aurores près des pôles ?", "Le bouclier magnétique y est plus faible", ["Il y fait plus froid", "Il y a moins de nuages", "Le Soleil y est plus proche"], "Paragraphe 3 : « près des pôles, ce bouclier est plus faible »."),
      c("À quoi l'auteur compare-t-il les gaz qui brillent ?", "Au néon d'une enseigne lumineuse", ["À un feu de camp", "À une lampe de poche", "À des étoiles filantes"], "Paragraphe 3 : c'est une comparaison (« un peu comme »)."),
      c("Quel gaz produit la couleur verte ?", "L'oxygène, vers 100 à 250 km d'altitude", ["L'azote", "Le gaz carbonique", "L'hydrogène"], "Paragraphe 4."),
      c("Que faut-il faire pour avoir plus de chances de voir une aurore ?", "S'éloigner des lumières de la ville et regarder vers le nord", ["Regarder vers le sud en plein jour", "Attendre une nuit nuageuse", "Monter sur le toit d'un édifice du centre-ville"], "Paragraphe 5."),
      c("Que s'est-il passé au Québec en 1989 ?", "Une tempête solaire a causé une grande panne d'électricité", ["Une aurore a été visible à Paris", "Un satellite est tombé", "On a découvert le vent solaire"], "Paragraphe 6."),
      c("Le mot « perturber » (paragraphe 6) veut dire…", "déranger le bon fonctionnement", ["réparer", "éclairer", "fabriquer"], "Vocabulaire en contexte : les tempêtes dérangent les satellites et le GPS.", "Vocabulaire"),
      c("Quel est le but principal de ce texte ?", "Expliquer d'où viennent les aurores boréales", ["Raconter une légende autochtone", "Convaincre de déménager dans le Nord", "Décrire un voyage au Nunavik"], "Texte informatif : il explique un phénomène.", "Type de texte"),
    ],
  },
  {
    niveau: 3,
    texte: robotique,
    questions: [
      c("Quel est le défi que doit réussir le robot Tortue ?", "Traverser un parcours et déposer trois cubes dans une boîte", ["Gagner une course de vitesse", "Monter un escalier", "Jouer au soccer"], "Paragraphe 1."),
      c("Pourquoi Karim se fâche-t-il le jeudi soir ?", "Il croit que le code de Maëlle a fait rater l'essai", ["Maëlle a brisé sa tablette", "Il a perdu son sac", "Félix est en retard"], "Paragraphe 2."),
      c("« Maëlle a rougi jusqu'aux oreilles » montre surtout qu'elle est…", "blessée et fâchée", ["malade", "contente", "fatiguée"], "Inférence : on rougit sous le coup de la colère ou de la gêne.", "Inférence"),
      c("Qu'est-ce que Maëlle découvre en relisant son code ?", "Un chiffre inversé qui fait tourner le robot trop tard", ["Que le code est parfait", "Que Karim a effacé son travail", "Que le robot n'a plus de piles"], "Paragraphe 4."),
      c("Pourquoi avouer son erreur est-il difficile pour Maëlle ?", "Elle avait défendu son code et elle a de la fierté", ["Elle ne sait pas écrire de message", "Karim ne répond jamais", "Ses parents le lui interdisent"], "Paragraphe 5 : « plus difficile que de résoudre n'importe quel problème ».", "Personnages"),
      c("Que montre la réponse de Karim (« Désolé pour la tablette ») ?", "Il regrette lui aussi sa réaction", ["Il veut une nouvelle tablette", "Il refuse de venir", "Il est encore fâché"], "Inférence : il s'excuse de s'être emporté.", "Inférence"),
      chrono(["Tortue fonce dans le mur.", "Karim quitte le local.", "Maëlle trouve l'erreur.", "Elle écrit à Karim.", "L'équipe gagne l'argent."], "Ordre des paragraphes 2 à 8."),
      c("Que veut dire « L'équipe n'en revenait pas » ?", "L'équipe était très surprise", ["L'équipe ne revenait pas au gymnase", "L'équipe était perdue", "L'équipe voulait partir"], "Expression : ne pas en revenir = être très étonné.", "Vocabulaire"),
      c("Quel est le message principal du récit ?", "Reconnaître ses torts aide à réussir ensemble", ["Il faut toujours gagner", "Les robots sont dangereux", "Il ne faut jamais faire d'équipe"], "Thème : l'humilité et la collaboration.", "Thème"),
      c("« Sans ta colle non plus » : que veut dire Maëlle ?", "Que le travail de Karim a été tout aussi important", ["Qu'elle n'aime pas la colle", "Que Karim a triché", "Qu'il faut acheter de la colle"], "Elle reconnaît la contribution de Karim (le capteur réparé).", "Inférence"),
    ],
  },
  {
    niveau: 4,
    texte: sommeil,
    questions: [
      c("Quelle idée l'auteur veut-il corriger dès le premier paragraphe ?", "Que les adolescents sont simplement paresseux", ["Que les réveils sont inutiles", "Que les adultes dorment trop", "Que l'école commence trop tard"], "Paragraphe 1 : « Pourtant, les scientifiques… ont une tout autre explication. »"),
      c("Quel est le rôle de la mélatonine ?", "Signaler au corps qu'il est temps de dormir", ["Donner faim le matin", "Réveiller le cerveau", "Faire grandir les os"], "Paragraphe 2."),
      c("Que se passe-t-il à la puberté, selon le paragraphe 3 ?", "La mélatonine est libérée environ deux heures plus tard", ["On a besoin de moins de sommeil", "On dort mieux qu'avant", "L'horloge biologique disparaît"], "Paragraphe 3."),
      c("Combien d'heures de sommeil recommande-t-on aux 13-18 ans ?", "Entre 8 et 10 heures", ["Entre 5 et 6 heures", "Exactement 7 heures", "Plus de 12 heures"], "Paragraphe 4."),
      c("Le paragraphe 5 présente…", "une cause qui aggrave le problème", ["une solution", "la conclusion", "une anecdote"], "Les écrans retardent encore le sommeil : c'est une cause aggravante.", "Structure du texte"),
      c("Pourquoi le sommeil est-il important pour apprendre ?", "Le cerveau y consolide ce qu'on a appris", ["On rêve aux examens", "On grandit pendant la nuit", "On oublie les mauvaises notes"], "Paragraphe 6 : le cerveau « classe et consolide »."),
      c("Quel organisateur introduit la première solution au paragraphe 7 ?", "D'abord", ["Or", "Pourtant", "Résultat"], "D'abord → Ensuite → Finalement.", "Organisateurs textuels"),
      c("Dans « Or, à la puberté, cette horloge se décale », le mot « Or » sert à…", "introduire un élément nouveau qui change la situation", ["donner un exemple", "conclure le texte", "parler d'un métal précieux"], "« Or » introduit une information importante qui fait avancer l'explication.", "Organisateurs textuels"),
      c("Selon le dernier paragraphe, pourquoi commencer les cours plus tard n'est-il pas simple ?", "Il faut réorganiser les autobus et les activités", ["Les élèves ne veulent pas", "C'est interdit au Canada", "Les enseignants dorment plus tard"], "Paragraphe 8."),
      c("Ce texte est surtout…", "explicatif", ["narratif", "poétique", "un mode d'emploi"], "Il explique un phénomène (causes, conséquences, solutions).", "Type de texte"),
    ],
  },
  {
    niveau: 5,
    texte: lettre,
    questions: [
      c("Pourquoi Thomas est-il dans le grenier ?", "Pour aider sa grand-mère qui déménage", ["Pour chercher un trésor", "Pour réparer un vélo", "Pour faire un travail d'école"], "Paragraphe 1."),
      c("Qui était Marguerite Bélanger ?", "L'arrière-arrière-grand-mère de Thomas (la grand-mère de Lucille)", ["La sœur de Thomas", "Une infirmière inconnue de la famille", "La voisine de Lucille"], "Paragraphe 3 : « Ma grand-mère », dit Lucille ; c'est donc l'arrière-arrière-grand-mère de Thomas.", "Personnages"),
      c("En quelle année la lettre a-t-elle été écrite ?", "En 1918", ["En 1989", "En 1939", "En 1919"], "Paragraphe 2 : le cachet indique octobre 1918."),
      c("Pourquoi Marguerite est-elle allée aider à l'hôpital ?", "Il manquait d'infirmières et des enfants étaient malades", ["Elle était médecin", "Joseph le lui avait demandé", "Elle voulait quitter le village"], "Paragraphes 4 et 5."),
      c("Où se trouvait Joseph quand Marguerite lui a écrit ?", "À la guerre, en Europe", ["À l'hôpital", "À Montréal", "Au grenier"], "Paragraphe 7 : « Quand tu reviendras d'Europe, cette guerre sera finie ».", "Inférence"),
      c("« Je suis solide comme les pins de notre terre » est…", "une comparaison", ["une métaphore", "une énumération", "une question"], "Le mot « comme » relie Marguerite et les pins.", "Figures de style"),
      c("Pourquoi Thomas s'arrête-t-il de lire au paragraphe 6 ?", "La lettre lui rappelle la pandémie qu'il a vécue", ["Il ne comprend pas l'écriture", "Il a faim", "Sa grand-mère s'est endormie"], "Il pense aux cours en ligne et aux masques.", "Inférence"),
      c("Qui était Rose, la première fille de Marguerite ?", "La mère de grand-maman Lucille", ["La petite malade de l'hôpital", "La cousine de Thomas", "La sœur de Joseph"], "Paragraphe 8 : « Leur première fille s'appelait Rose. C'était ma mère. »"),
      chrono(["Thomas trouve la malle.", "Lucille reconnaît la lettre.", "Thomas lit la lettre à voix haute.", "Lucille montre la photographie.", "Thomas numérise la lettre."], "Ordre des paragraphes 2 à 10."),
      c("Comment l'attitude de Thomas change-t-elle entre le début et la fin ?", "Il passe de l'ennui à la curiosité pour l'histoire de sa famille", ["Il devient de plus en plus fâché", "Il ne change pas", "Il a de plus en plus peur du grenier"], "Début : il soupire ; fin : les boîtes ne lui semblent plus ennuyantes.", "Personnages"),
    ],
  },
];

export const REDACTIONS_PLUS: Record<string, QuestionRedaction[]> = {
  aurores: [
    r("Explique en tes mots comment se forme une aurore boréale, du Soleil jusqu'au ciel.", [
      { idee: "le Soleil envoie des particules (vent solaire)", mots: ["soleil", "particule", "vent solaire", "eruption"], siAbsent: "Commence par le début : le Soleil envoie des particules électrisées, le vent solaire (paragraphe 2)." },
      { idee: "elles entrent près des pôles, où le bouclier magnétique est plus faible", mots: ["pole", "champ magnetique", "bouclier", "magnet"], siAbsent: "Explique pourquoi c'est près des pôles : le champ magnétique y est plus faible (paragraphe 3)." },
      { idee: "elles font briller les gaz de l'air", mots: ["gaz", "brill", "oxygene", "azote", "atmosphere"], siAbsent: "Termine par l'effet : les particules frappent les gaz de l'air, qui se mettent à briller (paragraphes 3 et 4)." },
    ], "Le Soleil envoie des particules électrisées, le vent solaire. Près des pôles, où le champ magnétique est plus faible, elles entrent dans l'atmosphère et font briller les gaz, comme l'oxygène et l'azote."),
    r("Pourquoi les scientifiques surveillent-ils le Soleil jour et nuit ?", [
      { idee: "les tempêtes solaires peuvent perturber satellites, GPS ou électricité", mots: ["satellite", "gps", "electri", "panne", "reseau"], siAbsent: "Nomme ce que les tempêtes solaires peuvent perturber : satellites, GPS, réseaux électriques (paragraphe 6)." },
      { idee: "l'exemple de la panne de 1989 au Québec", mots: ["1989", "panne"], siAbsent: "Appuie-toi sur l'exemple du texte : la grande panne d'électricité de 1989 au Québec." },
    ], "Ils surveillent le Soleil parce que les tempêtes solaires peuvent perturber les satellites, le GPS et les réseaux électriques. Par exemple, en 1989, une tempête solaire a causé une grande panne au Québec."),
  ],
  robotique: [
    r("Explique pourquoi la dispute entre Maëlle et Karim était en partie injuste des deux côtés.", [
      { idee: "le code de Maëlle avait bien une erreur", mots: ["code", "chiffre", "boucle", "erreur"], siAbsent: "Montre que Karim avait en partie raison : le code de Maëlle avait un chiffre inversé (paragraphe 4)." },
      { idee: "le capteur de Karim bougeait aussi", mots: ["capteur", "colle", "bouge"], siAbsent: "Montre que Maëlle avait aussi en partie raison : le capteur de Karim bougeait (paragraphes 5 et 6)." },
    ], "La dispute était injuste des deux côtés, car le code de Maëlle avait bien un chiffre inversé, mais le capteur de Karim bougeait aussi. Chacun avait une partie du problème."),
    r("À la place de Maëlle, aurais-tu envoyé un message à Karim ? Justifie ta réponse.", [
      { idee: "tu donnes clairement ton avis", mots: [" oui", " non", "j'aurais", "jaurais", "a sa place", "je pense"], siAbsent: "Donne clairement ton avis : « Oui, j'aurais… » ou « Non, je n'aurais pas… »." },
      { idee: "tu justifies avec une raison", mots: ["parce", " car ", "puisque"], siAbsent: "Justifie ta réponse avec « parce que » ou « car »." },
    ], "Oui, j'aurais envoyé un message, parce que reconnaître son erreur permet de réparer l'amitié et de sauver l'équipe."),
  ],
  sommeil: [
    r("Résume les causes du manque de sommeil chez les adolescents (au moins deux).", [
      { idee: "l'horloge biologique se décale (mélatonine plus tard)", mots: ["horloge", "melatonine", "decal", "puberte", "plus tard"], siAbsent: "Nomme la cause biologique : à la puberté, la mélatonine arrive environ deux heures plus tard (paragraphe 3)." },
      { idee: "les écrans retardent le sommeil", mots: ["ecran", "lumiere bleue", "telephone", "video", "cellulaire"], siAbsent: "Nomme aussi les écrans : leur lumière bleue et leurs contenus retardent l'endormissement (paragraphe 5)." },
      { idee: "les heures de lever tôt pour l'école", mots: ["lever", "reveil", "ecole", "tot", "6 h", "six heures"], siAbsent: "Ajoute l'horaire : on se couche tard mais il faut se lever tôt pour l'école (paragraphe 4)." },
    ], "Les adolescents manquent de sommeil parce que leur horloge biologique se décale : la mélatonine arrive deux heures plus tard. Les écrans retardent encore le coucher, mais il faut quand même se lever tôt pour l'école.", 15),
    r("Parmi les solutions proposées, laquelle pourrais-tu appliquer dès ce soir ? Explique pourquoi.", [
      { idee: "tu nommes une solution du texte", mots: ["ecran", "heure reguliere", "regulier", "lumiere du jour", "chambre", "fraiche", "sombre", "calme", "coucher"], siAbsent: "Nomme une solution proposée au paragraphe 7 (écrans rangés, heures régulières, chambre sombre…)." },
      { idee: "tu justifies ton choix", mots: ["parce", " car ", "puisque"], siAbsent: "Explique pourquoi tu choisis cette solution, avec « parce que »." },
    ], "Je pourrais déposer mon téléphone hors de ma chambre une heure avant de dormir, parce que la lumière bleue et les vidéos me gardent éveillé trop longtemps."),
  ],
  "lettre-1918": [
    r("Quelles qualités montre Marguerite dans sa lettre ? Donne deux qualités et un exemple pour chacune.", [
      { idee: "le courage (elle va vers le danger)", mots: ["courag", "brave", "danger", "aide", "hopital"], siAbsent: "Parle de son courage : elle va aider à l'hôpital malgré la maladie (paragraphe 4)." },
      { idee: "la générosité ou le dévouement", mots: ["genereu", "devou", "aider", "enfant", "rose", "soign"], siAbsent: "Parle de son dévouement : elle soigne les enfants des autres, comme la petite Rose (paragraphe 5)." },
      { idee: "l'optimisme ou la force", mots: ["optimis", "solide", "espoir", "certaine", "inquiete pas", "pins"], siAbsent: "Tu peux aussi parler de son optimisme : « Je suis solide comme les pins », elle croit que tout finira bien (paragraphe 7)." },
    ], "Marguerite est courageuse, car elle va aider à l'hôpital malgré l'épidémie. Elle est aussi dévouée : elle soigne les enfants des Gagnon et pleure de joie quand Rose va mieux. Enfin, elle est optimiste, puisqu'elle se dit solide comme les pins.", 15),
    r("Pourquoi Thomas trouve-t-il, à la fin, que les boîtes du grenier ne sont plus « ennuyantes » ?", [
      { idee: "il a découvert l'histoire de sa famille", mots: ["famille", "marguerite", "histoire", "ancetre", "lettre"], siAbsent: "Explique sa découverte : la lettre lui a révélé l'histoire de Marguerite, son ancêtre." },
      { idee: "il pense que d'autres histoires peuvent s'y cacher", mots: ["autre", "histoire", "cache", "decouvr", "secret"], siAbsent: "Relis la dernière phrase : il se demande quelles autres histoires dorment encore dans le grenier." },
    ], "Il a découvert grâce à la lettre l'histoire courageuse de Marguerite, une ancêtre de sa famille. Maintenant, il se demande quelles autres histoires se cachent encore dans les boîtes."),
  ],
};
