export type CropKey =
  | 'mais'
  | 'mil'
  | 'sorgho'
  | 'arachide'
  | 'riz'
  | 'niebe'
  | 'oignon'
  | 'tomate'
  | 'manioc'
  | 'pasteque'
  | 'piment'
  | 'gombo'
  | 'patatedouce'
  | 'igname'
  | 'sesame'
  | 'soja'
  | 'chou'
  | 'aubergine'
  | 'bissap'
  | 'pommedeterre'

export interface Crop {
  key: CropKey
  label: string
  emoji: string
  cycleDays: number
  yieldPerHa: number
  pricePerKg: number
  seedRate: number
  seedCostPerKg: number
  npkPerHa: number
  ureaPerHa: number
  pesticidePerHa: number
  labourDaysPerHa: number
  equipment: string[]
  irrigation: 'pluvial' | 'irrigue' | 'mixte'
  season: string
  tips: string[]
}

const NPK_PRICE = 450
const UREA_PRICE = 380
const PESTICIDE_PRICE = 9000
const LABOUR_DAY_PRICE = 3000
const BAG_PRICE = 1500
const TRANSPORT_PER_TONNE = 12000

const EQUIPMENT_RATES: Record<string, number> = {
  'Houe / daba': 3500,
  'Semoir manuel': 12000,
  'Pulvérisateur à dos': 25000,
  Charrette: 60000,
  'Motopompe': 145000,
  Décortiqueuse: 90000,
  Râpeuse: 175000,
  Tuteurs: 800,
  'Bâche / film': 45000,
  Arrosoir: 6000,
  'Repiqueuse': 45000,
}

export const CROPS: Crop[] = [
  {
    key: 'mais',
    label: 'Maïs',
    emoji: '🌽',
    cycleDays: 100,
    yieldPerHa: 4,
    pricePerKg: 200,
    seedRate: 20,
    seedCostPerKg: 1500,
    npkPerHa: 150,
    ureaPerHa: 100,
    pesticidePerHa: 1.5,
    labourDaysPerHa: 32,
    equipment: ['Houe / daba', 'Semoir manuel', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet (saison des pluies)',
    tips: [
      'Semer dès les premières pluies utiles (20 mm) pour profiter de la saison.',
      'Butter les plants 3 semaines après le semis pour renforcer les racines.',
      'Sécher les épis à 14 % d’humidité avant stockage pour éviter les moisissures.',
    ],
  },
  {
    key: 'mil',
    label: 'Mil',
    emoji: '🌾',
    cycleDays: 95,
    yieldPerHa: 1.5,
    pricePerKg: 250,
    seedRate: 8,
    seedCostPerKg: 1000,
    npkPerHa: 80,
    ureaPerHa: 50,
    pesticidePerHa: 0.5,
    labourDaysPerHa: 24,
    equipment: ['Houe / daba', 'Semoir manuel', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet',
    tips: [
      'Privilégier les variétés améliorées à cycle court en zone sahélienne.',
      'Effectuer un démariage à 15 jours pour garder 2 plants par poquet.',
      'Protéger les épis des oiseaux pendant la maturation.',
    ],
  },
  {
    key: 'sorgho',
    label: 'Sorgho',
    emoji: '🌾',
    cycleDays: 110,
    yieldPerHa: 2.2,
    pricePerKg: 220,
    seedRate: 10,
    seedCostPerKg: 900,
    npkPerHa: 100,
    ureaPerHa: 60,
    pesticidePerHa: 0.8,
    labourDaysPerHa: 26,
    equipment: ['Houe / daba', 'Semoir manuel', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet',
    tips: [
      'Le sorgho tolère mieux la sécheresse que le maïs : idéal en zone à pluviométrie irrégulière.',
      'Surveiller la cécidomyie et les pucerons dès la floraison.',
      'Battre les panicules sur une aire propre pour limiter les impuretés.',
    ],
  },
  {
    key: 'arachide',
    label: 'Arachide',
    emoji: '🥜',
    cycleDays: 95,
    yieldPerHa: 1.4,
    pricePerKg: 350,
    seedRate: 60,
    seedCostPerKg: 800,
    npkPerHa: 60,
    ureaPerHa: 0,
    pesticidePerHa: 0.6,
    labourDaysPerHa: 30,
    equipment: ['Houe / daba', 'Décortiqueuse', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet',
    tips: [
      'Utiliser des semences décortiquées moins de 15 jours avant le semis.',
      'Butter légèrement pour faciliter la pénétration des gynophores.',
      'Arracher à maturité (feuilles jaunissantes) pour éviter les gousses germées.',
    ],
  },
  {
    key: 'riz',
    label: 'Riz',
    emoji: '🌾',
    cycleDays: 120,
    yieldPerHa: 4.5,
    pricePerKg: 300,
    seedRate: 60,
    seedCostPerKg: 700,
    npkPerHa: 150,
    ureaPerHa: 100,
    pesticidePerHa: 2,
    labourDaysPerHa: 45,
    equipment: ['Repiqueuse', 'Motopompe', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Juillet – août (irrigué)',
    tips: [
      'Maintenir 5 cm d’eau pendant le tallage, puis drainer 10 jours avant la récolte.',
      'Repiquer des plants de 21 jours, 2–3 brins par poquet.',
      'Battre sur bâche et sécher jusqu’à 14 % d’humidité.',
    ],
  },
  {
    key: 'niebe',
    label: 'Niébé',
    emoji: '🫘',
    cycleDays: 75,
    yieldPerHa: 1,
    pricePerKg: 400,
    seedRate: 25,
    seedCostPerKg: 900,
    npkPerHa: 40,
    ureaPerHa: 0,
    pesticidePerHa: 1,
    labourDaysPerHa: 22,
    equipment: ['Houe / daba', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juillet – août',
    tips: [
      'Variété à cycle court recommandée pour échapper à la fin des pluies.',
      'Traiter contre la punaise mordante dès la formation des gousses.',
      'Étaler les gousses au soleil 3 jours avant le battage.',
    ],
  },
  {
    key: 'oignon',
    label: 'Oignon',
    emoji: '🧅',
    cycleDays: 115,
    yieldPerHa: 25,
    pricePerKg: 350,
    seedRate: 4,
    seedCostPerKg: 12000,
    npkPerHa: 200,
    ureaPerHa: 100,
    pesticidePerHa: 3,
    labourDaysPerHa: 70,
    equipment: ['Motopompe', 'Arrosoir', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Octobre – novembre (contre-saison)',
    tips: [
      'Repiquer sur planches surélevées pour maîtriser l’humidité du sol.',
      'Arrêter l’irrigation 10 jours avant l’arrachage pour améliorer la conservation.',
      'Sécher les bulbes 2 semaines à l’ombre ventilée avant stockage.',
    ],
  },
  {
    key: 'tomate',
    label: 'Tomate',
    emoji: '🍅',
    cycleDays: 100,
    yieldPerHa: 30,
    pricePerKg: 300,
    seedRate: 0.4,
    seedCostPerKg: 25000,
    npkPerHa: 180,
    ureaPerHa: 80,
    pesticidePerHa: 4,
    labourDaysPerHa: 80,
    equipment: ['Tuteurs', 'Motopompe', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Novembre – janvier (contre-saison)',
    tips: [
      'Pailler le sol pour limiter l’évaporation et les maladies fongiques.',
      'Tuteurer et tailler les gourmands chaque semaine.',
      'Récolter tous les 2 jours et conditionner dans des caisses propres.',
    ],
  },
  {
    key: 'manioc',
    label: 'Manioc',
    emoji: '🥔',
    cycleDays: 300,
    yieldPerHa: 20,
    pricePerKg: 120,
    seedRate: 1200,
    seedCostPerKg: 40,
    npkPerHa: 60,
    ureaPerHa: 0,
    pesticidePerHa: 0.5,
    labourDaysPerHa: 40,
    equipment: ['Houe / daba', 'Râpeuse', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – septembre',
    tips: [
      'Planter des boutures saines de 25 cm, âgées de 8 à 12 mois.',
      'Butter les plants 2 mois après plantation.',
      'Récolter 9 à 12 mois après plantation selon la variété.',
    ],
  },
  {
    key: 'pasteque',
    label: 'Pastèque',
    emoji: '🍉',
    cycleDays: 85,
    yieldPerHa: 15,
    pricePerKg: 200,
    seedRate: 3,
    seedCostPerKg: 15000,
    npkPerHa: 120,
    ureaPerHa: 60,
    pesticidePerHa: 2,
    labourDaysPerHa: 45,
    equipment: ['Motopompe', 'Bâche / film', 'Arrosoir', 'Charrette'],
    irrigation: 'mixte',
    season: 'Mars – avril (contre-saison)',
    tips: [
      'Semer sur poquets de 2 graines, espacés de 1,5 m.',
      'Réduire l’irrigation à l’approche de la maturité pour concentrer le sucre.',
      'Récolter quand la vrille du pédoncule sèche.',
    ],
  },
  {
    key: 'piment',
    label: 'Piment',
    emoji: '🌶️',
    cycleDays: 120,
    yieldPerHa: 8,
    pricePerKg: 500,
    seedRate: 0.5,
    seedCostPerKg: 30000,
    npkPerHa: 150,
    ureaPerHa: 70,
    pesticidePerHa: 3,
    labourDaysPerHa: 55,
    equipment: ['Motopompe', 'Pulvérisateur à dos', 'Arrosoir', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Octobre – décembre (contre-saison)',
    tips: [
      'Repiquer à 40 cm entre plants et 60 cm entre lignes.',
      'Récolter à maturité pour obtenir un meilleur prix au séchage.',
      'Sécher à l’ombre pour préserver la couleur et la valeur marchande.',
    ],
  },
  {
    key: 'gombo',
    label: 'Gombo',
    emoji: '🌿',
    cycleDays: 90,
    yieldPerHa: 6,
    pricePerKg: 400,
    seedRate: 8,
    seedCostPerKg: 5000,
    npkPerHa: 100,
    ureaPerHa: 50,
    pesticidePerHa: 2,
    labourDaysPerHa: 40,
    equipment: ['Houe / daba', 'Pulvérisateur à dos', 'Arrosoir', 'Charrette'],
    irrigation: 'mixte',
    season: 'Juillet – septembre',
    tips: [
      'Récolter les fruits jeunes (5–7 cm) tous les 2 jours.',
      'Supprimer les feuilles basses pour aérer le feuillage.',
      'Irriguer régulièrement pour éviter les fruits durs.',
    ],
  },
  {
    key: 'patatedouce',
    label: 'Patate douce',
    emoji: '🍠',
    cycleDays: 105,
    yieldPerHa: 12,
    pricePerKg: 175,
    seedRate: 45,
    seedCostPerKg: 500,
    npkPerHa: 80,
    ureaPerHa: 40,
    pesticidePerHa: 1,
    labourDaysPerHa: 38,
    equipment: ['Houe / daba', 'Charrette', 'Arrosoir'],
    irrigation: 'mixte',
    season: 'Juillet – août',
    tips: [
      'Planter des boutures saines de 25–30 cm, à plat ou en butte selon le drainage.',
      'Butter 3 semaines après plantation : les racines tubérisent mieux dans un sol meuble.',
      'Récolter 3,5 à 4 mois après plantation, avant que le sol ne durcisse.',
    ],
  },
  {
    key: 'igname',
    label: 'Igname',
    emoji: '🍠',
    cycleDays: 240,
    yieldPerHa: 15,
    pricePerKg: 250,
    seedRate: 1500,
    seedCostPerKg: 200,
    npkPerHa: 60,
    ureaPerHa: 0,
    pesticidePerHa: 0.5,
    labourDaysPerHa: 65,
    equipment: ['Houe / daba', 'Tuteurs', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Mars – avril (avant les pluies)',
    tips: [
      'Utiliser des tubercules semences de 300–500 g, prégermés à l’ombre.',
      'Tuteurer chaque plant : la liane exposée au soleil produit de plus gros tubercules.',
      'Éviter les sols lourds et gorgés d’eau, qui font pourrir les tubercules.',
    ],
  },
  {
    key: 'sesame',
    label: 'Sésame',
    emoji: '🌱',
    cycleDays: 105,
    yieldPerHa: 0.7,
    pricePerKg: 900,
    seedRate: 5,
    seedCostPerKg: 3000,
    npkPerHa: 50,
    ureaPerHa: 0,
    pesticidePerHa: 0.5,
    labourDaysPerHa: 28,
    equipment: ['Houe / daba', 'Semoir manuel', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet',
    tips: [
      'Semer en lignes espacées de 50 cm : le sésame supporte mal la concurrence.',
      'Récolter quand les capsules basses jaunissent, avant qu’elles ne s’ouvrent.',
      'Sécher les tiges en bottes tête en bas sur une bâche pour récupérer les graines.',
    ],
  },
  {
    key: 'soja',
    label: 'Soja',
    emoji: '🌱',
    cycleDays: 100,
    yieldPerHa: 1.5,
    pricePerKg: 350,
    seedRate: 45,
    seedCostPerKg: 1000,
    npkPerHa: 60,
    ureaPerHa: 0,
    pesticidePerHa: 1,
    labourDaysPerHa: 30,
    equipment: ['Houe / daba', 'Semoir manuel', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet',
    tips: [
      'Inoculer la semence avec un rhizobium adapté : le soja fixe lui-même son azote.',
      'Semer à 4 cm de profondeur maximum, sur un sol bien ressuyé.',
      'Battre dès que les gousses brunissent pour éviter l’éclatement.',
    ],
  },
  {
    key: 'chou',
    label: 'Chou',
    emoji: '🥬',
    cycleDays: 90,
    yieldPerHa: 22,
    pricePerKg: 250,
    seedRate: 0.5,
    seedCostPerKg: 35000,
    npkPerHa: 180,
    ureaPerHa: 90,
    pesticidePerHa: 3.5,
    labourDaysPerHa: 78,
    equipment: ['Repiqueuse', 'Motopompe', 'Arrosoir', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Novembre – janvier (contre-saison)',
    tips: [
      'Repiquer des plants de 4–5 feuilles, à 40 cm en tous sens.',
      'Arroser régulièrement : un stress hydrique fait éclater les pommes.',
      'Traiter préventivement contre la teigne et les pucerons dès la reprise.',
    ],
  },
  {
    key: 'aubergine',
    label: 'Aubergine africaine',
    emoji: '🍆',
    cycleDays: 105,
    yieldPerHa: 12,
    pricePerKg: 300,
    seedRate: 0.4,
    seedCostPerKg: 22000,
    npkPerHa: 150,
    ureaPerHa: 70,
    pesticidePerHa: 3,
    labourDaysPerHa: 68,
    equipment: ['Repiqueuse', 'Motopompe', 'Arrosoir', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Octobre – janvier (contre-saison)',
    tips: [
      'Repiquer à 60 cm entre lignes et 40 cm sur la ligne.',
      'Pailler le sol pour limiter l’évaporation et les attaques de flétrissement.',
      'Récolter les fruits jeunes et fermes deux fois par semaine.',
    ],
  },
  {
    key: 'bissap',
    label: 'Bissap',
    emoji: '🌺',
    cycleDays: 130,
    yieldPerHa: 0.6,
    pricePerKg: 1500,
    seedRate: 6,
    seedCostPerKg: 2500,
    npkPerHa: 80,
    ureaPerHa: 30,
    pesticidePerHa: 1,
    labourDaysPerHa: 48,
    equipment: ['Houe / daba', 'Semoir manuel', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'pluvial',
    season: 'Juin – juillet',
    tips: [
      'Semer après les premières pluies utiles, en lignes espacées de 80 cm.',
      'Récolter les calices charnus 3 à 4 semaines après la floraison, avant qu’ils ne sèchent sur pied.',
      'Sécher à l’ombre pour conserver la couleur rouge, très valorisée au marché.',
    ],
  },
  {
    key: 'pommedeterre',
    label: 'Pomme de terre',
    emoji: '🥔',
    cycleDays: 95,
    yieldPerHa: 15,
    pricePerKg: 300,
    seedRate: 2000,
    seedCostPerKg: 350,
    npkPerHa: 200,
    ureaPerHa: 100,
    pesticidePerHa: 4,
    labourDaysPerHa: 75,
    equipment: ['Motopompe', 'Arrosoir', 'Bâche / film', 'Pulvérisateur à dos', 'Charrette'],
    irrigation: 'irrigue',
    season: 'Novembre – février (Niayes)',
    tips: [
      'Utiliser des semences certifiées, prégermées à la lumière avant plantation.',
      'Butter deux fois : les tubercules se forment à l’abri de la lumière.',
      'Réduire l’irrigation 10 jours avant l’arrachage pour durcir la peau.',
    ],
  },
]

export function getCrop(key: string): Crop | undefined {
  return CROPS.find((crop) => crop.key === key)
}

export interface PlanInput {
  name: string
  crop: string
  plot: string
  region: string
  soil: string
  irrigation: string
  areaHa: number
  plantingDate: string
  budget: number
  workers: number
  notes: string
}

export interface NeedItem {
  category: 'Semences' | 'Engrais' | 'Protection' | 'Main-d’œuvre' | 'Matériel' | 'Logistique'
  item: string
  quantity: number
  unit: string
  unitCost: number
  total: number
}

export interface TimelineStep {
  key: string
  label: string
  date: string
  dayOffset: number
  durationDays: number
  description: string
}

export interface ComputedPlan {
  crop: Pick<Crop, 'key' | 'label' | 'emoji' | 'cycleDays' | 'season' | 'pricePerKg' | 'yieldPerHa'>
  input: PlanInput
  harvestDate: string
  harvestWindow: { from: string; to: string }
  daysToHarvest: number
  timeline: TimelineStep[]
  needs: NeedItem[]
  budget: {
    seeds: number
    fertilizer: number
    protection: number
    labour: number
    equipment: number
    logistics: number
    total: number
    revenue: number
    margin: number
    roi: number
    declared: number
    gap: number
  }
  yieldEstimate: { tonnes: number; bags: number; pricePerKg: number }
  recommendations: string[]
  alerts: string[]
}

const round = (value: number, decimals = 0) => {
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T12:00:00Z`).getTime()
  const to = new Date(`${toIso}T12:00:00Z`).getTime()
  return Math.round((to - from) / 86_400_000)
}

export function computePlan(input: PlanInput): ComputedPlan {
  const crop = getCrop(input.crop)
  if (!crop) throw new Error(`Culture inconnue : ${input.crop}`)

  const area = Math.max(0.05, Number(input.areaHa) || 0)
  const plantingDate = /^\d{4}-\d{2}-\d{2}$/.test(input.plantingDate)
    ? input.plantingDate
    : new Date().toISOString().slice(0, 10)

  const harvestDate = addDays(plantingDate, crop.cycleDays)
  const harvestFrom = addDays(harvestDate, -5)
  const harvestTo = addDays(harvestDate, 7)

  const timeline: TimelineStep[] = [
    {
      key: 'preparation',
      label: 'Préparation du sol',
      date: addDays(plantingDate, -14),
      dayOffset: -14,
      durationDays: 5,
      description: 'Labour, hersage et nivellement de la parcelle. Épandage du fumier si disponible.',
    },
    {
      key: 'semis',
      label: crop.key === 'riz' ? 'Pépinière & repiquage' : 'Semis / plantation',
      date: plantingDate,
      dayOffset: 0,
      durationDays: 2,
      description: `Mise en place de ${crop.label.toLowerCase()} sur ${round(area, 2)} ha, en respectant les écartements recommandés.`,
    },
    {
      key: 'fertilisation-fond',
      label: 'Fertilisation de fond',
      date: addDays(plantingDate, 7),
      dayOffset: 7,
      durationDays: 1,
      description: `Apport de ${round(crop.npkPerHa * area)} kg de NPK (${crop.npkPerHa} kg/ha).`,
    },
    {
      key: 'demariage',
      label: 'Démariage / contrôle levée',
      date: addDays(plantingDate, 14),
      dayOffset: 14,
      durationDays: 2,
      description: 'Vérifier la levée, combler les manques et conserver les plants les plus vigoureux.',
    },
    {
      key: 'desherbage-1',
      label: 'Désherbage n°1',
      date: addDays(plantingDate, 21),
      dayOffset: 21,
      durationDays: 3,
      description: 'Sarclage manuel et buttage léger pour limiter la concurrence des adventices.',
    },
    ...(crop.ureaPerHa > 0
      ? [
          {
            key: 'fertilisation-couverture',
            label: 'Fertilisation de couverture',
            date: addDays(plantingDate, 30),
            dayOffset: 30,
            durationDays: 1,
            description: `Apport de ${round(crop.ureaPerHa * area)} kg d’urée, enfouis puis irrigués.`,
          },
        ]
      : []),
    {
      key: 'traitement-1',
      label: 'Traitement phytosanitaire',
      date: addDays(plantingDate, 40),
      dayOffset: 40,
      durationDays: 1,
      description: 'Surveillance des ravageurs et traitement ciblé avec le produit homologué.',
    },
    {
      key: 'desherbage-2',
      label: 'Désherbage n°2',
      date: addDays(plantingDate, 50),
      dayOffset: 50,
      durationDays: 3,
      description: 'Second sarclage et contrôle des maladies foliaires.',
    },
    {
      key: 'recolte',
      label: 'Récolte',
      date: harvestDate,
      dayOffset: crop.cycleDays,
      durationDays: Math.max(2, Math.ceil(area * 3)),
      description: `Récolte prévue autour du ${harvestDate}. Prévoir ${Math.max(2, Math.ceil(area * 3))} jours de main-d’œuvre.`,
    },
    {
      key: 'sechage',
      label: 'Séchage & tri',
      date: addDays(harvestDate, 3),
      dayOffset: crop.cycleDays + 3,
      durationDays: 4,
      description: 'Séchage à l’air libre puis tri et élimination des produits abîmés.',
    },
    {
      key: 'conditionnement',
      label: 'Conditionnement',
      date: addDays(harvestDate, 7),
      dayOffset: crop.cycleDays + 7,
      durationDays: 2,
      description: 'Mise en sacs de 50 kg, étiquetage et pesée pour la vente.',
    },
    {
      key: 'commercialisation',
      label: 'Commercialisation',
      date: addDays(harvestDate, 12),
      dayOffset: crop.cycleDays + 12,
      durationDays: 5,
      description: 'Vente sur le marché local ou groupage avec la coopérative pour un meilleur prix.',
    },
  ]

  const tonnes = crop.yieldPerHa * area
  const bags = Math.ceil((tonnes * 1000) / 50)
  const needs: NeedItem[] = []

  const push = (item: Omit<NeedItem, 'total'>) => {
    needs.push({ ...item, total: round(item.quantity * item.unitCost) })
  }

  push({
    category: 'Semences',
    item: `Semences de ${crop.label.toLowerCase()}`,
    quantity: round(crop.seedRate * area, 2),
    unit: 'kg',
    unitCost: crop.seedCostPerKg,
  })

  if (crop.npkPerHa > 0) {
    push({
      category: 'Engrais',
      item: 'Engrais NPK 15-15-15',
      quantity: round(crop.npkPerHa * area),
      unit: 'kg',
      unitCost: NPK_PRICE,
    })
  }

  if (crop.ureaPerHa > 0) {
    push({
      category: 'Engrais',
      item: 'Urée 46 %',
      quantity: round(crop.ureaPerHa * area),
      unit: 'kg',
      unitCost: UREA_PRICE,
    })
  }

  if (crop.pesticidePerHa > 0) {
    push({
      category: 'Protection',
      item: 'Produit phytosanitaire homologué',
      quantity: round(crop.pesticidePerHa * area, 2),
      unit: 'L',
      unitCost: PESTICIDE_PRICE,
    })
  }

  push({
    category: 'Main-d’œuvre',
    item: 'Main-d’œuvre (préparation, entretien, récolte)',
    quantity: Math.ceil(crop.labourDaysPerHa * area),
    unit: 'jour',
    unitCost: LABOUR_DAY_PRICE,
  })

  crop.equipment.forEach((equipment) => {
    push({
      category: 'Matériel',
      item: equipment,
      quantity: Math.max(1, Math.ceil(area / 2)),
      unit: 'unité',
      unitCost: EQUIPMENT_RATES[equipment] ?? 10000,
    })
  })

  push({
    category: 'Logistique',
    item: 'Sacs de conditionnement 50 kg',
    quantity: bags,
    unit: 'sac',
    unitCost: BAG_PRICE,
  })

  push({
    category: 'Logistique',
    item: 'Transport vers le marché',
    quantity: round(tonnes, 2),
    unit: 'tonne',
    unitCost: TRANSPORT_PER_TONNE,
  })

  const sum = (category: NeedItem['category']) =>
    needs.filter((need) => need.category === category).reduce((acc, need) => acc + need.total, 0)

  const seeds = sum('Semences')
  const fertilizer = sum('Engrais')
  const protection = sum('Protection')
  const labour = sum('Main-d’œuvre')
  const equipment = sum('Matériel')
  const logistics = sum('Logistique')
  const total = seeds + fertilizer + protection + labour + equipment + logistics
  const revenue = round(tonnes * 1000 * crop.pricePerKg)
  const margin = revenue - total
  const declared = Math.max(0, Number(input.budget) || 0)
  const roi = total > 0 ? round((margin / total) * 100) : 0

  const alerts: string[] = []
  if (declared > 0 && declared < total) {
    alerts.push(
      `Le budget déclaré (${declared.toLocaleString('fr-FR')} FCFA) couvre ${Math.round(
        (declared / total) * 100,
      )} % du coût estimé. Prévoyez ${(total - declared).toLocaleString('fr-FR')} FCFA supplémentaires.`,
    )
  }
  if (input.irrigation === 'pluvial' && crop.irrigation === 'irrigue') {
    alerts.push(
      `${crop.label} nécessite une irrigation maîtrisée. En culture pluviale, le rendement sera fortement réduit.`,
    )
  }
  const month = Number(plantingDate.slice(5, 7))
  if (input.irrigation === 'pluvial' && (month < 5 || month > 8)) {
    alerts.push(
      'Date de semis hors saison des pluies : vérifiez la disponibilité en eau avant de démarrer.',
    )
  }
  if (input.workers > 0 && input.workers < Math.ceil(area * 2)) {
    alerts.push(
      `Main-d’œuvre déclarée faible pour ${round(area, 2)} ha. Prévoyez au moins ${Math.ceil(
        area * 2,
      )} personnes pendant la récolte.`,
    )
  }

  const recommendations = [
    ...crop.tips,
    `Faire analyser le sol avant l’apport d’engrais pour ajuster la dose de NPK.`,
    `Tenir un cahier de charges (dates, quantités, coûts) pour piloter la prochaine campagne.`,
    `Négocier la vente groupée : les coopératives offrent souvent 10 à 20 % de plus que le marché de détail.`,
  ]

  return {
    crop: {
      key: crop.key,
      label: crop.label,
      emoji: crop.emoji,
      cycleDays: crop.cycleDays,
      season: crop.season,
      pricePerKg: crop.pricePerKg,
      yieldPerHa: crop.yieldPerHa,
    },
    input,
    harvestDate,
    harvestWindow: { from: harvestFrom, to: harvestTo },
    daysToHarvest: daysBetween(new Date().toISOString().slice(0, 10), harvestDate),
    timeline,
    needs,
    budget: {
      seeds,
      fertilizer,
      protection,
      labour,
      equipment,
      logistics,
      total,
      revenue,
      margin,
      roi,
      declared,
      gap: declared - total,
    },
    yieldEstimate: { tonnes: round(tonnes, 2), bags, pricePerKg: crop.pricePerKg },
    recommendations,
    alerts,
  }
}

export function publicCatalog() {
  return CROPS.map((crop) => ({
    key: crop.key,
    label: crop.label,
    emoji: crop.emoji,
    cycleDays: crop.cycleDays,
    yieldPerHa: crop.yieldPerHa,
    pricePerKg: crop.pricePerKg,
    irrigation: crop.irrigation,
    season: crop.season,
    equipment: crop.equipment,
  }))
}
