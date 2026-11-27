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
  {
    key: 'tomate',
    title: 'Tomate',
    headline: 'Guide de culture de la tomate en contre-saison',
    intro:
      'La tomate est la culture maraîchère la plus demandée des marchés ouest-africains, et la plus exposée aux maladies. Ce guide couvre pépinière, tuteurage, fertilisation calcique et protection sanitaire, avec le budget d’un hectare calculé par EaseTask.',
    readMinutes: 7,
    sections: [
      {
        id: 'sol',
        title: 'Sol, parcelle et rotation',
        body:
          'La tomate veut un sol profond, meuble, bien drainé, avec un pH de 6 à 6,8. Elle déteste l’eau stagnante, qui fait flétrir les plants en quelques jours. Respectez une rotation de trois ans minimum : une parcelle qui a porté tomate, piment ou aubergine garde les mêmes maladies du sol.',
        bullets: [
          'Évitez les bas-fonds et les sols argileux compacts : les racines ont besoin d’air.',
          'Fumier bien décomposé (10–15 t/ha) deux à trois semaines avant repiquage.',
          'Planches surélevées en saison des pluies, planches plates en contre-saison.',
          'Prévoyez la proximité d’un point d’eau : la tomate s’irrigue tous les deux jours.',
        ],
      },
      {
        id: 'semis',
        title: 'Pépinière, repiquage et tuteurage',
        body:
          'Semez en pépinière sur planche fine et arrosez deux fois par jour. Repiquez des plants de 25 à 30 jours, à 4–5 feuilles : plus vieux, ils fleurissent avant d’avoir fait leurs racines et le rendement s’effondre.',
        bullets: [
          'Écartement 80 cm entre lignes × 40 cm sur la ligne, un plant par poquet.',
          'Dose de semence : {{seed}} kg/ha, pépinière comprise.',
          'Tuteurez dans les 10 jours après repiquage : un plant couché attrape le mildiou et casse au vent.',
          'Paillez le sol : moins d’évaporation, moins de mauvaises herbes, fruits propres.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation et nécrose apicale',
        body:
          'La tomate est exigeante : elle a besoin d’azote pour la végétation, de potassium pour les fruits et de calcium pour éviter la nécrose apicale, ce fond noir sur les fruits qui ruine la vente.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, incorporé avant repiquage.',
          'Couverture : {{urea}} kg d’urée par hectare, en 2 ou 3 apports jusqu’à la floraison.',
          'Apportez du calcium (chaux ou nitrate de calcium) si la nécrose apicale apparaît.',
          'Irriguez régulièrement : les à-coups d’eau provoquent l’éclatement des fruits.',
        ],
      },
      {
        id: 'entretien',
        title: 'Taille, mildiou et virus',
        body:
          'La taille des gourmands et une bonne aération font plus contre le mildiou que n’importe quel traitement curatif. Surveillez aussi les aleurodes, vecteurs du virus des feuilles enroulées.',
        bullets: [
          'Supprimez les gourmands chaque semaine et les feuilles basses qui touchent le sol.',
          'Mildiou : taches huileuses puis duvet blanc ; traitez préventivement en saison humide.',
          'Virus (feuilles enroulées, plantes rabougries) : arrachez et brûlez les plants atteints, traitez contre les aleurodes.',
          'Ne travaillez pas dans la parcelle quand le feuillage est mouillé : vous dispersez les spores.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte et conditionnement',
        body:
          'Récoltez tous les 2 à 3 jours, à maturité commerciale (fruit rouge ou tournant selon le marché). Un fruit trop mûr sur le plant bloque la suite de la production.',
        bullets: [
          'Cueillez tôt le matin, quand la pulpe est ferme et la température basse.',
          'Utilisez des caisses propres, une seule couche : un sac de tomates écrasées ne se vend pas.',
          'Triez à la récolte : les fruits fendus partent d’abord vers la transformation ou sont écartés.',
          'Nettoyez les caisses entre deux marchés : elles transportent les pourritures.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand planter la tomate en contre-saison ?',
        a: 'Semez en pépinière en septembre-octobre et repiquez à 25–30 jours, pour récolter de décembre à mars, période où les prix sont les plus élevés.',
      },
      {
        q: 'Pourquoi mes tomates ont un fond noir ?',
        a: 'C’est la nécrose apicale, due à un manque de calcium dans le fruit, souvent causé par une irrigation irrégulière. Régularisez l’arrosage et apportez du calcium.',
      },
      {
        q: 'Quel rendement pour la tomate à l’hectare ?',
        a: 'Le rendement de référence EaseTask est de 30 t/ha, avec tuteurage, taille des gourmands et protection sanitaire régulière.',
      },
    ],
  },
  {
    key: 'niebe',
    title: 'Niébé',
    headline: 'Guide de culture du niébé',
    intro:
      'Le niébé est la légumineuse la plus vendue du Sahel : cycle court, bonne valeur marchande et sol enrichi en azote pour la culture suivante. Le combat se joue sur les insectes, au champ puis au stockage.',
    readMinutes: 5,
    sections: [
      {
        id: 'sol',
        title: 'Parcelle et place dans la rotation',
        body:
          'Le niébé tolère les sols pauvres, sableux à limoneux, avec un pH de 5,5 à 7. Il ne pardonne pas l’engorgement : dans un bas-fond, les racines pourrissent et les gousses avortent.',
        bullets: [
          'Placez-le en tête ou en fin de rotation : il restitue de l’azote à la céréale suivante.',
          'Évitez deux niébés de suite sur la même parcelle : les nématodes et les bruches s’accumulent.',
          'Sur sol très acide, un apport de chaux améliore la nodulation.',
          'Choisissez une variété à cycle court (75 j) si la fin de saison est incertaine.',
        ],
      },
      {
        id: 'semis',
        title: 'Semis et densité',
        body:
          'Semez dès 20 mm de pluie utile pour que la floraison ne tombe pas dans une pause sèche. Une levée régulière vaut mieux qu’un semis dense : le niébé talle peu mais ramifie beaucoup.',
        bullets: [
          'Écartement 40 cm entre lignes × 20 cm sur la ligne, 2 grains par poquet.',
          'Dose de semence : {{seed}} kg/ha.',
          'Profondeur 3–4 cm sur sol humide, plus profond la graine s’épuise.',
          'En culture associée avec le mil, semez le niébé entre les lignes et non dans le poquet.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation : phosphore avant tout',
        body:
          'Le niébé fixe son azote : l’urée est inutile et favorise les mauvaises herbes. Ce qui manque le plus souvent, c’est le phosphore au démarrage.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, en bande au semis.',
          'Pas d’urée : un excès d’azote fait pousser les feuilles et réduit le nombre de gousses.',
          'Une inoculation de la semence avec des rhizobiums aide sur les parcelles neuves.',
          'Un peu de fumier sur les sols sableux améliore la rétention d’eau et le calibre des grains.',
        ],
      },
      {
        id: 'entretien',
        title: 'Punaise mordante, foreur et bruches',
        body:
          'Trois ravageurs décident de la récolte : la punaise mordante et le foreur des gousses au champ, les bruches au stockage. Une surveillance à la floraison vaut tous les traitements tardifs.',
        bullets: [
          'Punaise mordante : elle pique les jeunes gousses, les grains se dessèchent ; traitez dès la formation des gousses.',
          'Foreur des gousses (chenille dans la gousse) : surveillez les fleurs et traitez en fin de journée.',
          'Pucerons et viroses : arrachez les plants rabougris pour ne pas contaminer la parcelle.',
          'Bruches : stockez en sacs hermétiques (PICS) ou ajoutez de l’huile végétale, c’est ce qui sauve le prix de vente.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte et battage',
        body:
          'Récoltez quand les gousses jaunissent et deviennent cassantes, avant qu’elles n’éclatent au champ. Un battage tardif perd 20 % du grain à terre.',
        bullets: [
          'Arrachez les plants entiers ou coupez à la base, en bottes, à sécher à l’ombre.',
          'Battez sur bâche propre, puis vannez : les grains propres se conservent mieux.',
          'Séchez jusqu’à 12 % d’humidité avant stockage hermétique.',
          'Gardez une partie de la récolte en semence, traitée et stockée à part.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand semer le niébé ?',
        a: 'Dès 20 mm de pluie utile, en juillet-août pour un cycle de 75 jours qui termine avant la fin des pluies.',
      },
      {
        q: 'Pourquoi mes gousses de niébé sont vides ou piquées ?',
        a: 'C’est le plus souvent la punaise mordante ou le foreur des gousses. Une surveillance à la floraison et un traitement ciblé limitent les pertes.',
      },
      {
        q: 'Comment conserver le niébé sans bruches ?',
        a: 'Séchez à 12 % d’humidité, puis stockez en sacs hermétiques (PICS) ou avec un film d’huile végétale. Les sacs au sol ou ouverts sont envahis en quelques semaines.',
      },
    ],
  },
  {
    key: 'patatedouce',
    title: 'Patate douce',
    headline: 'Guide de culture de la patate douce',
    intro:
      'La patate douce pousse sur les sols les plus pauvres et nourrit une famille avec peu d’intrants. Le rendement dépend presque uniquement de la qualité des boutures, du buttage et de la lutte contre le charançon.',
    readMinutes: 5,
    sections: [
      {
        id: 'sol',
        title: 'Sol et préparation',
        body:
          'La patate douce préfère un sol léger, meuble et bien drainé, avec un pH de 5,5 à 6,5. Un sol lourd ou engorgé donne des racines courtes et difformes, invendables.',
        bullets: [
          'Labourez 20–25 cm et brisez les mottes : les racines tubérisent dans un sol fin.',
          'Formez des buttes de 25–30 cm espacées de 80 à 100 cm.',
          'Évitez une parcelle qui vient de patate douce : le charançon et les nématodes y restent.',
          'Un apport de fumier composté améliore fortement le calibre sur sol sableux.',
        ],
      },
      {
        id: 'semis',
        title: 'Plantation des boutures',
        body:
          'La patate douce ne se sème pas : on plante des boutures de 25 à 30 cm, prélevées sur des plants sains et vigoureux. Une bouture malade contamine toute la parcelle.',
        bullets: [
          'Plantez 2 à 3 boutures par mètre linéaire, à plat ou légèrement inclinées, 2 nœuds enterrés.',
          'Dose : {{seed}} kg de boutures par hectare.',
          'Plantez en début de saison des pluies, sur sol humide mais non détrempé.',
          'Ne prélevez jamais de boutures sur une parcelle attaquée par le charançon.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation : peu d’azote, beaucoup de potassium',
        body:
          'Trop d’azote donne de longues lianes et peu de tubercules. Ce sont le potassium et le phosphore qui remplissent les racines.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, incorporé dans la butte au moment de la plantation.',
          'Couverture : {{urea}} kg d’urée par hectare maximum, un mois après plantation.',
          'Sur sol carencé, apportez du potassium (sulfate de potasse) pour le calibre et la conservation.',
          'Pas de fumier frais au contact des boutures : il brûle les jeunes racines.',
        ],
      },
      {
        id: 'entretien',
        title: 'Buttage, désherbage et charançon',
        body:
          'Le buttage est l’opération clé : il donne de la place aux racines et protège les tubercules de la lumière, qui les rend amers. Le charançon, lui, se combat par la rotation et les boutures saines.',
        bullets: [
          'Sarclez à 2–3 semaines, puis buttez à 6–8 semaines en ramenant la terre sur la ligne.',
          'Ne blessez pas les racines au sarclage : chaque blessure attire le charançon.',
          'Charançon : rotation d’au moins deux ans, boutures saines, récolte sans laisser de tubercules oubliés.',
          'Évitez de laisser la parcelle en friche après récolte : les repousses abritent les ravageurs.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte et conservation',
        body:
          'Récoltez 3,5 à 4 mois après plantation, quand les feuilles jaunissent. Un tubercule trop jeune se conserve mal ; trop vieux, il devient fibreux et éclate en terre.',
        bullets: [
          'Arrachez à la houe, en commençant par le bord de la butte pour ne pas blesser les tubercules.',
          'Laissez sécher 5 à 7 jours à l’ombre pour cicatriser la peau avant stockage.',
          'Stockez en couche mince, ventilé, à l’abri du soleil et de l’humidité.',
          'Vendez d’abord les tubercules blessés : ils ne se conservent pas plus de deux semaines.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand planter la patate douce ?',
        a: 'En début de saison des pluies, dès que le sol est humide, pour une récolte 3,5 à 4 mois plus tard.',
      },
      {
        q: 'Quel rendement pour la patate douce à l’hectare ?',
        a: 'Le rendement de référence EaseTask est de 12 t/ha avec boutures saines et buttage. Sans buttage, il descend souvent à 5–7 t/ha.',
      },
      {
        q: 'Comment lutter contre le charançon de la patate douce ?',
        a: 'Rotation de deux ans minimum, boutures saines prélevées hors parcelle infestée, buttage et arrachage complet : laisser des tubercules en terre entretient le cycle.',
      },
    ],
  },
  {
    key: 'soja',
    title: 'Soja',
    headline: 'Guide de culture du soja',
    intro:
      'Le soja ouvre la porte des marchés de transformation : huile, tourteau, alimentation animale. À condition d’inoculer la semence, de semer à la bonne profondeur et d’éviter les excès d’azote.',
    readMinutes: 6,
    sections: [
      {
        id: 'sol',
        title: 'Sol et parcelle',
        body:
          'Le soja préfère un sol limoneux profond, bien drainé, avec un pH de 6 à 6,8. Il redoute les sols engorgés et les croûtes de battance qui empêchent la levée.',
        bullets: [
          'Évitez les parcelles tassées ou labourées humides : les racines s’étouffent.',
          'Une rotation avec une céréale limite les maladies du sol.',
          'Sur sol acide (pH sous 5,5), un chaulage améliore la nodulation.',
          'Choisissez une variété adaptée à votre zone : les cycles vont de 90 à 110 jours.',
        ],
      },
      {
        id: 'semis',
        title: 'Semis, profondeur et inoculation',
        body:
          'Deux erreurs font échouer un soja : semer trop profond et oublier l’inoculant. La graine doit rester au contact d’un sol humide, mais jamais enterrée à plus de 4 cm.',
        bullets: [
          'Écartement 50 cm entre lignes × 10 cm sur la ligne, 2 grains par poquet.',
          'Profondeur 3–4 cm maximum, sur sol bien ressuyé.',
          'Dose de semence : {{seed}} kg/ha.',
          'Inoculez la semence avec un rhizobium adapté, à l’ombre et juste avant le semis.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation',
        body:
          'Bien inoculé, le soja fixe son azote. Apporter de l’urée revient à payer pour empêcher la nodulation. Le phosphore et le potassium restent indispensables.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, en bande au semis.',
          'Pas d’urée : l’azote du sol suffit si l’inoculation a réussi.',
          'Sur sol carencé, un complément de potasse améliore le remplissage des gousses.',
          'Le soja laisse de l’azote pour la céréale suivante : comptez-le dans votre rotation.',
        ],
      },
      {
        id: 'entretien',
        title: 'Adventices et ravageurs',
        body:
          'Le soja est lent à couvrir le sol : les 30 premiers jours décident du rendement. Ensuite, surveillez la punaise verte, qui pique les gousses en formation.',
        bullets: [
          'Sarclez à 15 et 30 jours, avant que les adventices ne dépassent les plants.',
          'Punaise verte et chenilles : surveillez à la floraison et à la formation des gousses.',
          'Évitez l’irrigation excessive : l’excès d’eau fait pourrir les racines et favorise la pourriture des gousses.',
          'Ne travaillez pas la parcelle avec des outils contaminés d’une autre parcelle de soja.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte et battage',
        body:
          'Récoltez dès que les gousses brunissent et que les grains résistent sous l’ongle. Trop attendre, les gousses éclatent et le grain se perd au champ.',
        bullets: [
          'Coupez les plants tôt le matin, quand la rosée limite l’éclatement des gousses.',
          'Battez sur bâche, doucement : un battage violent casse les grains et fait baisser le prix.',
          'Séchez jusqu’à 12–13 % d’humidité avant stockage.',
          'Stockez en sacs propres, à l’abri de l’humidité, en surveillant les insectes.',
        ],
      },
    ],
    faq: [
      {
        q: 'Faut-il de l’engrais azoté pour le soja ?',
        a: 'Non, si la semence a été inoculée avec un rhizobium. L’urée est inutile et peut réduire la nodulation ; ce sont le phosphore et le potassium qui comptent.',
      },
      {
        q: 'Pourquoi mon soja lève-t-il mal ?',
        a: 'Le plus souvent : semis trop profond (plus de 4 cm), sol croûté ou semence non inoculée. Semez à 3–4 cm sur sol ressuyé.',
      },
      {
        q: 'Quel rendement pour le soja à l’hectare ?',
        a: 'Le rendement de référence EaseTask est de 1,5 t/ha, avec inoculation, semis en lignes et deux sarclages.',
      },
    ],
  },
  {
    key: 'bissap',
    title: 'Bissap',
    headline: 'Guide de culture du bissap (oseille de Guinée)',
    intro:
      'Le bissap se vend séché, en calices rouges, à un prix qui justifie une culture soignée. Le secret tient en deux points : récolter les calices jeunes et les sécher à l’ombre pour garder la couleur.',
    readMinutes: 5,
    sections: [
      {
        id: 'sol',
        title: 'Parcelle et sol',
        body:
          'Le bissap aime les sols profonds, bien drainés, avec un pH de 5,5 à 7,5. Il supporte la chaleur mais pas l’excès d’eau, qui fait pourrir le collet.',
        bullets: [
          'Évitez les bas-fonds : le bissap y meurt en quelques jours de pluie continue.',
          'Un labour léger suffit : la plante a un système racinaire pivotant.',
          'Prévoyez de l’espace : un bissap bien conduit atteint 2 m de haut.',
          'Éloignez-le des parcelles traitées récemment : les calices se récoltent souvent à la main.',
        ],
      },
      {
        id: 'semis',
        title: 'Semis et densité',
        body:
          'Semez directement après les premières pluies utiles, en poquets de 2 à 3 graines. Le bissap lève vite quand le sol est chaud ; un semis trop dense donne des plants grêles et peu de calices.',
        bullets: [
          'Écartement 80 cm entre lignes × 50 cm sur la ligne.',
          'Dose de semence : {{seed}} kg/ha.',
          'Profondeur 2–3 cm, sur sol humide.',
          'Démarier à 15 jours pour garder un plant vigoureux par poquet.',
        ],
      },
      {
        id: 'fertilisation',
        title: 'Fertilisation',
        body:
          'Le bissap ne doit pas pousser en feuilles : un excès d’azote retarde la floraison et donne peu de calices. Un fond modéré et une petite couverture suffisent.',
        bullets: [
          'Fond : {{npk}} kg de NPK par hectare, au semis.',
          'Couverture : {{urea}} kg d’urée par hectare maximum, au démarrage.',
          'Apportez du potassium si les calices restent petits.',
          'Un peu de fumier composté améliore la couleur et la taille des calices.',
        ],
      },
      {
        id: 'entretien',
        title: 'Entretien et ravageurs',
        body:
          'Le bissap est rustique : deux sarclages et une surveillance des pucerons suffisent dans la plupart des cas. L’oïdium apparaît en fin de saison humide.',
        bullets: [
          'Sarclez à 3 et 6 semaines, puis laissez la plante couvrir le sol.',
          'Pucerons : surveillez les jeunes pousses et les boutons floraux.',
          'Oïdium (poudre blanche sur les feuilles) : aérez, évitez l’arrosage sur le feuillage.',
          'Ne récoltez pas les calices mouillés : ils noircissent au séchage.',
        ],
      },
      {
        id: 'recolte',
        title: 'Récolte et séchage',
        body:
          'Récoltez les calices charnus 3 à 4 semaines après la floraison, quand ils sont rouges et fermes, avant que la capsule ne durcisse. La récolte s’échelonne sur plusieurs semaines.',
        bullets: [
          'Détachez le calice autour de la capsule, sans arracher la tige.',
          'Séchez à l’ombre, en couche mince, sur claies : le soleil direct brunit le produit.',
          'Comptez 4 à 5 kg de calices frais pour 1 kg sec.',
          'Stockez en sacs propres, à l’abri de l’humidité, loin des épices fortes.',
        ],
      },
    ],
    faq: [
      {
        q: 'Quand semer le bissap ?',
        a: 'Après les premières pluies utiles, en juin-juillet, pour récolter les calices à partir de septembre.',
      },
      {
        q: 'Pourquoi mes calices de bissap sont-ils bruns ?',
        a: 'Le plus souvent un séchage au soleil direct ou une récolte trop tardive. Séchez à l’ombre, en couche mince, dès que les calices sont fermes.',
      },
      {
        q: 'Quel rendement pour le bissap à l’hectare ?',
        a: 'Le rendement de référence EaseTask est de 0,6 t/ha de calices secs, soit environ 3 t de calices frais.',
      },
    ],
  },
]
