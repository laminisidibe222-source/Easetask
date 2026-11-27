export interface GuideSection {
  id: string
  title: string
  body?: string
  bullets?: string[]
  table?: { head: string[]; rows: string[][] }
}

export interface Guide {
  key: string
  /** Matches the catalogue label so the page can pull the crop from the API. */
  title: string
  headline: string
  intro: string
  readMinutes: number
  sections: GuideSection[]
  faq: { q: string; a: string }[]
}

/**
 * Long-form guides for the crops people actually search for. Values written as
 * {{tokens}} are filled from the catalogue and the plan engine at render time,
 * so a guide can never quote a cost different from the calculator.
 */
export const GUIDES: Guide[] = [
  {
    key: 'mais',
    title: 'Maïs',
    headline: 'Guide de culture du maïs en Afrique de l’Ouest',
    intro:
      'Le maïs est la céréale la plus productive de la sous-région quand l’eau arrive à temps. Ce guide couvre le choix de la parcelle, le semis, la fertilisation, les ravageurs et la récolte, avec le budget réel d’un hectare calculé par EaseTask.',
    readMinutes: 7,
    sections: [
      {
        id: 'sol',
        title: 'Choisir la parcelle et préparer le sol',
        body:
          'Le maïs aime les sols profonds, bien drainés, avec un pH entre 5,8 et 7. Évitez les bas-fonds qui gardent l’eau : un maïs asphyxié jaunit dès la troisième semaine et ne se rattrape pas. Sur sol sableux, prévoyez un apport de fumier ou de compost pour tenir l’humidité.',
        bullets: [
          'Labour de 15–20 cm avant les pluies, puis hersage pour casser les mottes.',
          'Sur sols dégradés, apportez 5–10 t de fumier par hectare deux semaines avant le semis.',
          'Tracez les lignes à 80 cm : la densité et le désherbage deviennent beaucoup plus simples.',
          'Prévoyez une légère pente ou un billon si la parcelle reçoit l’eau des voisins.',
        ],
      },
      {
        id: 'semis',
        title: 'Semer au bon moment, à la bonne densité',
        body:
          'Semez dès que 20 à 25 mm de pluie sont tombés en une ou deux averses, généralement de fin juin à mi-juillet. Un semis trop précoce profite aux adventices et expose les jeunes plants à une pause sèche ; un semis tardif raccourcit le remplissage des épis.',
        bullets: [
          'Écartement 80 cm entre lignes × 40 cm sur la ligne, 2 grains par poquet, démariage à 2 plants.',
          'Profondeur 3–5 cm : plus profond, la levée est inégale et le poquet reste vide.',
          'Dose de semence : {{seed}} kg/ha, soit {{seedArea}} kg pour 1 hectare.',
          'Traitez la semence contre les termites et les champignons du sol avant de semer.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertiliser : le fond d’abord, l’azote ensuite',
        body:
          'Le maïs répond fortement à l’azote, mais seulement si le phosphore est présent. L’erreur classique est de tout mettre en urée : la plante pousse en feuilles et casse au vent.',
        bullets: [
          'Apport de fond au semis : {{npk}} kg de NPK 15-15-15 par hectare, dans le poquet ou en bande à 10 cm.',
          'Couverture : {{urea}} kg d’urée par hectare vers 30 jours, en deux fois si possible (30 et 45 jours).',
          'Enfouissez légèrement l’urée puis irriguez ou semez juste avant une pluie : à la surface, elle se perd.',
          'Un chaulage est utile si le pH descend sous 5,5, mais jamais la même année que l’urée.',
        ],
      },
      {
        id: 'entretien',
        title: 'Entretien, ravageurs et maladies',
        body:
          'Deux sarclages bien placés valent mieux que trois tardifs : le maïs est vulnérable à la concurrence jusqu’à la fermeture du couvert, vers 45 jours.',
        bullets: [
          'Sarclage à 15–20 jours puis buttage à 30–35 jours pour renforcer les racines et enterrer les mauvaises herbes.',
          'Chenille légionnaire d’automne : surveillez le cœur des plants dès 2 semaines, traitez tôt le matin ou en fin de journée.',
          'Striga : sur sol pauvre et répétitif, alternez avec une légumineuse (niébé, arachide) plutôt que d’augmenter l’engrais.',
          'Évitez les traitements à base de pyréthrinoïdes seuls : la légionnaire y résiste vite dans la région.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte, séchage et conservation',
        body:
          'Récoltez quand les grains sont à environ 20 % d’humidité : les feuilles sèchent, l’épi se courbe et le grain résiste sous l’ongle. Trop tôt, le grain se ride ; trop tard, il casse au battage et les oiseaux prélèvent leur part.',
        bullets: [
          'Séchez les épis à 14 % d’humidité avant stockage, en couche mince sur une aire propre.',
          'Égrenez sur bâche, jamais à même le sol : le sable et les cailloux font des impuretés invendables.',
          'Stockez en sacs PICS ou en grenier ventilé, avec un appât contre les charançons.',
          'Gardez 5 à 10 % de la récolte en semence si elle est de bonne qualité, contrôlez la germination avant la campagne suivante.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand semer le maïs en Afrique de l’Ouest ?',
        a: 'Dès que 20 à 25 mm de pluie sont tombés, en général de la mi-juin à la mi-juillet selon la zone. En contre-saison irriguée, le semis se fait plutôt de novembre à décembre.',
      },
      {
        q: 'Quel rendement attendre du maïs par hectare ?',
        a: 'Avec une bonne variété, la fertilisation recommandée et deux sarclages, comptez 4 t/ha au niveau de référence EaseTask. Les parcelles non fertilisées descendent souvent à 1,5–2 t/ha.',
      },
      {
        q: 'Faut-il de l’urée pour le maïs ?',
        a: 'Oui, en couverture après le fond NPK. Sans urée, le rendement plafonne ; sans phosphore au semis, l’urée ne sert presque à rien.',
      },
    ],
  },
  {
    key: 'mil',
    title: 'Mil',
    headline: 'Guide de culture du mil : la céréale des zones sèches',
    intro:
      'Le mil tient là où le maïs échoue : pluviométrie faible, sols sableux, saisons irrégulières. Bien conduit, il reste rentable même avec 300 mm de pluie. Voici la méthode complète et le budget d’un hectare.',
    readMinutes: 6,
    sections: [
      {
        id: 'sol',
        title: 'Sol, variétés et parcelle',
        body:
          'Le mil préfère les sols légers, sableux ou sablo-limoneux, bien drainés, avec un pH de 5,5 à 7,5. Il tolère la sécheresse mais pas l’excès d’eau au démarrage. Choisissez une variété à cycle court en zone sahélienne (85–100 jours) et intermédiaire si la pluie dépasse 500 mm.',
        bullets: [
          'Évitez les bas-fonds et les sols qui durcissent en surface : la levée devient aléatoire.',
          'Le mil supporte mal un précédent mil répété : alternez avec l’arachide ou le niébé.',
          'Sur sol très sableux, une légère cuvette autour du poquet garde l’eau de la première pluie.',
          'Ne travaillez pas profondément : un labour de 10–15 cm suffit, l’économie d’eau se joue en surface.',
        ],
      },
      {
        id: 'semis',
        title: 'Semis et densité',
        body:
          'Semez dès 20 à 30 mm de pluie utile, en poquets, et démariiez à 15 jours pour laisser deux plants vigoureux. Le mil tall e beaucoup : une densité trop forte se traduit par des épis minuscules.',
        bullets: [
          'Poquets espacés de 80 cm × 80 cm, 3 graines par poquet, 2 plants après démariage.',
          'Profondeur 2–3 cm : au-delà, la graine si petite épuise ses réserves avant de sortir.',
          'Dose : {{seed}} kg/ha, dont 20 % de plus pour compenser les oiseaux et la mortalité.',
          'Semis en lignes plutôt qu’en semis à la volée : désherbage et traitement deviennent possibles.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation économe',
        body:
          'Le mil valorise des doses modestes, appliquées au bon moment : un demi-sac de NPK au poquet peut doubler le rendement sur sol pauvre.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, en poquet à 5 cm des graines, jamais au contact.',
          'Couverture : {{urea}} kg d’urée par hectare au tallage (20–25 jours), avant une pluie.',
          'Fumier sur les zones de parcage : 2–3 t/ha améliorent fortement la rétention d’eau.',
          'Sans engrais du tout, comptez un rendement divisé par deux : c’est là que se joue la marge.',
        ],
      },
      {
        id: 'entretien',
        title: 'Entretien et ravageurs',
        body:
          'Le mil souffre surtout des oiseaux granivores et du striga. Le sarclage précoce protège la levée ; le reste se joue à la floraison.',
        bullets: [
          'Sarclage à 15 jours, passage léger à 30 jours, puis buttage au tallage.',
          'Oiseaux (mange-mil) : mobilisez des surveillants sur les 3 semaines de maturation, c’est souvent là que se perd la récolte.',
          'Mildiou : évitez les semences issues d’une parcelle infectée, traitez la semence avant le semis.',
          'Cécidomyie et pucerons : surveillez les panicules dès l’épiaison.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte et conservation',
        body:
          'Récoltez les panicules quand les grains sont durs et le pédoncule jaune, sans attendre qu’elles s’égrènent au champ. Un battage sur bâche évite 10 % de pertes.',
        bullets: [
          'Coupez les panicules au couteau et faites-les sécher une semaine à l’ombre, en couche mince.',
          'Battez sur bâche, vannage avant stockage : les impuretés attirent les insectes.',
          'Séchez jusqu’à 13–14 % d’humidité, puis stockez en grenier ventilé ou sacs hermétiques.',
          'Réservez la semence dans un sac séparé, traité, à l’abri de l’humidité du sol.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand semer le mil ?',
        a: 'Dès 20 à 30 mm de pluie utile, généralement de fin juin à la mi-juillet. En zone sahélienne, attendez la deuxième pluie pour éviter un faux départ.',
      },
      {
        q: 'Quel rendement pour le mil à l’hectare ?',
        a: 'Le rendement de référence EaseTask est de 1,5 t/ha avec variété améliorée et fertilisation. En culture traditionnelle sans intrants, 0,6 à 0,9 t/ha sont fréquents.',
      },
      {
        q: 'Faut-il de l’engrais pour le mil ?',
        a: 'Oui : le fond NPK au poquet et l’urée au tallage restent rentables même à petite dose. Sur sol pauvre, c’est le premier investissement à faire.',
      },
    ],
  },
  {
    key: 'arachide',
    title: 'Arachide',
    headline: 'Guide de culture de l’arachide',
    intro:
      'L’arachide est la culture de rente la plus sûre du bassin arachidier : cycle court, marché local permanent, faible besoin en azote. Tout se joue sur la qualité des semences, la gousse et le séchage.',
    readMinutes: 6,
    sections: [
      {
        id: 'sol',
        title: 'Sol et précédent cultural',
        body:
          'L’arachide veut un sol léger, sablo-limoneux, meuble et bien drainé, avec un pH de 5,5 à 7. Un sol qui croûte ou qui garde l’eau empêche la pénétration des gynophores : les gousses se forment mal ou pourrissent.',
        bullets: [
          'Évitez les parcelles compactées par le passage des animaux ou un labour humide.',
          'Un précédent céréale (mil, sorgho) limite les maladies ; deux arachides de suite épuisent le sol et multiplient les nématodes.',
          'Sur sol acide, un apport de chaux agricole ou de coquilles broyées améliore la formation des gousses.',
          'Le calcium compte plus que l’azote : un sol pauvre en calcium donne des gousses vides.',
        ],
      },
      {
        id: 'semis',
        title: 'Semences, semis et densité',
        body:
          'La règle qui décide de la récolte : décortiquez la semence moins de 15 jours avant le semis, et jamais plus d’un jour avant si le sol est humide. Une semence qui a pris l’humidité avant le semis lève mal ou pas du tout.',
        bullets: [
          'Écartement 40 cm entre lignes × 15 cm sur la ligne, un grain par poquet.',
          'Profondeur 3–5 cm sur sol humide, 5–6 cm si la surface est déjà sèche.',
          'Dose : {{seed}} kg/ha de graines décortiquées, soit {{seedArea}} kg pour un hectare.',
          'Semez en début de saison, dès 20 mm utiles : le remplissage des gousses a besoin de la fin des pluies.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation et calcium',
        body:
          'L’arachide fixe son propre azote : l’urée est inutile, voire nuisible si elle est forte. Ce sont le phosphore, le calcium et le soufre qui font le rendement.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, en bande au semis (pas dans le poquet).',
          'Pas d’urée : un apport azoté élevé pousse les feuilles et vide les gousses.',
          'Plâtre agricole (gypse) 200–300 kg/ha à la floraison sur sol carencé en calcium.',
          'Une inoculation avec des rhizobiums adaptés aide sur les parcelles jamais cultivées en arachide.',
        ],
      },
      {
        id: 'entretien',
        title: 'Entretien, rosette et thrips',
        body:
          'Les 40 premiers jours décident de la récolte : une parcelle envahie d’adventices à ce stade perd 30 à 50 % de son potentiel. Surveillez aussi la rosette, une virose transmise par les pucerons.',
        bullets: [
          'Sarclage à 15 jours, deuxième passage à 30–35 jours, buttage léger avant la floraison.',
          'Rosette : arrachez immédiatement les plants rabougris et jaunis, ils contaminent toute la ligne.',
          'Thrips et cicadelles : surveillez les jeunes feuilles, traitez tôt si les feuilles se déforment.',
          'Cercosporiose (taches brunes) en fin de cycle : un traitement à la floraison peut sauver le poids des gousses.',
        ],
      },
      {
        id: 'recolte',
        title: 'Arrachage, séchage et aflatoxine',
        body:
          'Arrachez quand les feuilles jaunissent et que les gousses montrent leur réseau de nervures, vers 90–100 jours. Trop attendre, les gousses germent ou se détachent et restent dans le sol.',
        bullets: [
          'Arrachez à la main ou à la houe, secouez la terre, laissez sécher les gousses 2–3 semaines sur claies.',
          'Séchez jusqu’à moins de 9 % d’humidité : c’est la première arme contre l’aflatoxine.',
          'Écartez sans hésiter les gousses moisies ou tachées : une seule contamine le lot et le prix chute.',
          'Stockez en sacs sur palette, jamais à même le sol ni contre un mur humide.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand semer l’arachide ?',
        a: 'Dès 20 mm de pluie utile, généralement de fin juin à la mi-juillet, pour que le remplissage des gousses profite encore des pluies de fin de saison.',
      },
      {
        q: 'Pourquoi mes gousses d’arachide sont vides ?',
        a: 'Trois causes classiques : un sol pauvre en calcium, un stress hydrique pendant la floraison, ou des semences de mauvaise qualité décortiquées trop tôt.',
      },
      {
        q: 'Faut-il de l’engrais azoté sur l’arachide ?',
        a: 'Non. L’arachide fixe son azote ; c’est le phosphore et le calcium qui manquent le plus souvent. Une dose élevée d’urée fait pousser les feuilles au détriment des gousses.',
      },
    ],
  },
  {
    key: 'riz',
    title: 'Riz',
    headline: 'Guide de culture du riz irrigué',
    intro:
      'Le riz irrigué demande plus de main-d’œuvre que de surface : la maîtrise de l’eau, la pépinière et le désherbage font toute la différence. Voici les étapes et le budget réel pour un hectare.',
    readMinutes: 7,
    sections: [
      {
        id: 'sol',
        title: 'Parcelle, eau et sol',
        body:
          'Le riz irrigué a besoin d’une parcelle plane, avec une alimentation en eau fiable et un sol qui garde l’eau (argileux ou limono-argileux). Un sol trop sableux oblige à irriguer en continu, ce qui coûte plus cher que l’engrais.',
        bullets: [
          'Vérifiez la planéité avant tout : 5 cm de dénivelé suffisent à créer des zones noyées et des zones sèches.',
          'Préparez des casiers de 20 à 50 m² avec diguettes bien tassées.',
          'pH visé : 5,5 à 7. Un sol acide bloque le phosphore et fait chuter le tallage.',
          'Prévoyez une évacuation pour vider le casier avant la récolte.',
        ],
      },
      {
        id: 'semis',
        title: 'Pépinière et repiquage',
        body:
          'Une pépinière de 500 m² suffit pour un hectare. Repiquez des plants de 21 jours, avant qu’ils n’épuisent la pépinière : c’est la fenêtre où le tallage est le plus fort.',
        bullets: [
          'Semez en pépinière à densité serrée, sol bien préparé et maintenu humide mais non noyé.',
          'Repiquez 2–3 brins par poquet, à 20 cm × 20 cm, plants de 21 à 25 jours.',
          'Dose de semence : {{seed}} kg/ha, dont une partie pour la pépinière et le reste en sécurité.',
          'Repiquez plutôt en fin de journée ou par temps couvert pour limiter le stress.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation et conduite de l’eau',
        body:
          'Le riz répond à l’azote fractionné : un seul apport massif est perdu par volatilisation et lessivage. L’eau et l’engrais se pilotent ensemble.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare au repiquage, dans la boue du casier.',
          'Couverture : {{urea}} kg d’urée par hectare en 2 ou 3 apports (repiquage + 25 j + 45 j) sur sol ressuyé.',
          'Maintenez 5 cm d’eau pendant le tallage, puis alternez humide/sec pour économiser la pompe.',
          'Videz le casier 10 à 15 jours avant la récolte pour durcir le grain et faciliter la coupe.',
        ],
      },
      {
        id: 'entretien',
        title: 'Adventices, pyriculariose et oiseaux',
        body:
          'Le riz perd plus à cause des adventices que des insectes. Un casier propre pendant les 30 premiers jours garantit presque la moitié du rendement.',
        bullets: [
          'Désherbez à 15 et 30 jours, à la main ou avec un sarcleur adapté ; le riz a besoin de lumière tôt.',
          'Pyriculariose : évitez les excès d’urée et les repiquages trop denses, qui favorisent les taches en fuseau.',
          'Oiseaux et rats : la maturation attire les oiseaux ; une surveillance en fin de cycle évite de perdre 10 à 20 %.',
          'Ne laissez pas l’eau stagnante plus de 10 cm : les talles s’étiolent et le tallage s’arrête.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte, battage et séchage',
        body:
          'Récoltez quand 80 % des grains sont jaunes et durs, avant les égrenages. Un riz récolté trop tard casse au battage et se vend moins cher.',
        bullets: [
          'Coupez à 10–15 cm de la base, en bottes, et laissez sécher 2–3 jours sur la diguette.',
          'Battez sur bâche ou aire bétonnée : le battage au sol ajoute du sable et casse le grain.',
          'Séchez jusqu’à 14 % d’humidité, en couche mince, en remuant toutes les heures.',
          'Stockez en sacs propres, à l’abri de l’humidité, avec un traitement contre les charançons.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand repiquer le riz ?',
        a: 'Avec des plants de 21 à 25 jours, dès que la pépinière est prête et que le casier est inondé. Un repiquage tardif réduit le tallage et donc le rendement.',
      },
      {
        q: 'Combien d’eau faut-il au riz ?',
        a: 'Environ 5 cm d’eau pendant le tallage, avec alternance humide/sec ensuite. Le volume total dépend du sol : un sol sableux demande beaucoup plus d’irrigation qu’un sol argileux.',
      },
      {
        q: 'Quel rendement pour le riz irrigué ?',
        a: 'Le rendement de référence EaseTask est de 4,5 t/ha de paddy, avec repiquage en ligne, fertilisation fractionnée et deux désherbages.',
      },
    ],
  },
  {
    key: 'oignon',
    title: 'Oignon',
    headline: 'Guide de culture de l’oignon en contre-saison',
    intro:
      'L’oignon est la culture maraîchère la plus rentable de la vallée du fleuve et des Niayes, à condition de réussir pépinière, irrigation et séchage. Voici la méthode et le budget complet pour un hectare.',
    readMinutes: 7,
    sections: [
      {
        id: 'sol',
        title: 'Parcelle, planches et pépinière',
        body:
          'L’oignon préfère un sol léger, riche en matière organique, avec un pH de 6 à 7. Les planches surélevées sont indispensables : un bulbe dans l’eau pourrit en quelques jours.',
        bullets: [
          'Préparez des planches de 1 m de large, 20 cm de haut, espacées de 40 cm pour circuler.',
          'Amendez avec 10–15 t de fumier bien décomposé par hectare, deux semaines avant repiquage.',
          'Pépinière : 300 à 400 m² suffisent pour un hectare, semis serré et arrosage fin.',
          'Évitez les parcelles ayant porté oignon ou ail l’année précédente : les maladies du sol y persistent.',
        ],
      },
      {
        id: 'semis',
        title: 'Pépinière et repiquage',
        body:
          'Repiquez des plants de 45 à 50 jours, à 3–4 feuilles, en coupant un tiers des racines et de la pointe des feuilles : la reprise est plus rapide et le bulbe plus rond.',
        bullets: [
          'Écartement 10 cm × 15 cm sur la planche, plants bien droits, collet au niveau du sol.',
          'Dose de semence : {{seed}} kg/ha, pépinière comprise.',
          'Repiquez en fin de journée, puis arrosez copieusement trois jours de suite.',
          'Semez la pépinière en octobre pour un repiquage en novembre-décembre.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation et irrigation',
        body:
          'L’oignon est sensible à l’excès d’azote : trop d’urée donne de gros feuillages et des bulbes qui se conservent mal. Fractionnez, et arrêtez l’azote un mois avant la récolte.',
        bullets: [
          'Fond avant repiquage : {{npk}} kg de NPK par hectare, incorporé dans la planche.',
          'Couverture : {{urea}} kg d’urée par hectare, en 2 apports à 20 et 40 jours après repiquage.',
          'Irriguez tous les 2–3 jours, sans détremper : l’oignon a un système racinaire superficiel.',
          'Arrêtez l’irrigation 10 à 15 jours avant l’arrachage pour améliorer la conservation.',
        ],
      },
      {
        id: 'entretien',
        title: 'Mildiou, thrips et désherbage',
        body:
          'Le mildiou et le thrips sont les deux ennemis qui font la différence entre une récolte vendable et une perte sèche. La surveillance commence dès la troisième semaine.',
        bullets: [
          'Mildiou : taches blanches puis violettes sur les feuilles ; traitez préventivement en saison humide et aérez les planches.',
          'Thrips : feuilles argentées et déformées ; traitez tôt, en alternant les matières actives.',
          'Désherbez à la main : l’oignon supporte mal la concurrence et aucun herbicide ne pardonne une erreur de dose.',
          'Retirez les plants malades plutôt que d’augmenter les traitements.',
        ],
      },
      {
        id: 'recolte',
        title: 'Arrachage, séchage et conservation',
        body:
          'Arrachez quand 50 % des plants sont couchés et que les feuilles jaunissent. Un bulbe arraché trop tôt se ride ; trop tard, il repart en végétation et ne se garde pas.',
        bullets: [
          'Laissez sécher 2 à 3 semaines sur la planche, à l’abri du soleil direct, feuilles vers le bas.',
          'Coupez les feuilles à 2–3 cm du collet, jamais au ras, et gardez la peau extérieure intacte.',
          'Triez : les bulbes blessés ou épais se vendent d’abord, ils ne se conservent pas.',
          'Stockez en couche fine, ventilé, sur claies, à l’abri de l’humidité.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand repiquer l’oignon en contre-saison ?',
        a: 'Semez en pépinière en octobre, repiquez 45 à 50 jours plus tard, soit novembre-décembre, pour récolter à partir de février-mars.',
      },
      {
        q: 'Quel rendement pour l’oignon à l’hectare ?',
        a: 'Le rendement de référence EaseTask est de 25 t/ha. Sans fumier ni fertilisation fractionnée, il tombe souvent sous 10 t/ha.',
      },
      {
        q: 'Pourquoi mes oignons pourrissent-ils au stockage ?',
        a: 'Trois causes : un séchage trop court, un excès d’azote en fin de cycle, ou un stockage humide et mal ventilé. Arrêtez l’irrigation 10 à 15 jours avant l’arrachage.',
      },
    ],
  },
]
