import { Router } from 'express'
import { computePlan, getCrop, type PlanInput } from '../catalog.js'
import { buildPlanCsv, csvFileName } from '../csv.js'
import { buildPlanPdf, pdfFileName } from '../pdf.js'
import { store, type PlanRow } from '../store.js'
import type { AuthedRequest } from '../auth.js'

const router = Router()

const SOILS = ['Limoneux', 'Sableux', 'Argileux', 'Latéritique', 'Humifère']
const IRRIGATIONS = ['pluvial', 'irrigue']

function parsePlanInput(body: Record<string, unknown>): { input?: PlanInput; error?: string } {
  const name = String(body.name ?? '').trim()
  const cropKey = String(body.crop ?? '').trim()
  const areaHa = Number(body.areaHa)
  const plantingDate = String(body.plantingDate ?? '').slice(0, 10)

  if (name.length < 3) return { error: 'Donnez un nom à votre parcelle (3 caractères minimum).' }
  if (!getCrop(cropKey)) return { error: 'Choisissez une culture valide.' }
  if (!Number.isFinite(areaHa) || areaHa <= 0 || areaHa > 1000) {
    return { error: 'La surface doit être comprise entre 0,05 et 1000 hectares.' }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(plantingDate) || Number.isNaN(Date.parse(plantingDate))) {
    return { error: 'Date de semis invalide.' }
  }

  const irrigation = IRRIGATIONS.includes(String(body.irrigation)) ? String(body.irrigation) : 'pluvial'
  const soil = SOILS.includes(String(body.soil)) ? String(body.soil) : 'Limoneux'

  return {
    input: {
      name,
      crop: cropKey,
      plot: String(body.plot ?? '').trim().slice(0, 80),
      region: String(body.region ?? '').trim().slice(0, 80),
      soil,
      irrigation,
      areaHa: Math.round(areaHa * 100) / 100,
      plantingDate,
      budget: Math.max(0, Math.round(Number(body.budget) || 0)),
      workers: Math.max(0, Math.round(Number(body.workers) || 0)),
      notes: String(body.notes ?? '').trim().slice(0, 600),
    },
  }
}

function rowToInput(row: PlanRow): PlanInput {
  return {
    name: row.name,
    crop: row.crop,
    plot: row.plot,
    region: row.region,
    soil: row.soil,
    irrigation: row.irrigation,
    areaHa: Number(row.area_ha),
    plantingDate: row.planting_date,
    budget: Number(row.budget),
    workers: Number(row.workers),
    notes: row.notes,
  }
}

function summarize(row: PlanRow) {
  const computed = computePlan(rowToInput(row))
  return {
    ...row,
    summary: {
      cropLabel: computed.crop.label,
      emoji: computed.crop.emoji,
      harvestDate: computed.harvestDate,
      daysToHarvest: computed.daysToHarvest,
      totalCost: computed.budget.total,
      revenue: computed.budget.revenue,
      margin: computed.budget.margin,
      tonnes: computed.yieldEstimate.tonnes,
      alerts: computed.alerts.length,
    },
  }
}

router.get('/', async (req: AuthedRequest, res) => {
  const rows = await store.listPlans(req.user!.id)
  res.json({ plans: rows.map(summarize) })
})

router.post('/preview', (req, res) => {
  const { input, error } = parsePlanInput(req.body ?? {})
  if (!input) {
    res.status(400).json({ error })
    return
  }
  res.json({ plan: computePlan(input) })
})

router.post('/', async (req: AuthedRequest, res) => {
  const { input, error } = parsePlanInput(req.body ?? {})
  if (!input) {
    res.status(400).json({ error })
    return
  }

  const created = await store.createPlan(req.user!.id, {
    name: input.name,
    crop: input.crop,
    plot: input.plot,
    region: input.region,
    soil: input.soil,
    irrigation: input.irrigation,
    area_ha: input.areaHa,
    planting_date: input.plantingDate,
    budget: input.budget,
    workers: input.workers,
    notes: input.notes,
  })

  res.status(201).json({ plan: summarize(created) })
})

router.get('/:id', async (req: AuthedRequest, res) => {
  const row = await store.getPlan(String(req.params.id), req.user!.id)
  if (!row) {
    res.status(404).json({ error: 'Parcelle introuvable.' })
    return
  }
  res.json({ plan: row, computed: computePlan(rowToInput(row)) })
})

router.delete('/:id', async (req: AuthedRequest, res) => {
  const removed = await store.deletePlan(String(req.params.id), req.user!.id)
  if (!removed) {
    res.status(404).json({ error: 'Parcelle introuvable.' })
    return
  }
  res.json({ ok: true })
})

router.get('/:id/pdf', async (req: AuthedRequest, res) => {
  const row = await store.getPlan(String(req.params.id), req.user!.id)
  if (!row) {
    res.status(404).json({ error: 'Parcelle introuvable.' })
    return
  }

  const computed = computePlan(rowToInput(row))
  const pdf = await buildPlanPdf(computed, {
    ownerName: req.user!.name,
    ownerEmail: req.user!.email,
  })

  const disposition = req.query.inline === '1' ? 'inline' : 'attachment'
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename="${pdfFileName(computed.input)}"`,
  )
  res.setHeader('Content-Length', String(pdf.length))
  res.end(pdf)
})

router.get('/:id/csv', async (req: AuthedRequest, res) => {
  const row = await store.getPlan(String(req.params.id), req.user!.id)
  if (!row) {
    res.status(404).json({ error: 'Parcelle introuvable.' })
    return
  }

  const computed = computePlan(rowToInput(row))
  const csv = buildPlanCsv(computed)

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${csvFileName(computed.input.name)}"`)
  res.send(csv)
})

export default router

