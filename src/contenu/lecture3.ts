// Lecture — textes LONGS (niveaux 3 à 5) pour entraîner la concentration. Tous ORIGINAUX, écrits pour KidsSchool.
import type { Lecture } from "./lecture2";
import type { Question, QuestionRedaction, Texte } from "./types";

const c = (enonce: string, bonne: string, autres: string[], explication: string, consigne = "Choisis la bonne réponse"): Question =>
  ({ type: "choix", consigne, enonce, bonne, autres, explication });
const chrono = (evenements: string[], explication: string): Question =>
  ({ type: "ordre", consigne: "Remets les événements dans l'ordre", enonce: "Du premier au dernier.", mots: evenements, explication });
const r = (enonce: string, criteres: QuestionRedaction["criteres"], modele: string, minMots = 15): QuestionRedaction => ({
  type: "redaction",
  consigne: "Réponds par écrit, en phrases complètes",
  enonce,
  criteres,
  modele,
  minMots,
  explication: `Idées attendues : ${criteres.map((x) => x.idee).join(" ; ")}.`,
});

// ── Niveau 3 : enquête (≈ 3 pages) ───────────────────────────
const trophee: Texte = {
  id: "trophee",
  titre: "L'affaire du trophée disparu",
  genre: "Récit d'enquête",
  resume: "Le trophée de la ligue de soccer disparaît de la vitrine de l'école ; Naïma suit les indices, élimine les fausses pistes et découvre une vérité inattendue.",
  paragraphes: [
    "Le lundi matin, l'école secondaire des Érables bourdonnait comme une ruche. Sur l'écran de l'entrée, un message clignotait en rouge : « Le trophée de la Coupe régionale a disparu. Toute information est la bienvenue. » La vitrine du hall, d'habitude si brillante, était vide. Il ne restait qu'un petit carton : « Champions 2026 – Équipe féminine de soccer ».",
    "Naïma, capitaine de l'équipe, avait la gorge serrée. Ce trophée, elles l'avaient gagné en tirs de barrage, sous une pluie froide d'octobre. Elle pouvait encore sentir le poids du métal entre ses mains. Elle a sorti le petit carnet qu'elle gardait toujours dans son sac et a écrit en haut d'une page : « Enquête ». Si personne ne trouvait le coupable, elle le ferait elle-même.",
    "Son premier réflexe a été d'observer la vitrine. La serrure n'était pas forcée : quelqu'un avait donc utilisé une clé. Sur la vitre, à hauteur d'épaule, elle a remarqué une trace de doigt couverte d'une fine poussière blanche, comme de la craie ou du plâtre. Au sol, près du mur, traînait un petit morceau de ruban adhésif bleu.",
    "« Qui a les clés de la vitrine ? » a-t-elle demandé au secrétariat. Mme Lacasse, la secrétaire, a énuméré sur ses doigts : « Le directeur, M. Pelletier le concierge, et l'enseignante d'arts plastiques, Mme Ouellet, parce qu'elle installe les expositions dans le hall. » Naïma a noté les trois noms, puis elle a ajouté une question : « Pourquoi voler un trophée qui ne vaut presque rien en argent ? »",
    "Les rumeurs, elles, allaient bon train. Tout le monde accusait Jérémie, de l'équipe rivale de l'école Saint-Laurent, qui avait juré après la finale que « ce trophée ne resterait pas longtemps chez les Érables ». Plusieurs élèves l'avaient vu rôder près du hall vendredi, pendant le tournoi d'improvisation. Pour beaucoup, l'affaire était réglée.",
    "Naïma, elle, n'aimait pas les conclusions trop rapides. Elle est allée voir l'entraîneur de Saint-Laurent, qui lui a montré les photos du tournoi d'improvisation : Jérémie y apparaissait sur scène, du début à la fin de la soirée, avec un nez de clown et un chapeau trop grand. Il ne pouvait pas être dans le hall au moment du vol. Naïma a tracé un trait sur son nom. Première fausse piste.",
    "Restaient les personnes qui avaient une clé. Le directeur était en congrès à Québec depuis jeudi. M. Pelletier, le concierge, avait passé la fin de semaine à repeindre le gymnase ; il avait bien de la peinture sur les mains, mais elle était verte, pas blanche. Quant au ruban bleu, il en utilisait beaucoup… mais tout le monde en utilisait à l'école. Naïma sentait qu'elle tournait en rond.",
    "C'est en passant devant le local d'arts plastiques, le mercredi, qu'elle a eu une idée. Par la porte entrouverte, elle a aperçu des moules en plâtre qui séchaient sur une table, des rouleaux de ruban bleu et, sur une étagère, une boîte recouverte d'un drap. La poussière blanche sur la vitrine, le ruban : tout menait ici. Mais pourquoi une enseignante prendrait-elle un trophée ?",
    "Naïma a frappé. Mme Ouellet a sursauté, puis elle a soupiré en voyant le carnet dans la main de l'élève. « Je vois qu'on ne peut rien te cacher, a-t-elle dit avec un sourire gêné. Ferme la porte, je vais tout t'expliquer. » Elle a soulevé le drap. Dans la boîte, il y avait le trophée… et, à côté, une réplique parfaite en plâtre, encore toute blanche, que des élèves de secondaire 1 étaient en train de peindre.",
    "« Le comité de l'album des finissants voulait vous faire une surprise, a expliqué Mme Ouellet. Nous préparons une sculpture géante de votre équipe pour la fête de fin d'année, et il nous fallait le vrai trophée pour faire le moule. Le directeur m'avait donné la permission, mais il est parti en congrès sans prévenir le secrétariat. Quand j'ai vu le message à l'écran lundi, j'ai paniqué… et je n'ai pas osé gâcher la surprise. »",
    "Naïma a éclaté de rire, mélange de soulagement et de fatigue. Le lendemain, le trophée était de retour dans la vitrine, avec un nouveau carton : « Merci à notre détective, Naïma ». Jérémie, lui, a reçu des excuses publiques à la radio étudiante. Et dans son carnet, Naïma a écrit une dernière ligne : « Leçon de l'enquête : un indice vaut mieux qu'une rumeur. »",
  ],
};

// ── Niveau 4 : texte informatif long (≈ 4-5 pages) ───────────
const fleuve: Texte = {
  id: "saint-laurent",
  titre: "Le Saint-Laurent, un fleuve qui respire",
  genre: "Texte informatif",
  resume: "Un long texte informatif sur le fleuve Saint-Laurent : son parcours, ses marées, les bélugas, son rôle dans l'histoire et l'économie, et les menaces qui pèsent sur lui.",
  paragraphes: [
    "Pour beaucoup de Québécois, le Saint-Laurent fait partie du paysage quotidien. On le traverse en pont ou en traversier, on le regarde depuis une terrasse du Vieux-Québec ou une plage de la Gaspésie. Pourtant, ce géant d'eau est bien plus qu'un décor. C'est l'un des plus grands systèmes fluviaux du monde, un lieu de vie pour des milliers d'espèces et une route qui a façonné l'histoire du pays.",
    "Le fleuve prend sa source dans le lac Ontario, à Kingston, et parcourt environ 1 200 kilomètres avant de se jeter dans le golfe du Saint-Laurent, puis dans l'océan Atlantique. Si l'on compte les Grands Lacs, qui l'alimentent, le système s'étend sur plus de 3 000 kilomètres. Il draine un immense territoire où vivent des dizaines de millions de personnes, au Canada comme aux États-Unis.",
    "Les scientifiques divisent souvent le Saint-Laurent en plusieurs tronçons. En amont, jusqu'à la région de Trois-Rivières, l'eau est douce : c'est le tronçon fluvial. Vient ensuite l'estuaire, où l'eau douce du fleuve rencontre l'eau salée de la mer. L'estuaire s'élargit peu à peu jusqu'à atteindre plusieurs dizaines de kilomètres de large. Enfin, le golfe est une véritable mer intérieure, ouverte sur l'Atlantique.",
    "Une particularité étonne souvent les visiteurs : le Saint-Laurent « respire ». Deux fois par jour, la marée monte et descend, même à Québec, à plus de 600 kilomètres de l'océan. À certains endroits, l'écart entre la marée haute et la marée basse dépasse cinq mètres. C'est pourquoi on voit, le long des berges, de larges battures qui apparaissent et disparaissent au rythme de l'eau. Ces zones humides sont de précieux garde-manger pour les oiseaux migrateurs, comme l'oie des neiges.",
    "C'est dans l'estuaire que se produit un phénomène remarquable. Près de Tadoussac, à l'embouchure du fjord du Saguenay, des eaux profondes et très froides remontent vers la surface. Elles transportent des éléments nutritifs qui nourrissent le plancton, de minuscules organismes à la base de la chaîne alimentaire. Le krill et les petits poissons se multiplient, ce qui attire à leur tour les baleines : petits rorquals, rorquals communs et parfois même le gigantesque rorqual bleu.",
    "L'estuaire abrite aussi un résident très particulier : le béluga. Cette baleine blanche, qui peut mesurer jusqu'à quatre mètres et demi, vit normalement dans les eaux arctiques. La population du Saint-Laurent est la plus au sud du monde. On l'appelle parfois le « canari des mers » à cause des sifflements et des cliquetis qu'il émet pour communiquer. Malheureusement, le béluga du Saint-Laurent est aujourd'hui une espèce en voie de disparition : on estime qu'il n'en reste qu'environ 1 800.",
    "Plusieurs menaces expliquent ce déclin. Pendant des décennies, des produits chimiques rejetés par les usines et les villes se sont accumulés dans les sédiments du fleuve, puis dans le corps des animaux. Le bruit des navires nuit aussi aux bélugas, qui dépendent des sons pour se repérer, trouver leur nourriture et garder le contact avec leurs petits. Enfin, les changements climatiques modifient la température de l'eau et la quantité de glace en hiver, ce qui bouleverse tout l'écosystème.",
    "Le Saint-Laurent a aussi joué un rôle central dans l'histoire humaine. Bien avant l'arrivée des Européens, les peuples autochtones l'utilisaient pour se déplacer, pêcher et échanger. Les Iroquoiens du Saint-Laurent cultivaient le maïs sur ses rives, et des villages comme Stadaconé, à l'emplacement actuel de Québec, accueillaient de nombreuses familles. En 1535, Jacques Cartier remonte le fleuve jusqu'à Hochelaga, l'actuelle Montréal. Plus tard, Québec, Trois-Rivières et Montréal sont fondées sur ses rives : le fleuve est alors la principale route du pays.",
    "Aujourd'hui encore, le Saint-Laurent est une voie économique majeure. Grâce à la Voie maritime, inaugurée en 1959, des navires peuvent naviguer de l'Atlantique jusqu'au cœur des Grands Lacs en franchissant une série d'écluses. Des millions de tonnes de céréales, de minerai de fer et d'autres marchandises y circulent chaque année. Le fleuve fournit aussi l'eau potable de millions de personnes et fait vivre de nombreux pêcheurs et entreprises touristiques.",
    "Ce succès crée cependant des tensions. Plus de navires signifie plus de bruit et plus de risques d'accidents. Les villes qui grandissent sur les rives produisent plus d'eaux usées. Les scientifiques, les communautés riveraines et les gouvernements cherchent donc un équilibre entre l'économie et la protection de la nature. Par exemple, dans certaines zones de l'estuaire, on demande aux navires de ralentir pour réduire le bruit sous l'eau et le risque de collision avec les baleines.",
    "Des projets encourageants voient le jour. Le parc marin du Saguenay–Saint-Laurent protège une partie importante de l'habitat du béluga depuis 1998. Des équipes de recherche suivent les baleines grâce à des photos qui permettent de reconnaître chaque individu à ses cicatrices. Des citoyens participent aussi : ils nettoient les berges, signalent les animaux en difficulté ou choisissent des excursions d'observation respectueuses, qui gardent une bonne distance avec les baleines.",
    "Le Saint-Laurent a nourri, transporté et inspiré des générations. Il a vu passer des canots d'écorce, des voiliers et des cargos géants. Son avenir dépend maintenant des choix que nous faisons, que ce soit dans les usines, les ports ou nos propres maisons. Protéger le fleuve, c'est protéger un patrimoine vivant… et peut-être permettre aux enfants de demain d'entendre encore chanter le canari des mers.",
  ],
};

// ── Niveau 5 : nouvelle de survie (≈ 6-7 pages) ──────────────
const montagne: Texte = {
  id: "mont-albert",
  titre: "La nuit sur le mont Albert",
  genre: "Nouvelle littéraire",
  resume: "Lors d'une randonnée en Gaspésie, Éloi et sa demi-sœur Clara, qui ne s'entendent pas, se perdent dans le brouillard ; pour survivre à la nuit, ils doivent apprendre à se faire confiance.",
  paragraphes: [
    "Éloi détestait les randonnées, et il détestait encore plus les randonnées avec Clara. Depuis que sa mère et le père de Clara vivaient ensemble, on lui répétait qu'il avait « maintenant une grande sœur ». Clara avait seize ans, deux ans de plus que lui, une opinion sur tout et une façon de soupirer qui lui donnait envie de hurler. Elle, de son côté, ne se gênait pas pour dire à qui voulait l'entendre qu'elle n'avait jamais demandé de petit frère.",
    "Ce matin de septembre, dans le parc national de la Gaspésie, les parents avaient eu une idée qu'ils croyaient brillante : laisser les deux adolescents grimper ensemble le sentier du mont Albert pendant qu'eux faisaient une boucle plus courte. « Ça va vous rapprocher », avait dit la mère d'Éloi en leur tendant les sacs. Le ciel était bleu, le sentier bien balisé, et le garde du parc leur avait assuré que la météo resterait belle jusqu'au soir. Rendez-vous au stationnement à seize heures.",
    "Pendant les deux premières heures, ils ne s'étaient pas adressé la parole. Clara marchait devant, écouteurs sur les oreilles, et Éloi traînait les pieds derrière, en comptant les marches de bois. Puis la forêt de sapins a laissé place à un paysage étrange : un vaste plateau couvert de lichens et de roches, presque sans arbres, qui ressemblait davantage au Grand Nord qu'à la Gaspésie. Malgré lui, Éloi a ralenti pour regarder. Au loin, sur une pente, un petit troupeau de caribous broutait tranquillement.",
    "« Des caribous ? » a-t-il murmuré, incrédule. Clara a retiré un écouteur. « Ce sont les derniers caribous au sud du fleuve. Il en reste à peine quelques dizaines. » Éloi l'a regardée, surpris qu'elle sache ça. Elle a haussé les épaules. « J'ai fait un exposé là-dessus l'an passé. » Pendant quelques minutes, ils ont observé les animaux en silence. C'était la première fois qu'ils partageaient quelque chose sans se disputer.",
    "C'est à ce moment que le brouillard est arrivé. Il n'est pas venu doucement, comme dans les films : il a avalé le plateau en quelques minutes, comme si quelqu'un avait tiré un drap blanc sur la montagne. Les caribous ont disparu, puis les roches, puis les piquets jaunes qui marquaient le sentier. En moins d'un quart d'heure, Éloi ne voyait plus ses propres bottes. La température a chuté d'un coup, et un vent froid s'est mis à souffler.",
    "« On continue, a dit Clara. Le sentier est juste là. » Elle a avancé de quelques pas. Éloi a hésité. « On devrait rester où on est. Mon cours de plein air disait qu'en cas de brouillard, il faut s'arrêter si on ne voit plus les balises. » Clara a levé les yeux au ciel. « Ton cours de plein air, c'était dans un gymnase. » Elle est repartie. Éloi l'a suivie, parce que la seule chose plus effrayante que de marcher dans le brouillard était de rester seul dedans.",
    "Une demi-heure plus tard, ils avaient perdu le sentier. Le sol était devenu spongieux, couvert d'une mousse gorgée d'eau, et aucune balise n'apparaissait plus. Clara s'est arrêtée net. Pour la première fois de la journée, elle ne savait pas quoi dire. Éloi a sorti son téléphone : aucun réseau. La batterie indiquait 34 %. Il était quinze heures quarante. Dans vingt minutes, leurs parents commenceraient à s'inquiéter.",
    "« C'est de ta faute », a lancé Éloi, plus fort qu'il ne l'aurait voulu. Clara s'est retournée, les yeux brillants de colère, ou peut-être de peur. « C'est ça, accuse-moi. C'est tellement utile. » Puis sa voix s'est cassée. Elle s'est assise sur une roche mouillée et a caché son visage dans ses mains. Éloi est resté immobile. Il n'avait jamais vu Clara pleurer. Elle avait toujours l'air de tout savoir, de tout contrôler. Soudain, elle lui paraissait beaucoup plus jeune.",
    "Il s'est assis à côté d'elle. Il ne savait pas quoi faire de ses mains, alors il a fouillé dans son sac. Il y a trouvé ce que sa mère y avait mis, malgré ses protestations du matin : une couverture de survie argentée, une lampe frontale, un sifflet, deux barres tendres et une tuque de rechange. « Ma mère pense toujours au pire », a-t-il dit. Clara a ri à travers ses larmes. « Ce soir, ta mère est mon héroïne. »",
    "Ils ont réfléchi ensemble, pour de vrai cette fois. Éloi a rappelé ce qu'il avait appris : rester sur place pour que les secours puissent les retrouver, se protéger du vent et du froid, économiser la batterie du téléphone, siffler trois coups à intervalles réguliers, le signal international de détresse. Clara, elle, a repéré un gros rocher qui formait un petit abri contre le vent. Ils ont étendu la couverture de survie, se sont serrés l'un contre l'autre et ont partagé les barres tendres en deux parts parfaitement égales.",
    "La nuit est tombée vers dix-neuf heures trente. Le brouillard était toujours là, épais, silencieux. Toutes les quinze minutes, Éloi soufflait trois coups de sifflet dans le noir. Pour ne pas penser au froid, ils ont parlé. Clara lui a raconté le divorce de ses parents, son déménagement, l'impression de n'être chez elle nulle part. Éloi lui a avoué qu'il avait peur que sa mère l'aime moins depuis qu'elle avait une nouvelle famille. Dans le noir, c'était plus facile de dire ces choses-là.",
    "Vers vingt-deux heures, Éloi a cru entendre quelque chose. Il a retenu son souffle. Au loin, très faiblement, trois coups de sifflet ont répondu aux siens. Puis une lumière a percé le brouillard, puis une deuxième. « Ici ! a crié Clara en se levant d'un bond. On est ici ! » Éloi a allumé la lampe frontale et l'a agitée au-dessus de sa tête. Les lumières se sont rapprochées, lentement, en zigzaguant entre les roches.",
    "C'étaient deux gardes du parc, accompagnés d'un bénévole de l'équipe de recherche. « Vous avez fait exactement ce qu'il fallait, a dit le plus vieux en les enveloppant dans des couvertures de laine. Rester sur place, siffler, vous protéger du vent. Bien des adultes n'y pensent pas. Avec ce brouillard, si vous aviez continué à marcher, vous auriez pu tomber dans un ravin. » Éloi a senti Clara lui serrer le bras. Elle ne l'a pas lâché de toute la descente.",
    "Au stationnement, leurs parents les attendaient, le visage gris d'inquiétude. La mère d'Éloi les a serrés tous les deux en même temps, si fort qu'ils en ont eu le souffle coupé. Personne n'a parlé de qui avait eu raison ou tort. Ce soir-là, au chalet, Clara a posé une tasse de chocolat chaud devant Éloi sans rien dire, puis elle s'est assise à côté de lui sur le divan, comme si c'était la chose la plus naturelle du monde.",
    "Quelques semaines plus tard, de retour en ville, Éloi a reçu un message de Clara, qui était au cégep. C'était une photo floue, prise ce jour-là sur le plateau, avant le brouillard : un caribou, minuscule, au milieu des roches. En dessous, elle avait écrit : « Je l'ai fait imprimer. Elle est sur mon mur. Prochaine randonnée, c'est toi qui choisis le sentier, petit frère. » Éloi a souri. C'était la première fois qu'elle l'appelait comme ça sans que ça ressemble à une insulte.",
  ],
};

export const COMPREHENSION_LONGS: Lecture[] = [
  {
    niveau: 3,
    texte: trophee,
    questions: [
      c("Qu'est-ce qui a disparu, au début du récit ?", "Le trophée de la Coupe régionale de soccer", ["Le carnet de Naïma", "Une sculpture en plâtre", "Les clés de la vitrine"], "Paragraphe 1."),
      c("Pourquoi Naïma conclut-elle qu'on a utilisé une clé ?", "La serrure de la vitrine n'était pas forcée", ["Elle a trouvé la clé par terre", "Le concierge l'a avoué", "La vitre était cassée"], "Paragraphe 3 : c'est une déduction à partir d'un indice.", "Inférence"),
      c("Quels indices Naïma trouve-t-elle près de la vitrine ?", "Une poussière blanche et un bout de ruban adhésif bleu", ["Une trace de peinture verte", "Une chaussure et un gant", "Un message écrit à la craie"], "Paragraphe 3."),
      c("Pourquoi les élèves accusent-ils Jérémie ?", "Il avait promis que le trophée ne resterait pas aux Érables", ["Il avait les clés de la vitrine", "On l'a vu avec le trophée", "Il est le fils du concierge"], "Paragraphe 5 : une rumeur fondée sur ses paroles."),
      c("Comment Naïma prouve-t-elle que Jérémie est innocent ?", "Des photos le montrent sur scène pendant toute la soirée", ["Il le lui jure", "Son entraîneur dit qu'il est gentil", "Il a des mains propres"], "Paragraphe 6 : c'est un alibi."),
      c("Pourquoi Naïma écarte-t-elle M. Pelletier ?", "La peinture sur ses mains était verte, pas blanche", ["Il était en congrès", "Il n'a pas de clé", "Il a été vu sur scène"], "Paragraphe 7 : l'indice (poussière blanche) ne correspond pas."),
      c("Que veut dire « Les rumeurs allaient bon train » ?", "Les rumeurs se répandaient vite", ["Les rumeurs prenaient le train", "Les rumeurs étaient vraies", "Les rumeurs s'arrêtaient"], "Expression : aller bon train = avancer rapidement.", "Vocabulaire"),
      chrono(["Le trophée disparaît.", "Naïma observe la vitrine.", "Jérémie est innocenté.", "Naïma entre au local d'arts.", "Le trophée revient."], "Ordre de l'enquête, paragraphes 1 à 11."),
      c("Pourquoi Mme Ouellet avait-elle pris le trophée ?", "Pour en faire un moule pour une sculpture surprise", ["Pour le vendre", "Pour le réparer", "Pour le donner à Saint-Laurent"], "Paragraphe 10."),
      c("Quelle est la leçon de l'enquête, selon Naïma ?", "Un indice vaut mieux qu'une rumeur", ["Il ne faut jamais faire confiance aux adultes", "Les trophées n'ont pas de valeur", "Il faut toujours accuser l'équipe rivale"], "Dernier paragraphe : thème du récit.", "Thème"),
    ],
  },
  {
    niveau: 4,
    texte: fleuve,
    questions: [
      c("Où le Saint-Laurent prend-il sa source ?", "Dans le lac Ontario", ["Dans le fjord du Saguenay", "Dans l'océan Atlantique", "Au lac Saint-Jean"], "Paragraphe 2."),
      c("Comment s'appelle la partie où l'eau douce rencontre l'eau salée ?", "L'estuaire", ["Le golfe", "Le tronçon fluvial", "La Voie maritime"], "Paragraphe 3."),
      c("Que veut dire l'auteur quand il écrit que le fleuve « respire » ?", "Que la marée monte et descend deux fois par jour", ["Que l'eau produit de l'oxygène", "Que le fleuve s'assèche l'été", "Que les baleines respirent à la surface"], "Paragraphe 4 : c'est une image (personnification) pour parler des marées.", "Figures de style"),
      c("Pourquoi y a-t-il beaucoup de baleines près de Tadoussac ?", "Des eaux froides riches en nutriments y nourrissent le plancton", ["L'eau y est plus chaude", "Les bateaux leur donnent à manger", "Elles y viennent pour mettre bas en hiver"], "Paragraphe 5 : chaîne de causes (nutriments → plancton → krill → baleines).", "Cause et conséquence"),
      c("Pourquoi appelle-t-on le béluga le « canari des mers » ?", "À cause des sons qu'il émet pour communiquer", ["Parce qu'il est jaune", "Parce qu'il vole hors de l'eau", "Parce qu'il est très petit"], "Paragraphe 6."),
      c("Laquelle n'est PAS une menace pour le béluga, selon le texte ?", "Les caribous de la Gaspésie", ["Les produits chimiques accumulés", "Le bruit des navires", "Les changements climatiques"], "Paragraphe 7 : trois menaces sont nommées ; les caribous n'y sont pas.", "Repérage"),
      c("En quelle année Jacques Cartier remonte-t-il le fleuve jusqu'à Hochelaga ?", "En 1535", ["En 1959", "En 1998", "En 1608"], "Paragraphe 8."),
      c("À quoi sert la Voie maritime inaugurée en 1959 ?", "À permettre aux navires d'aller jusqu'aux Grands Lacs grâce à des écluses", ["À protéger les bélugas", "À fournir de l'eau potable", "À relier Québec et Lévis"], "Paragraphe 9."),
      c("Le paragraphe 10 présente surtout…", "un conflit entre l'économie et la protection de la nature", ["l'histoire de Jacques Cartier", "la description du béluga", "la conclusion du texte"], "« Ce succès crée cependant des tensions » : le paragraphe oppose deux besoins.", "Structure du texte"),
      c("Selon la conclusion, de quoi dépend l'avenir du fleuve ?", "Des choix que nous faisons", ["Uniquement des scientifiques", "De la Voie maritime", "Du nombre de touristes"], "Paragraphe 12."),
    ],
  },
  {
    niveau: 5,
    texte: montagne,
    questions: [
      c("Au début, quelle est la relation entre Éloi et Clara ?", "Ils ne s'entendent pas", ["Ils sont inséparables", "Ils ne se connaissent pas", "Ils sont amoureux"], "Paragraphe 1.", "Personnages"),
      c("Pourquoi les parents les envoient-ils marcher ensemble ?", "Pour qu'ils se rapprochent", ["Pour qu'ils trouvent des caribous", "Parce qu'ils sont malades", "Pour qu'ils fassent un exposé"], "Paragraphe 2 : « Ça va vous rapprocher »."),
      c("Quel moment est le premier signe de rapprochement entre eux ?", "L'observation des caribous", ["L'arrivée du brouillard", "La dispute sur le sentier", "Le retour au stationnement"], "Paragraphe 4 : « la première fois qu'ils partageaient quelque chose sans se disputer ».", "Personnages"),
      c("« Le brouillard a avalé le plateau » est…", "une métaphore (personnification)", ["une comparaison", "une énumération", "une hyperbole"], "Le brouillard est décrit comme un être qui avale : c'est une figure de style sans « comme ».", "Figures de style"),
      c("Pourquoi Éloi suit-il Clara malgré son doute ?", "Il a encore plus peur de rester seul", ["Il pense qu'elle a raison", "Elle le force", "Il voit les balises"], "Paragraphe 6 : « la seule chose plus effrayante que de marcher dans le brouillard était de rester seul dedans ».", "Inférence"),
      c("Que révèle la réaction de Clara au paragraphe 8 ?", "Derrière son assurance, elle a peur elle aussi", ["Elle est fâchée contre ses parents", "Elle est blessée à la jambe", "Elle veut rentrer seule"], "Elle pleure : Éloi découvre une autre facette d'elle.", "Personnages"),
      c("Quel est le signal international de détresse mentionné ?", "Trois coups de sifflet", ["Une lumière rouge", "Un feu de camp", "Deux appels téléphoniques"], "Paragraphe 10."),
      chrono(["Ils voient des caribous.", "Le brouillard arrive.", "Ils perdent le sentier.", "Ils s'abritent sous le rocher.", "Les gardes les retrouvent."], "Ordre des paragraphes 3 à 13."),
      c("Selon le garde, quel danger ont-ils évité en restant sur place ?", "Tomber dans un ravin", ["Rencontrer un ours", "Manquer de nourriture", "Se faire voler leurs sacs"], "Paragraphe 13."),
      c("Que montre la dernière phrase (« petit frère ») ?", "Leur relation a vraiment changé", ["Clara se moque encore d'Éloi", "Éloi est fâché", "Clara ne veut plus le revoir"], "Le même mot change de sens : il devient affectueux.", "Thème"),
    ],
  },
];

export const REDACTIONS_LONGS: Record<string, QuestionRedaction[]> = {
  trophee: [
    r("Explique comment Naïma a résolu l'enquête : quels indices l'ont menée au local d'arts plastiques ?", [
      { idee: "la poussière blanche (plâtre)", mots: ["poussiere", "platre", "blanc", "craie"], siAbsent: "Parle de la poussière blanche sur la vitrine : c'était du plâtre (paragraphes 3 et 8)." },
      { idee: "le ruban adhésif bleu", mots: ["ruban", "adhesif", "bleu"], siAbsent: "Parle du ruban adhésif bleu trouvé au sol, retrouvé dans le local d'arts (paragraphes 3 et 8)." },
      { idee: "Mme Ouellet avait une clé", mots: ["cle", "ouellet", "enseignante"], siAbsent: "Rappelle que Mme Ouellet faisait partie des trois personnes qui avaient une clé (paragraphe 4)." },
    ], "Naïma a remarqué une poussière blanche et un ruban adhésif bleu près de la vitrine. Dans le local d'arts plastiques, elle a vu des moules en plâtre et des rouleaux de ruban bleu. De plus, Mme Ouellet avait une clé de la vitrine."),
    r("Les élèves ont accusé Jérémie trop vite. Selon toi, pourquoi les rumeurs sont-elles dangereuses ? Appuie-toi sur le texte.", [
      { idee: "une rumeur peut accuser un innocent", mots: ["innocent", "injuste", "accus", "faux", "tort"], siAbsent: "Explique que Jérémie était innocent : une rumeur peut faire accuser quelqu'un à tort." },
      { idee: "il faut vérifier avec des preuves", mots: ["preuve", "indice", "verifi", "photo", "alibi"], siAbsent: "Montre que Naïma a vérifié avec des preuves (les photos du tournoi) au lieu de croire la rumeur." },
    ], "Les rumeurs sont dangereuses parce qu'elles peuvent faire accuser un innocent, comme Jérémie. Naïma, elle, a vérifié avec des preuves : les photos montraient qu'il était sur scène."),
  ],
  "saint-laurent": [
    r("Explique la chaîne de causes qui attire les baleines près de Tadoussac.", [
      { idee: "des eaux froides et profondes remontent", mots: ["remont", "profond", "froid", "saguenay"], siAbsent: "Commence par le début : des eaux profondes et froides remontent à la surface près du Saguenay (paragraphe 5)." },
      { idee: "les nutriments nourrissent le plancton", mots: ["nutriment", "plancton", "nourri"], siAbsent: "Explique l'étape suivante : ces eaux apportent des nutriments qui nourrissent le plancton." },
      { idee: "le krill et les poissons attirent les baleines", mots: ["krill", "poisson", "baleine"], siAbsent: "Termine la chaîne : le krill et les petits poissons se multiplient, ce qui attire les baleines." },
    ], "Près de Tadoussac, des eaux profondes et froides remontent à la surface. Elles apportent des nutriments qui nourrissent le plancton. Le krill et les petits poissons se multiplient alors, et ils attirent les baleines.", 20),
    r("Nomme deux menaces pour le béluga et une solution présentée dans le texte.", [
      { idee: "deux menaces (produits chimiques, bruit, climat)", mots: ["chimique", "bruit", "navire", "climat", "pollution", "temperature"], siAbsent: "Nomme les menaces du paragraphe 7 : produits chimiques, bruit des navires, changements climatiques." },
      { idee: "une solution (ralentir les navires, parc marin, recherche, citoyens)", mots: ["ralent", "parc marin", "protege", "photo", "nettoy", "distance", "recherche"], siAbsent: "Ajoute une solution des paragraphes 10 et 11 : faire ralentir les navires, le parc marin, nettoyer les berges…" },
    ], "Le béluga est menacé par les produits chimiques accumulés dans le fleuve et par le bruit des navires. Pour le protéger, on demande aux navires de ralentir dans certaines zones et on a créé le parc marin du Saguenay–Saint-Laurent."),
  ],
  "mont-albert": [
    r("Comment la relation entre Éloi et Clara évolue-t-elle du début à la fin ? Donne un exemple du début et un exemple de la fin.", [
      { idee: "au début, ils ne s'entendent pas", mots: ["deteste", "dispute", "pas", "soupir", "jamais demande", "parle pas", "entend"], siAbsent: "Décris le début : ils ne se parlent pas et se détestent presque (paragraphes 1 et 3)." },
      { idee: "pendant la nuit, ils se confient et s'entraident", mots: ["confi", "parl", "entraid", "partag", "serr", "ensemble", "barre"], siAbsent: "Parle de la nuit : ils partagent la nourriture, se serrent pour avoir chaud et se confient (paragraphes 10 et 11)." },
      { idee: "à la fin, Clara l'appelle affectueusement « petit frère »", mots: ["petit frere", "chocolat", "photo", "affect", "frere"], siAbsent: "Décris la fin : le chocolat chaud, la photo du caribou, « petit frère » dit avec affection (paragraphes 14 et 15)." },
    ], "Au début, Éloi et Clara se détestent et ne se parlent pas pendant la randonnée. Pendant la nuit, ils s'entraident et se confient leurs peurs. À la fin, Clara lui apporte un chocolat chaud et l'appelle affectueusement « petit frère ».", 25),
    r("Qui avait raison quand le brouillard est arrivé : Éloi ou Clara ? Justifie avec le texte.", [
      { idee: "Éloi avait raison (il fallait s'arrêter)", mots: ["eloi", "arret", "rester", "pas avancer"], siAbsent: "Dis qui avait raison : Éloi, qui voulait s'arrêter quand on ne voyait plus les balises." },
      { idee: "la preuve : le garde confirme le danger du ravin", mots: ["garde", "ravin", "danger", "perdu", "sentier"], siAbsent: "Donne la preuve : ils ont perdu le sentier, et le garde dit qu'ils auraient pu tomber dans un ravin." },
    ], "Éloi avait raison, car il fallait s'arrêter quand on ne voyait plus les balises. En continuant, ils ont perdu le sentier, et le garde explique qu'en marchant dans le brouillard, ils auraient pu tomber dans un ravin."),
  ],
};
