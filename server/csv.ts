import type { ComputedPlan } from './catalog.js'

const escapeCell = (value: string | number) => {
  const text = String(value).replace(/"/g, '""')
  return /[";\n]/.test(text) ? `"${text}"` : text
}

const number = (value: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value)

export function buildPlanCsv(plan: ComputedPlan): string {
  const lines: string[] = []
  const row = (...cells: (string | number)[]) => lines.push(cells.map(escapeCell).join(';'))

  row('DOSSIER DE RECOLTE EASETASK')
  row('Exploitation', plan.input.name)
  row('Culture', plan.crop.label)
  row('Parcelle', plan.input.plot || '-')
  row('Region', plan.input.region || '-')
  row('Surface (ha)', number(plan.input.areaHa))
  row('Date de semis', plan.input.plantingDate)
  row('Recolte estimee', plan.harvestDate)
  row('Rendement estime (t)', number(plan.yieldEstimate.tonnes))
  row('Cout total (FCFA)', plan.budget.total)
  row('Revenu estime (FCFA)', plan.budget.revenue)
  row('Marge nette (FCFA)', plan.budget.margin)
  row('')

  row('BESOINS')
  row('Categorie', 'Article', 'Quantite', 'Unite', 'Cout unitaire (FCFA)', 'Cout total (FCFA)')
  plan.needs.forEach((need) => {
    row(need.category, need.item, number(need.quantity), need.unit, need.unitCost, need.total)
  })
  row('')
  row('CALENDRIER')
  row('Etape', 'Date', 'Jours apres semis', 'Duree (jours)', 'Details')
  plan.timeline.forEach((step) => {
    row(step.label, step.date, step.dayOffset, step.durationDays, step.description)
  })
  row('')
  row('RECOMMANDATIONS')
  plan.recommendations.forEach((tip, index) => row(index + 1, tip))

  if (plan.alerts.length > 0) {
    row('')
    row('ALERTES')
    plan.alerts.forEach((alert, index) => row(index + 1, alert))
  }

  return `\uFEFF${lines.join('\r\n')}`
}

export function csvFileName(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 48)
  return `easetask-besoins-${slug || 'recolte'}.csv`
}
