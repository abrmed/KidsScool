// Lecture — 4 nouveaux textes (2026-12-02), plus longs à chaque niveau. Tous ORIGINAUX, écrits pour KidsSchool.
// Facile : récit · Intermédiaire : texte informatif · Difficile : lettre ouverte (argumentatif) et nouvelle.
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

// ── Facile : récit (≈ 1 ½ page) ──────────────────────────────
const biscuit: Texte = {
  id: "biscuit",
  titre: "Biscuit, le chien qui ne voulait pas sortir",
  genre: "Récit",
  resume: "Mathis fait du bénévolat dans un refuge et s'attache à Biscuit, un chien craintif que personne ne remarque ; sa patience finit par changer le destin du chien.",
  paragraphes: [
    "Tous les samedis matin, Mathis prenait l'autobus 33 jusqu'au refuge pour animaux de son quartier. Il avait treize ans, juste assez pour être bénévole avec la permission de ses parents. Son travail n'avait rien de spectaculaire : remplir les bols d'eau, laver les couvertures, promener les chiens dans la cour. Pourtant, c'était le meilleur moment de sa semaine.",
    "Dans la dernière cage du couloir vivait un chien beige aux oreilles tombantes. Sur sa fiche, quelqu'un avait écrit : « Biscuit, 4 ans. Très craintif. » Quand les visiteurs passaient, Biscuit se cachait au fond de sa cage, le dos tourné, et tremblait. Les familles s'arrêtaient devant les chiots qui jappaient et remuaient la queue. Personne ne regardait la dernière cage.",
    "« Il a été abandonné deux fois, a expliqué Josée, la responsable du refuge. Il n'a plus confiance en personne. Ne sois pas déçu s'il refuse de sortir. » Mathis a hoché la tête. Il ne savait pas grand-chose des chiens, mais il savait ce que c'était, être le nouveau à l'école et manger seul à la cafétéria.",
    "Le premier samedi, il s'est simplement assis par terre devant la cage, un livre à la main, et il a lu à voix basse pendant vingt minutes. Biscuit ne s'est pas retourné. Le deuxième samedi, Mathis a recommencé. Le troisième, une oreille beige a bougé. Le quatrième, Biscuit s'est couché face à lui, le museau entre les pattes, et l'a écouté lire jusqu'à la fin du chapitre.",
    "Un mois plus tard, Mathis a ouvert la porte de la cage sans rien dire et il a attendu. Après de longues minutes, Biscuit a avancé une patte, puis l'autre. Il a reniflé la main de Mathis, très lentement, comme s'il vérifiait une vieille promesse. Ce jour-là, ils ont fait le tour de la cour ensemble. Biscuit restait collé contre sa jambe, mais sa queue bougeait un peu.",
    "Un samedi de novembre, une dame aux cheveux gris est entrée au refuge. Elle vivait seule depuis peu et cherchait « un chien calme, pas un champion de course ». Josée a jeté un coup d'œil vers Mathis. Il a compris. Il a présenté Biscuit à la dame en lui expliquant tout : qu'il fallait parler doucement, ne pas faire de gestes brusques, et lui laisser le temps.",
    "Quand Biscuit est parti avec sa nouvelle maîtresse, Mathis a eu un pincement au cœur. Mais trois semaines plus tard, Josée lui a tendu une enveloppe. À l'intérieur, il y avait une photo : Biscuit, couché sur un tapis rouge devant un foyer, la tête sur les genoux de la dame. Au dos, une écriture tremblante disait : « Merci de lui avoir appris à faire confiance. Il dort au pied de mon lit. » Mathis a collé la photo dans son casier. Le samedi suivant, il est retourné au refuge et s'est assis devant une autre cage.",
  ],
};

// ── Intermédiaire : texte informatif (≈ 2 ½ pages) ───────────
const erable: Texte = {
  id: "erable",
  titre: "Le sirop d'érable : de l'arbre à la table",
  genre: "Texte informatif",
  resume: "D'où vient le sirop d'érable ? Le texte explique le rôle du gel et du dégel, la récolte de la sève, la transformation en sirop, la place du Québec dans le monde et les défis causés par le climat.",
  paragraphes: [
    "Chaque printemps, une odeur sucrée flotte au-dessus des érablières du Québec. Pendant quelques semaines, des milliers de producteurs travaillent jour et nuit pour transformer un liquide presque transparent en un sirop doré que l'on retrouve sur les crêpes du monde entier. Mais comment un arbre peut-il produire une telle douceur ? Pour le comprendre, il faut remonter dans le temps… et sous l'écorce.",
    "Tout commence l'été précédent. Grâce à ses feuilles, l'érable à sucre fabrique des sucres à partir de la lumière du soleil : c'est la photosynthèse. L'arbre ne dépense pas toute cette énergie. Il en met une partie en réserve, sous forme d'amidon, dans son tronc et ses racines. Tout l'hiver, ces réserves dorment, comme des provisions rangées dans un garde-manger.",
    "Au printemps, quand les nuits sont encore froides mais que les journées dépassent le point de congélation, le garde-manger s'ouvre. L'amidon se transforme en sucre, qui se mélange à l'eau puisée par les racines : c'est la sève. Le phénomène du gel et du dégel agit alors comme une pompe. La nuit, le froid crée une sorte d'aspiration qui fait monter l'eau dans l'arbre ; le jour, la chaleur fait augmenter la pression à l'intérieur du tronc, et la sève s'écoule par la moindre ouverture. Sans cette alternance, il n'y aurait pas de saison des sucres.",
    "Pour récolter la sève, le producteur perce un petit trou dans le tronc : c'est l'entaille. Autrefois, on y plantait un chalumeau de bois ou de métal et on accrochait une chaudière que l'on vidait à la main, souvent en raquettes dans la neige. Aujourd'hui, la plupart des grandes érablières utilisent un réseau de tubulures de plastique qui relie les arbres entre eux et conduit la sève jusqu'à la cabane, parfois à l'aide d'une pompe. Un seul érable ne reçoit qu'une ou deux entailles, pour ne pas l'épuiser.",
    "La sève qui sort de l'arbre ne goûte presque rien : elle contient environ 2 à 3 % de sucre seulement. Pour obtenir du sirop, il faut retirer la plus grande partie de l'eau. On fait donc bouillir la sève dans un évaporateur, une longue casserole chauffée au bois, au mazout ou à l'électricité. Il faut en moyenne une quarantaine de litres de sève pour produire un seul litre de sirop ! C'est pendant cette longue cuisson que le liquide prend sa couleur dorée et son goût caramélisé.",
    "Le producteur doit surveiller la cuisson de près. Le sirop est prêt lorsqu'il bout à environ quatre degrés au-dessus du point d'ébullition de l'eau. S'il est retiré trop tôt, il est trop liquide et peut fermenter ; trop tard, il risque de cristalliser au fond des contenants. En continuant de chauffer, on obtient d'autres produits : la tire, que l'on étend sur la neige et que l'on enroule sur un bâton, puis le beurre et le sucre d'érable.",
    "Bien avant l'arrivée des Européens, les peuples autochtones du nord-est de l'Amérique savaient récolter l'eau d'érable. Ils entaillaient les arbres et faisaient évaporer la sève, entre autres en y plongeant des pierres chauffées dans le feu. Les colons français ont appris ces techniques à leur contact, puis les ont adaptées avec leurs chaudrons de fer. La cabane à sucre est ainsi devenue une tradition québécoise, avec ses repas copieux, ses fèves au lard, son jambon et ses chansons.",
    "Aujourd'hui, le Québec est de loin le plus grand producteur de sirop d'érable de la planète : environ sept bouteilles sur dix vendues dans le monde viennent d'ici. Pour éviter que les prix varient trop d'une année à l'autre, les producteurs québécois gardent même une réserve de sirop, entreposée dans d'immenses barils. Les bonnes années, on la remplit ; lors des mauvaises récoltes, on y puise.",
    "Cette industrie fait cependant face à un défi de taille : les changements climatiques. La saison des sucres dépend entièrement de l'alternance entre le gel et le dégel. Des printemps trop chauds, des redoux en plein hiver ou des sécheresses pendant l'été peuvent réduire la quantité de sève et sa teneur en sucre. Des chercheurs étudient la santé des érablières et aident les producteurs à s'adapter, par exemple en entaillant plus tôt ou en protégeant la diversité des arbres de la forêt.",
    "La prochaine fois que vous verserez du sirop sur vos crêpes, pensez au long voyage qu'il a fait : la lumière d'un été, un hiver de patience, des nuits glaciales et des journées tièdes, des heures d'évaporation… et des siècles de savoir-faire. Chaque goutte est un petit morceau de printemps québécois.",
  ],
};

// ── Difficile : lettre ouverte, texte argumentatif (≈ 3 ½ pages) ──
const devoirs: Texte = {
  id: "devoirs",
  titre: "Lettre ouverte : faut-il abolir les devoirs ?",
  genre: "Texte argumentatif (lettre ouverte)",
  resume: "Une élève de 2e secondaire répond au conseil d'établissement qui songe à abolir les devoirs : elle défend une position nuancée, réfute les arguments adverses et propose une solution.",
  paragraphes: [
    "Mesdames et Messieurs les membres du conseil d'établissement,",
    "Je m'appelle Rosalie Tremblay et je suis en 2e secondaire. Lors de votre dernière réunion, vous avez discuté de la possibilité d'abolir complètement les devoirs dans notre école. La nouvelle a fait le tour des corridors en une heure. Plusieurs de mes amis ont crié victoire ; d'autres, surtout des parents, s'inquiètent. J'ai pris le temps d'y réfléchir, d'interroger des élèves et des enseignants, et j'en suis arrivée à une conclusion qui surprendra peut-être : il ne faut pas abolir les devoirs. Il faut les transformer.",
    "Je comprends d'abord les arguments de ceux qui veulent les éliminer. Plusieurs élèves sont épuisés. Entre l'école, le sport, les cours de musique, les tâches à la maison et, pour certains, un emploi à temps partiel, les soirées sont courtes. Quand un élève passe deux heures à faire des exercices qu'il ne comprend pas, seul à la table de la cuisine, le devoir ne lui apprend rien : il le décourage. De plus, tous les élèves ne disposent pas des mêmes conditions à la maison. Certains ont un bureau tranquille et des parents disponibles pour les aider ; d'autres partagent une petite pièce bruyante avec leurs frères et sœurs, ou leurs parents travaillent le soir. Les devoirs peuvent donc creuser les écarts plutôt que de les réduire. Ces arguments sont sérieux, et je ne les balaie pas du revers de la main.",
    "Pourtant, abolir tous les devoirs serait une erreur, pour trois raisons.",
    "Premièrement, certains apprentissages exigent de la répétition. Personne ne devient bon au basketball en regardant un match une fois par semaine : il faut lancer des centaines de ballons. De la même façon, on ne maîtrise pas les verbes irréguliers anglais ou les équations en les voyant une seule fois en classe. Une courte pratique régulière, à la maison, permet de fixer ce que l'on a appris avant de l'oublier. Les enseignants que j'ai interrogés sont unanimes : la différence se voit dans les évaluations.",
    "Deuxièmement, les devoirs développent l'autonomie. Au cégep, à l'université ou au travail, personne ne nous dira exactement quoi faire à chaque minute. Il faudra planifier, gérer son temps, se motiver seul. Le secondaire est le bon moment pour apprendre ces habiletés, pendant que l'on a encore des adultes pour nous guider et que les erreurs ne coûtent pas trop cher. Organiser son agenda pour remettre un travail à temps, c'est aussi une forme d'apprentissage.",
    "Troisièmement, les devoirs créent un lien entre l'école et la famille. Quand je lis un texte à voix haute à mon père ou que j'explique à ma grand-mère comment calculer une aire, ils savent ce que j'apprends et ils peuvent m'encourager. Sans devoirs, plusieurs parents n'auraient presque aucune idée de ce qui se passe en classe.",
    "Certains me répondront que la pratique peut se faire entièrement à l'école. C'est vrai en partie, et je le souhaite. Mais nos périodes sont déjà pleines, et le temps en classe est précieux pour les explications, les discussions et les projets d'équipe, qu'on ne peut pas faire seul chez soi. D'autres diront que le problème des inégalités rend les devoirs injustes. Je suis d'accord : c'est justement pourquoi il faut changer la façon de les donner, et non les faire disparaître pour tout le monde.",
    "Je propose donc trois changements simples. D'abord, limiter le temps : pas plus de trente minutes par soir, toutes matières confondues, ce qui oblige les enseignants à se coordonner. Ensuite, donner des devoirs utiles, que l'élève est capable de faire seul parce que la matière a été bien expliquée en classe. Enfin, ouvrir la bibliothèque après les cours, avec des élèves plus vieux ou des enseignants disponibles, pour ceux qui n'ont pas un endroit calme ou de l'aide à la maison. Ces mesures coûtent peu et répondent aux inquiétudes des deux côtés.",
    "On dit souvent que les jeunes veulent simplement en faire moins. Ce n'est pas mon cas, ni celui de la plupart des élèves avec qui j'ai discuté. Nous voulons en faire mieux. Un devoir de quinze minutes qui a du sens vaut mieux que deux heures de copie sans réfléchir. Abolir les devoirs, ce serait jeter le bébé avec l'eau du bain ; les repenser, ce serait faire confiance à la fois aux élèves et à leurs enseignants.",
    "Je vous remercie de votre attention et j'espère que la voix des élèves sera entendue lors de votre prochaine réunion.",
    "Rosalie Tremblay, élève de 2e secondaire",
  ],
};

// ── Difficile : nouvelle (≈ 4 ½ pages) ───────────────────────
const radio: Texte = {
  id: "radio",
  titre: "La radio de grand-papa Rosaire",
  genre: "Nouvelle",
  resume: "Léonie, 14 ans, découvre dans le sous-sol de son grand-père, atteint de la maladie d'Alzheimer, sa vieille radio d'amateur et son carnet ; en apprenant le morse, elle retrouve un ami oublié et un moment de complicité avec lui.",
  paragraphes: [
    "Depuis que grand-papa Rosaire vivait avec eux, la maison avait changé de rythme. Il y avait des pilules à heures fixes, des portes qu'on verrouillait le soir et des questions qu'il répétait dix fois par jour. « Quelle heure est-il ? Est-ce que ta grand-mère est rentrée ? » Grand-maman était morte depuis six ans. Au début, Léonie le lui rappelait. Maintenant, elle répondait seulement : « Pas encore, grand-papa. » Sa mère disait que c'était plus doux ainsi. Léonie trouvait surtout que c'était plus triste.",
    "La maladie d'Alzheimer lui volait ses souvenirs comme une marée qui monte, un peu plus chaque semaine. Certains jours, il appelait Léonie par le nom de sa mère. D'autres jours, il restait assis près de la fenêtre, les mains immobiles sur les genoux, le regard perdu au-delà de la cour. Léonie avait quatorze ans et ne savait plus quoi lui dire. Alors, de plus en plus, elle ne disait rien.",
    "Un dimanche de pluie, sa mère lui a demandé d'aller chercher des pots Mason dans le sous-sol. Derrière les boîtes de décorations de Noël, Léonie a remarqué une forme recouverte d'une vieille nappe à carreaux. Elle a soulevé le tissu. Dessous, il y avait un appareil de métal gris couvert de boutons ronds et de cadrans à aiguilles, un micro sur pied et une petite manette de bois et de laiton. À côté, un carnet à couverture noire, gonflé par l'humidité.",
    "Sur la première page, d'une écriture penchée et soignée, on pouvait lire : « Journal de station – VE2 R. Tremblay – 1962. » Les pages suivantes étaient remplies de colonnes : des dates, des heures, des suites de lettres et de chiffres, des noms de villes. Rimouski. Halifax. Reykjavik. Buenos Aires. Et partout, revenant comme un refrain, la même inscription : « VE2 GBX – Gaston – Gaspé – 73 ! »",
    "« C'est la radio de ton grand-père, a dit sa mère en descendant l'escalier. Il était radioamateur. Quand j'étais petite, il passait ses soirées à parler avec le monde entier. Ta grand-mère disait qu'il connaissait mieux les gens d'Islande que nos voisins. » Elle a souri, puis son sourire s'est éteint. « Il n'y a pas touché depuis des années. Je pensais qu'on l'avait donnée. »",
    "Ce soir-là, Léonie n'a pas pu dormir. Elle a cherché sur Internet ce que voulaient dire les mystérieux codes du carnet. Elle a appris que chaque radioamateur possède un indicatif unique, comme une adresse : VE2 désignait le Québec. Elle a appris que « 73 » signifiait « meilleures salutations » dans le langage des radioamateurs. Et elle a découvert que la petite manette de bois servait à envoyer du morse, ce code fait de points et de traits qui avait traversé les océans bien avant les téléphones cellulaires.",
    "Pendant deux semaines, elle s'est entraînée en cachette. Elle tapait des points et des traits sur le coin de son bureau avec un crayon, s'endormait en récitant l'alphabet : « A, point trait. B, trait point point point. » Elle a trouvé un club de radioamateurs de sa région, dont le président, un monsieur jovial à la barbe blanche, a accepté de venir vérifier le vieil appareil. « Une belle machine, a-t-il dit en soufflant sur la poussière. Il faut changer deux lampes et un câble, mais elle a encore de la voix. »",
    "Le samedi suivant, la radio est montée au salon. Léonie l'a installée sur la table, près de la fenêtre où son grand-père passait ses journées. Quand elle l'a allumée, les cadrans se sont éclairés d'une lueur orangée et un souffle grésillant a rempli la pièce. Grand-papa Rosaire a tourné la tête. Pour la première fois depuis des semaines, son regard s'est accroché à quelque chose.",
    "Il s'est levé, lentement, en s'appuyant sur les accoudoirs. Il s'est approché de la table, a posé sa main sur la manette de bois, et ses doigts, qui tremblaient d'habitude en tenant une cuillère, se sont mis à bouger avec une précision étonnante. Ti-ti-ti-taa. Ti. Léonie retenait son souffle. Elle reconnaissait les lettres, une à une, comme on reconnaît une chanson dès les premières notes. V… E… 2… Ce n'était pas son propre indicatif : il appelait quelqu'un.",
    "« VE2 GBX… », a murmuré Léonie. Elle a cherché sur le site du club, le cœur battant. L'indicatif existait toujours. Avec l'aide du président, elle a envoyé un message à l'adresse inscrite : « Bonjour, je suis la petite-fille de Rosaire Tremblay. Il ne se souvient plus de beaucoup de choses, mais il se souvient de vous. »",
    "La réponse est arrivée trois jours plus tard. Gaston avait quatre-vingt-sept ans. Il vivait toujours à Gaspé, près de la mer, et sa radio fonctionnait encore. Il proposait un rendez-vous, comme dans le temps : le dimanche suivant, à dix-neuf heures, sur la même fréquence que dans le carnet.",
    "Le dimanche, toute la famille s'est réunie au salon. À dix-neuf heures précises, la radio a crépité. Une voix éraillée, lointaine, portée par des centaines de kilomètres de forêts et de vagues, a percé le grésillement : « VE2 R. Tremblay, ici VE2 GBX… Rosaire, mon vieux, est-ce que tu m'entends ? » Grand-papa s'est penché vers le micro. Il a fermé les yeux. Puis il a répondu, d'une voix claire que Léonie ne lui connaissait plus : « Gaston ! T'en as mis, du temps ! »",
    "Ils ont parlé vingt minutes. Grand-papa ne se souvenait pas de ce qu'il avait mangé à midi, mais il se rappelait la tempête de 1967 où ils s'étaient relayés toute la nuit pour transmettre les messages d'un bateau en difficulté. Il riait. Sa mère pleurait dans la cuisine, sans bruit. Léonie, elle, notait tout dans le carnet noir, à la suite des dernières lignes écrites soixante ans plus tôt.",
    "Le lendemain, grand-papa a demandé encore une fois si grand-maman était rentrée. Léonie a répondu : « Pas encore. » La maladie n'avait pas reculé ; elle savait qu'elle ne reculerait pas. Mais le soir, après le souper, il s'est assis près de la radio et lui a fait signe d'approcher. Il a pris sa main, l'a posée sur la manette de bois et, doigt par doigt, il lui a montré comment taper un seul message. Trois points, trois traits, trois points. Puis deux chiffres. Léonie a souri. Elle les connaissait par cœur : 73.",
  ],
};

export const COMPREHENSION_NOUVEAUX: Lecture[] = [
  {
    niveau: 2,
    texte: biscuit,
    questions: [
      c("Que fait Mathis tous les samedis matin ?", "Il fait du bénévolat dans un refuge pour animaux", ["Il joue au hockey", "Il travaille dans une animalerie", "Il promène le chien de son voisin"], "Paragraphe 1."),
      c("Pourquoi Biscuit se cache-t-il quand les visiteurs passent ?", "Il a été abandonné deux fois et n'a plus confiance", ["Il est malade", "Il n'aime pas les enfants", "Il dort toute la journée"], "Paragraphe 3 : Josée explique son passé.", "Cause et conséquence"),
      c("Pourquoi Mathis comprend-il Biscuit ?", "Il sait ce que c'est d'être seul et nouveau", ["Il a déjà eu un chien craintif", "Il veut devenir vétérinaire", "Josée lui a tout expliqué"], "Paragraphe 3 : il pense à la cafétéria.", "Inférence"),
      c("Que fait Mathis pour apprivoiser Biscuit ?", "Il s'assoit devant la cage et lit à voix basse", ["Il lui donne des biscuits", "Il le force à sortir", "Il joue de la musique forte"], "Paragraphe 4."),
      chrono(["Biscuit bouge une oreille.", "Biscuit se couche face à Mathis.", "Biscuit sort de la cage.", "Une dame adopte Biscuit.", "Mathis reçoit une photo."], "Ordre des paragraphes 4 à 7."),
      c("« Comme s'il vérifiait une vieille promesse » est…", "une comparaison", ["une métaphore", "une énumération", "un dialogue"], "Le mot « comme » relie deux éléments.", "Figures de style"),
      c("Que cherche la dame aux cheveux gris ?", "Un chien calme", ["Un chiot qui jappe", "Un chien de garde", "Un chien de course"], "Paragraphe 6."),
      c("Que veut dire « avoir un pincement au cœur » ?", "Ressentir un peu de tristesse", ["Avoir mal à la poitrine", "Être très en colère", "Être soulagé"], "Expression : une petite peine.", "Vocabulaire"),
      c("Que montre la photo envoyée à Mathis ?", "Biscuit heureux et calme chez la dame", ["Biscuit de retour au refuge", "La dame et Josée", "Mathis et Biscuit dans la cour"], "Paragraphe 7."),
      c("Que montre la dernière phrase du récit ?", "Mathis va aider un autre animal craintif", ["Mathis arrête le bénévolat", "Mathis veut reprendre Biscuit", "Mathis adopte un chat"], "Il s'assoit devant une autre cage : il recommence.", "Inférence"),
    ],
  },
  {
    niveau: 3,
    texte: erable,
    questions: [
      c("Où l'érable garde-t-il ses réserves pendant l'hiver ?", "Dans son tronc et ses racines, sous forme d'amidon", ["Dans ses feuilles", "Dans la neige autour de lui", "Dans ses bourgeons, sous forme d'eau"], "Paragraphe 2."),
      c("Quelles conditions faut-il pour que la sève coule ?", "Des nuits sous zéro et des journées au-dessus de zéro", ["Des journées très chaudes", "Un hiver sans neige", "De la pluie abondante"], "Paragraphe 3 : l'alternance gel-dégel."),
      c("Le gel et le dégel « agissent comme une pompe ». Cette phrase…", "compare un phénomène naturel à une machine", ["décrit une vraie pompe installée dans l'arbre", "explique la photosynthèse", "parle des tubulures de plastique"], "C'est une comparaison qui aide à comprendre.", "Figures de style"),
      c("Comment s'appelle le petit trou percé dans le tronc ?", "L'entaille", ["Le chalumeau", "L'évaporateur", "La chaudière"], "Paragraphe 4."),
      c("Pourquoi faut-il environ 40 litres de sève pour 1 litre de sirop ?", "La sève contient très peu de sucre et beaucoup d'eau", ["Une partie de la sève est jetée", "Le sirop prend de l'expansion", "Les arbres donnent peu de sève"], "Paragraphe 5 : seulement 2 à 3 % de sucre.", "Cause et conséquence"),
      c("Qu'arrive-t-il si le sirop est retiré du feu trop tôt ?", "Il est trop liquide et peut fermenter", ["Il cristallise", "Il devient de la tire", "Il devient noir"], "Paragraphe 6."),
      c("Qui récoltait l'eau d'érable avant l'arrivée des Européens ?", "Les peuples autochtones", ["Les colons français", "Les producteurs islandais", "Personne"], "Paragraphe 7."),
      c("Pourquoi les producteurs québécois gardent-ils une réserve de sirop ?", "Pour éviter que les prix varient trop selon les récoltes", ["Pour le vieillir comme du vin", "Pour le jeter s'il est mauvais", "Pour le donner aux cabanes à sucre"], "Paragraphe 8."),
      c("Le paragraphe 9 présente surtout…", "un problème et des pistes de solution", ["une recette", "l'histoire de la cabane à sucre", "la description d'un érable"], "Défi (changements climatiques) + adaptation (entailler plus tôt…).", "Structure du texte"),
      c("Quel est le but principal de ce texte ?", "Informer sur la production du sirop d'érable", ["Convaincre d'acheter du sirop", "Raconter l'histoire d'une famille", "Donner une recette de crêpes"], "C'est un texte informatif.", "Intention de l'auteur"),
    ],
  },
  {
    niveau: 4,
    texte: devoirs,
    questions: [
      c("À qui s'adresse cette lettre ?", "Aux membres du conseil d'établissement", ["Aux élèves de 2e secondaire", "Au ministre de l'Éducation", "Aux parents de Rosalie"], "Formule d'appel (paragraphe 1).", "Situation de communication"),
      c("Quelle est la thèse de Rosalie ?", "Il ne faut pas abolir les devoirs, mais les transformer", ["Il faut abolir tous les devoirs", "Il faut doubler les devoirs", "Les devoirs n'ont aucune importance"], "Fin du paragraphe 2.", "Thèse"),
      c("Au paragraphe 3, que fait Rosalie ?", "Elle présente les arguments du camp adverse", ["Elle donne sa conclusion", "Elle raconte une anecdote", "Elle présente sa solution"], "« Je comprends d'abord les arguments de ceux qui veulent les éliminer ».", "Structure du texte"),
      c("Quel est son premier argument ?", "Certains apprentissages exigent de la répétition", ["Les devoirs développent l'autonomie", "Les devoirs relient l'école et la famille", "Les élèves sont trop fatigués"], "Paragraphe 5 : « Premièrement… »."),
      c("Pourquoi parle-t-elle du basketball ?", "Pour illustrer son argument par une comparaison", ["Parce qu'elle joue au basketball", "Pour changer de sujet", "Pour critiquer le sport"], "Un exemple concret rend l'argument plus convaincant.", "Procédés argumentatifs"),
      c("Les mots « Premièrement », « Deuxièmement », « Troisièmement » sont…", "des organisateurs textuels", ["des comparaisons", "des adjectifs", "des arguments"], "Ils annoncent l'ordre des arguments.", "Structure du texte"),
      c("Au paragraphe 8, Rosalie…", "réfute des objections", ["abandonne sa thèse", "présente un nouvel argument", "remercie le conseil"], "« Certains me répondront… » puis elle répond.", "Procédés argumentatifs"),
      c("Laquelle n'est PAS une de ses propositions ?", "Interdire les devoirs la fin de semaine", ["Limiter à trente minutes par soir", "Donner des devoirs utiles", "Ouvrir la bibliothèque après les cours"], "Paragraphe 9 : trois propositions, celle-ci n'en fait pas partie.", "Repérage"),
      c("Que veut dire « jeter le bébé avec l'eau du bain » ?", "Se débarrasser de quelque chose de bon en voulant éliminer un défaut", ["Faire le ménage", "Prendre soin des plus petits", "Changer d'avis rapidement"], "Expression figée, paragraphe 10.", "Vocabulaire"),
      c("Pourquoi Rosalie dit-elle avoir interrogé élèves et enseignants ?", "Pour montrer que son opinion est réfléchie et crédible", ["Pour se vanter", "Parce que le conseil l'a obligée", "Pour remplir sa lettre"], "Cela renforce sa crédibilité.", "Procédés argumentatifs"),
    ],
  },
  {
    niveau: 5,
    texte: radio,
    questions: [
      c("Pourquoi Léonie répond-elle « Pas encore » quand son grand-père demande si sa grand-mère est rentrée ?", "Pour lui éviter la peine d'apprendre de nouveau sa mort", ["Parce qu'elle ne sait pas", "Parce que sa grand-mère est en voyage", "Pour se moquer de lui"], "Paragraphe 1 : « c'était plus doux ainsi ».", "Inférence"),
      c("« La maladie lui volait ses souvenirs comme une marée qui monte » est…", "une comparaison", ["une énumération", "une hyperbole", "un dialogue"], "Le mot « comme » compare la maladie à une marée.", "Figures de style"),
      c("Que trouve Léonie sous la nappe à carreaux ?", "Une vieille radio d'amateur et un carnet", ["Des pots Mason", "Des décorations de Noël", "Des lettres de sa grand-mère"], "Paragraphe 3."),
      c("Que signifie « 73 » chez les radioamateurs ?", "Meilleures salutations", ["Au secours", "Fin de la communication pour toujours", "L'année 1973"], "Paragraphe 6."),
      c("Que signifie l'indicatif VE2 ?", "Que le radioamateur est au Québec", ["Qu'il habite à Gaspé", "Qu'il a deux radios", "Qu'il parle deux langues"], "Paragraphe 6 : chaque indicatif est comme une adresse."),
      c("Que montre la réaction du grand-père quand la radio s'allume ?", "Elle réveille en lui un souvenir profond", ["Le bruit le dérange", "Il a peur de l'appareil", "Il ne remarque rien"], "Paragraphes 8 et 9 : son regard « s'accroche », ses doigts deviennent précis.", "Inférence"),
      chrono(["Léonie trouve la radio.", "Elle apprend le morse.", "La radio est réparée.", "Grand-papa envoie l'indicatif de Gaston.", "Les deux amis se parlent."], "Ordre des paragraphes 3 à 13."),
      c("De quel souvenir le grand-père parle-t-il avec Gaston ?", "Une tempête où ils ont aidé un bateau en difficulté", ["Son mariage", "Son premier emploi", "Un voyage en Islande"], "Paragraphe 13."),
      c("Que montre la phrase « La maladie n'avait pas reculé ; elle savait qu'elle ne reculerait pas » ?", "La fin n'est pas magique : le lien retrouvé est précieux malgré tout", ["Le grand-père est guéri", "Léonie est fâchée", "La radio est brisée"], "Fin réaliste et nuancée.", "Thème"),
      c("Quel message le grand-père apprend-il à Léonie à la fin ?", "SOS, puis 73", ["Son indicatif", "Le nom de Gaston", "« Bonne nuit »"], "Trois points, trois traits, trois points = SOS ; puis 73 = meilleures salutations.", "Inférence"),
    ],
  },
];

export const REDACTIONS_NOUVEAUX: Record<string, QuestionRedaction[]> = {
  biscuit: [
    r("Explique comment Mathis gagne la confiance de Biscuit. Donne au moins deux actions.", [
      { idee: "il s'assoit et lit à voix basse", mots: ["lit", "lire", "livre", "assis", "voix"], siAbsent: "Parle de sa première action : il s'assoit devant la cage et lit à voix basse (paragraphe 4)." },
      { idee: "il revient chaque semaine, avec patience", mots: ["patien", "chaque", "samedi", "semaine", "revient", "recommence"], siAbsent: "Montre sa patience : il revient tous les samedis pendant un mois." },
      { idee: "il ouvre la cage et attend sans forcer", mots: ["ouvre", "porte", "attend", "force"], siAbsent: "Parle du moment où il ouvre la cage et attend que Biscuit sorte de lui-même (paragraphe 5)." },
    ], "Mathis s'assoit devant la cage et lit à voix basse, sans rien demander à Biscuit. Il revient chaque samedi avec patience. Après un mois, il ouvre la porte et attend que le chien sorte de lui-même."),
    r("Selon toi, quelle est la leçon de ce récit ? Explique ta réponse avec un exemple du texte.", [
      { idee: "la patience et la douceur créent la confiance", mots: ["patien", "douceur", "confiance", "temps", "doux"], siAbsent: "Nomme la leçon : la patience et la douceur permettent de gagner la confiance." },
      { idee: "un exemple tiré du texte", mots: ["biscuit", "cage", "lit", "photo", "dame", "mois"], siAbsent: "Appuie ta réponse sur un moment précis du récit (la lecture, la cage ouverte, la photo…)." },
    ], "La leçon, c'est que la patience et la douceur permettent de gagner la confiance de quelqu'un. Par exemple, Mathis a lu devant la cage pendant un mois avant que Biscuit accepte de sortir."),
  ],
  erable: [
    r("Explique, étape par étape, comment la sève devient du sirop.", [
      { idee: "on entaille l'arbre pour récolter la sève", mots: ["entaill", "trou", "tubulure", "chaudiere", "recolt"], siAbsent: "Commence par la récolte : on perce une entaille et on recueille la sève (paragraphe 4)." },
      { idee: "on fait bouillir la sève pour retirer l'eau", mots: ["bouill", "evapor", "chauff", "eau"], siAbsent: "Explique qu'on fait bouillir la sève dans un évaporateur pour retirer l'eau (paragraphe 5)." },
      { idee: "il faut environ 40 litres de sève pour un litre", mots: ["40", "quarante", "litre"], siAbsent: "Ajoute la proportion : environ 40 litres de sève pour 1 litre de sirop." },
    ], "On perce une entaille dans l'érable pour recueillir la sève. Ensuite, on la fait bouillir dans un évaporateur pour retirer l'eau. Il faut environ 40 litres de sève pour obtenir un litre de sirop.", 20),
    r("Pourquoi les changements climatiques menacent-ils la production de sirop d'érable ?", [
      { idee: "la sève dépend du gel et du dégel", mots: ["gel", "degel", "alternance", "froid"], siAbsent: "Rappelle que la sève coule seulement grâce à l'alternance entre le gel et le dégel." },
      { idee: "printemps trop chauds, redoux ou sécheresses réduisent la sève", mots: ["chaud", "redoux", "secheresse", "moins", "reduire", "sucre"], siAbsent: "Donne une conséquence : printemps trop chauds, redoux ou sécheresses donnent moins de sève ou moins sucrée (paragraphe 9)." },
    ], "La sève coule seulement quand il y a une alternance de gel la nuit et de dégel le jour. Si les printemps sont trop chauds ou s'il y a des redoux et des sécheresses, il y a moins de sève et elle contient moins de sucre."),
  ],
  devoirs: [
    r("Résume les trois arguments de Rosalie en faveur des devoirs.", [
      { idee: "la répétition aide à apprendre", mots: ["repet", "pratique", "exerc", "oubli"], siAbsent: "Premier argument : certains apprentissages exigent de la répétition (paragraphe 5)." },
      { idee: "les devoirs développent l'autonomie", mots: ["autonom", "planifi", "organis", "temps", "seul"], siAbsent: "Deuxième argument : les devoirs développent l'autonomie (paragraphe 6)." },
      { idee: "ils créent un lien avec la famille", mots: ["famille", "parent", "lien", "pere", "grand"], siAbsent: "Troisième argument : les devoirs relient l'école et la famille (paragraphe 7)." },
    ], "Rosalie croit d'abord que certains apprentissages exigent de la répétition. Ensuite, les devoirs développent l'autonomie, utile au cégep et au travail. Enfin, ils créent un lien entre l'école et la famille.", 20),
    r("Es-tu d'accord avec Rosalie ? Donne ton opinion et justifie-la avec un argument.", [
      { idee: "une opinion claire", mots: ["accord", "pense", "crois", "selon moi", "opinion", "avis"], siAbsent: "Commence par une phrase claire : « Je suis d'accord » ou « Je ne suis pas d'accord »." },
      { idee: "un argument justifié", mots: ["parce", "car", "puisque", "exemple", "en effet"], siAbsent: "Justifie ton opinion avec « parce que », « car » ou un exemple." },
    ], "Je suis d'accord avec Rosalie, parce qu'une courte pratique à la maison m'aide à retenir la matière. Par contre, il faut que les devoirs soient courts et utiles."),
  ],
  radio: [
    r("Comment la relation entre Léonie et son grand-père change-t-elle au cours de la nouvelle ?", [
      { idee: "au début, elle ne sait plus quoi lui dire", mots: ["silence", "rien", "triste", "debut", "dire"], siAbsent: "Décris le début : Léonie ne sait plus quoi lui dire et reste silencieuse (paragraphe 2)." },
      { idee: "la radio les rapproche", mots: ["radio", "morse", "gaston", "rapproch"], siAbsent: "Explique le rôle de la radio et du morse dans leur rapprochement." },
      { idee: "à la fin, il lui transmet quelque chose", mots: ["apprend", "montre", "main", "73", "message", "transmet"], siAbsent: "Parle de la fin : il lui apprend à taper un message en morse." },
    ], "Au début, Léonie ne sait plus quoi dire à son grand-père et reste silencieuse. Grâce à la radio et au morse, elle retrouve un lien avec lui. À la fin, il lui montre lui-même comment taper un message : ils partagent un secret.", 20),
    r("Explique le sens du message de la fin (SOS puis 73). Que veut dire le grand-père, selon toi ?", [
      { idee: "SOS : un appel à l'aide (la maladie)", mots: ["sos", "aide", "secours", "detresse", "maladie"], siAbsent: "Explique SOS : un appel à l'aide, peut-être à cause de sa maladie." },
      { idee: "73 : affection, salutations", mots: ["73", "salutation", "aime", "affection", "merci", "amour"], siAbsent: "Explique 73 : meilleures salutations, une façon de dire son affection." },
    ], "SOS est un appel à l'aide : le grand-père sait peut-être qu'il est malade et qu'il a besoin de Léonie. 73 veut dire « meilleures salutations » : c'est sa façon de lui dire qu'il l'aime."),
  ],
};
