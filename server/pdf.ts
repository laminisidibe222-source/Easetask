import PDFDocument from 'pdfkit'
import type { ComputedPlan, PlanInput } from './catalog.js'

const COLORS = {
  brand: '#00A676',
  brandDark: '#00875F',
  deep: '#064534',
  ink: '#0A0F1C',
  muted: '#5B6577',
  line: '#E4E0D6',
  soft: '#F6F4EE',
  white: '#FFFFFF',
  amber: '#B45309',
  amberSoft: '#FEF6E7',
  red: '#B91C1C',
}

const PAGE = { width: 595.28, height: 841.89, margin: 42 }
const CONTENT_WIDTH = PAGE.width - PAGE.margin * 2
const BOTTOM_LIMIT = PAGE.height - PAGE.margin - 24

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T12:00:00Z`))

const fmtLongDate = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T12:00:00Z`))

const money = (value: number) =>
  `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(value))} FCFA`

const qty = (value: number) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value)

export interface PdfMeta {
  ownerName: string
  ownerEmail: string
}

export function buildPlanPdf(plan: ComputedPlan, meta: PdfMeta): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: PAGE.margin, bottom: PAGE.margin, left: PAGE.margin, right: PAGE.margin },
    bufferPages: true,
    info: {
      Title: `Dossier de récolte — ${plan.input.name}`,
      Author: 'EaseTask',
      Subject: `Plan de récolte ${plan.crop.label}`,
    },
  })

  const chunks: Buffer[] = []
  doc.on('data', (chunk: Buffer) => chunks.push(chunk))
  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })

  drawCover(doc, plan, meta)

  let y = 150

  y = drawSectionTitle(doc, y, 'Informations de l’exploitation')
  y = drawInfoGrid(doc, y, [
    ['Exploitant', meta.ownerName],
    ['Culture', plan.crop.label],
    ['Parcelle', plan.input.plot || '—'],
    ['Région', plan.input.region || '—'],
    ['Surface', `${qty(plan.input.areaHa)} ha`],
    ['Type de sol', plan.input.soil],
    ['Irrigation', plan.input.irrigation === 'irrigue' ? 'Irriguée' : 'Pluviale'],
    ['Date de semis', fmtDate(plan.input.plantingDate)],
    ['Récolte estimée', fmtDate(plan.harvestDate)],
    [
      'Fenêtre de récolte',
      `${fmtDate(plan.harvestWindow.from)} au ${fmtDate(plan.harvestWindow.to)}`,
    ],
  ])

  y = drawSectionTitle(doc, y + 10, 'Résumé financier')
  y = drawBudgetBoxes(doc, y, plan)
  y = drawBudgetLine(doc, y, plan)

  if (plan.alerts.length > 0) {
    y = drawAlerts(doc, y, plan.alerts)
  }

  y = drawSectionTitle(doc, y + 14, 'Calendrier cultural')
  y = drawTable(
    doc,
    y,
    [
      { label: 'Étape', width: 130 },
      { label: 'Date', width: 85 },
      { label: 'Durée', width: 50 },
      { label: 'Détails', width: CONTENT_WIDTH - 265 },
    ],
    plan.timeline.map((step) => [
      step.label,
      fmtDate(step.date),
      `${step.durationDays} j`,
      step.description,
    ]),
  )

  y = drawSectionTitle(doc, y + 16, 'Besoins pour la récolte')
  y = drawTable(
    doc,
    y,
    [
      { label: 'Catégorie', width: 85 },
      { label: 'Article', width: 190 },
      { label: 'Quantité', width: 75, align: 'right' },
      { label: 'Coût', width: CONTENT_WIDTH - 350, align: 'right' },
    ],
    plan.needs.map((need) => [
      need.category,
      need.item,
      `${qty(need.quantity)} ${need.unit}`,
      money(need.total),
    ]),
    { totalRow: ['Total', '', '', money(plan.budget.total)] },
  )

  y = drawSectionTitle(doc, y + 16, 'Prévisions de production')
  y = drawInfoGrid(doc, y, [
    ['Rendement estimé', `${qty(plan.yieldEstimate.tonnes)} t`],
    ['Sacs de 50 kg', `${plan.yieldEstimate.bags}`],
    ['Prix de référence', `${money(plan.yieldEstimate.pricePerKg)} / kg`],
    ['Chiffre d’affaires', money(plan.budget.revenue)],
  ])

  y = drawSectionTitle(doc, y + 12, 'Recommandations')
  y = drawBullets(doc, y, plan.recommendations)

  y = drawSectionTitle(doc, y + 12, 'Checklist de récolte')
  y = drawChecklist(
    doc,
    y,
    plan.timeline.map((step) => `${step.label} — ${fmtDate(step.date)}`),
  )

  y = drawSectionTitle(doc, y + 16, 'Validation & suivi')
  drawSignatures(doc, y)

  drawFooters(doc)
  doc.end()
  return finished
}

type Doc = InstanceType<typeof PDFDocument>

function drawCover(doc: Doc, plan: ComputedPlan, meta: PdfMeta) {
  doc.rect(0, 0, PAGE.width, 128).fill(COLORS.deep)
  doc.rect(0, 128, PAGE.width, 4).fill(COLORS.brand)

  doc.circle(PAGE.margin + 13, 44, 13).fill(COLORS.brand)
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(COLORS.deep)
    .text('E', PAGE.margin + 9, 38, { width: 10 })

  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .fillColor(COLORS.white)
    .text('EaseTask', PAGE.margin + 34, 33)

  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#9FE7D0')
    .text('DOSSIER DE RÉCOLTE', PAGE.margin + 35, 57, { characterSpacing: 1.8 })

  doc
    .font('Helvetica-Bold')
    .fontSize(13)
    .fillColor(COLORS.white)
    .text(plan.input.name, PAGE.width - PAGE.margin - 230, 32, {
      width: 230,
      align: 'right',
    })

  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor('#C9E9DE')
    .text(
      `${plan.crop.label} · ${qty(plan.input.areaHa)} ha · ${meta.ownerEmail}`,
      PAGE.width - PAGE.margin - 230,
      52,
      { width: 230, align: 'right' },
    )

  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#C9E9DE')
    .text(
      `Généré le ${fmtLongDate(new Date().toISOString().slice(0, 10))} par EaseTask`,
      PAGE.margin,
      96,
    )
}

function drawSectionTitle(doc: Doc, y: number, title: string): number {
  y = ensureSpace(doc, y, 60)
  doc.font('Helvetica-Bold').fontSize(11.5).fillColor(COLORS.ink).text(title.toUpperCase(), PAGE.margin, y, {
    characterSpacing: 0.6,
  })
  doc
    .moveTo(PAGE.margin, y + 17)
    .lineTo(PAGE.margin + 46, y + 17)
    .lineWidth(2)
    .strokeColor(COLORS.brand)
    .stroke()
  return y + 28
}

function drawInfoGrid(doc: Doc, y: number, rows: [string, string][]): number {
  const colWidth = CONTENT_WIDTH / 2
  const rowHeight = 30
  const pairs: [string, string][][] = []
  for (let i = 0; i < rows.length; i += 2) pairs.push([rows[i], rows[i + 1] ?? ['', '']])

  pairs.forEach(([left, right]) => {
    y = ensureSpace(doc, y, rowHeight)
    ;[left, right].forEach((entry, index) => {
      if (!entry[0]) return
      const x = PAGE.margin + index * colWidth
      doc
        .font('Helvetica')
        .fontSize(7.5)
        .fillColor(COLORS.muted)
        .text(entry[0].toUpperCase(), x, y, { width: colWidth - 10, characterSpacing: 0.4 })
      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor(COLORS.ink)
        .text(entry[1], x, y + 10, { width: colWidth - 10, ellipsis: true, lineBreak: false })
    })
    y += rowHeight
  })

  return y
}

function drawBudgetBoxes(doc: Doc, y: number, plan: ComputedPlan): number {
  const gap = 10
  const boxWidth = (CONTENT_WIDTH - gap * 2) / 3
  const boxes: [string, string, string][] = [
    ['COÛT TOTAL', money(plan.budget.total), COLORS.ink],
    ['REVENU ESTIMÉ', money(plan.budget.revenue), COLORS.brandDark],
    [
      'MARGE NETTE',
      money(plan.budget.margin),
      plan.budget.margin >= 0 ? COLORS.brandDark : COLORS.red,
    ],
  ]

  y = ensureSpace(doc, y, 74)
  boxes.forEach(([label, value, color], index) => {
    const x = PAGE.margin + index * (boxWidth + gap)
    doc.roundedRect(x, y, boxWidth, 64, 10).fillAndStroke(COLORS.soft, COLORS.line)
    doc
      .font('Helvetica-Bold')
      .fontSize(7)
      .fillColor(COLORS.muted)
      .text(label, x + 12, y + 13, { width: boxWidth - 24, characterSpacing: 0.6 })
    doc
      .font('Helvetica-Bold')
      .fontSize(13)
      .fillColor(color)
      .text(value, x + 12, y + 29, { width: boxWidth - 24, ellipsis: true })
  })

  return y + 78
}

function drawBudgetLine(doc: Doc, y: number, plan: ComputedPlan): number {
  const declared = plan.budget.declared
  const label =
    declared > 0
      ? `Budget déclaré : ${money(declared)} · ${
          plan.budget.gap >= 0 ? 'excédent de ' : 'déficit de '
        }${money(Math.abs(plan.budget.gap))} · Rentabilité estimée ${plan.budget.roi} %`
      : `Aucun budget déclaré · Rentabilité estimée ${plan.budget.roi} %`

  y = ensureSpace(doc, y, 24)
  doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.muted).text(label, PAGE.margin, y)
  return y + 20
}

function drawAlerts(doc: Doc, y: number, alerts: string[]): number {
  y = ensureSpace(doc, y, 40)
  const height = alerts.reduce(
    (acc, alert) => acc + doc.font('Helvetica').fontSize(8.5).heightOfString(alert, { width: CONTENT_WIDTH - 30 }) + 6,
    0,
  )
  y = ensureSpace(doc, y, height + 22)
  doc.roundedRect(PAGE.margin, y, CONTENT_WIDTH, height + 16, 8).fill(COLORS.amberSoft)
  doc.rect(PAGE.margin, y, 3, height + 16).fill(COLORS.amber)
  let cursor = y + 8
  alerts.forEach((alert) => {
    doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.amber).text(`• ${alert}`, PAGE.margin + 12, cursor, {
      width: CONTENT_WIDTH - 24,
    })
    cursor = doc.y + 4
  })
  return y + height + 24
}

interface Column {
  label: string
  width: number
  align?: 'left' | 'right'
}

function drawTable(
  doc: Doc,
  startY: number,
  columns: Column[],
  rows: string[][],
  options: { totalRow?: string[] } = {},
): number {
  let y = startY
  const paddingX = 6
  const paddingY = 6

  const drawHeader = (atY: number) => {
    doc.rect(PAGE.margin, atY, CONTENT_WIDTH, 22).fill(COLORS.deep)
    let x = PAGE.margin
    columns.forEach((column) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(7.2)
        .fillColor(COLORS.white)
        .text(column.label.toUpperCase(), x + paddingX, atY + 7, {
          width: column.width - paddingX * 2,
          align: column.align ?? 'left',
          lineBreak: false,
          ellipsis: true,
        })
      x += column.width
    })
    return atY + 22
  }

  y = ensureSpace(doc, y, 40)
  y = drawHeader(y)

  rows.forEach((row, rowIndex) => {
    const heights = row.map((cell, index) =>
      doc
        .font('Helvetica')
        .fontSize(8.5)
        .heightOfString(cell, { width: columns[index].width - paddingX * 2 }),
    )
    const rowHeight = Math.max(...heights) + paddingY * 2

    if (y + rowHeight > BOTTOM_LIMIT) {
      doc.addPage()
      y = PAGE.margin
      y = drawHeader(y)
    }

    if (rowIndex % 2 === 1) {
      doc.rect(PAGE.margin, y, CONTENT_WIDTH, rowHeight).fill('#FBFAF6')
    }

    let x = PAGE.margin
    row.forEach((cell, index) => {
      doc
        .font(index === 0 ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(8.5)
        .fillColor(COLORS.ink)
        .text(cell, x + paddingX, y + paddingY, {
          width: columns[index].width - paddingX * 2,
          align: columns[index].align ?? 'left',
        })
      x += columns[index].width
    })

    doc
      .moveTo(PAGE.margin, y + rowHeight)
      .lineTo(PAGE.margin + CONTENT_WIDTH, y + rowHeight)
      .lineWidth(0.5)
      .strokeColor(COLORS.line)
      .stroke()

    y += rowHeight
  })

  if (options.totalRow) {
    y = ensureSpace(doc, y, 26)
    doc.rect(PAGE.margin, y, CONTENT_WIDTH, 24).fill(COLORS.soft)
    let x = PAGE.margin
    options.totalRow.forEach((cell, index) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .fillColor(COLORS.ink)
        .text(cell, x + paddingX, y + 7, {
          width: columns[index].width - paddingX * 2,
          align: columns[index].align ?? 'left',
        })
      x += columns[index].width
    })
    y += 24
  }

  return y
}

function drawBullets(doc: Doc, y: number, items: string[]): number {
  items.forEach((item) => {
    const height = doc.font('Helvetica').fontSize(9).heightOfString(item, {
      width: CONTENT_WIDTH - 16,
    })
    y = ensureSpace(doc, y, height + 8)
    doc.circle(PAGE.margin + 3, y + 4, 2).fill(COLORS.brand)
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor(COLORS.ink)
      .text(item, PAGE.margin + 12, y, { width: CONTENT_WIDTH - 16 })
    y = doc.y + 5
  })
  return y
}

function drawChecklist(doc: Doc, y: number, items: string[]): number {
  items.forEach((item) => {
    y = ensureSpace(doc, y, 22)
    doc.roundedRect(PAGE.margin, y, 10, 10, 2).lineWidth(1).strokeColor(COLORS.muted).stroke()
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor(COLORS.ink)
      .text(item, PAGE.margin + 18, y - 1, { width: CONTENT_WIDTH - 20 })
    y += 20
  })
  return y
}

function drawSignatures(doc: Doc, y: number): void {
  const gap = 10
  const width = (CONTENT_WIDTH - gap * 2) / 3
  y = ensureSpace(doc, y, 82)

  const labels = ['Producteur', 'Technicien agricole', 'Coopérative / financeur']
  labels.forEach((label, index) => {
    const x = PAGE.margin + index * (width + gap)
    doc.roundedRect(x, y, width, 68, 8).lineWidth(0.7).strokeColor(COLORS.line).stroke()
    doc
      .font('Helvetica-Bold')
      .fontSize(7)
      .fillColor(COLORS.muted)
      .text(label.toUpperCase(), x + 10, y + 10, {
        width: width - 20,
        characterSpacing: 0.5,
        lineBreak: false,
      })
    doc
      .moveTo(x + 10, y + 48)
      .lineTo(x + width - 10, y + 48)
      .lineWidth(0.5)
      .strokeColor(COLORS.line)
      .stroke()
    doc
      .font('Helvetica')
      .fontSize(6.5)
      .fillColor(COLORS.muted)
      .text('Nom, date et signature', x + 10, y + 52, {
        width: width - 20,
        lineBreak: false,
      })
  })
}

function ensureSpace(doc: Doc, y: number, needed: number): number {  if (y + needed > BOTTOM_LIMIT) {
    doc.addPage()
    return PAGE.margin
  }
  return y
}

function drawFooters(doc: Doc) {
  const range = doc.bufferedPageRange()
  for (let index = range.start; index < range.start + range.count; index += 1) {
    doc.switchToPage(index)
    const y = PAGE.height - 34
    const bottomMargin = doc.page.margins.bottom
    doc.page.margins.bottom = 0
    doc
      .moveTo(PAGE.margin, y)
      .lineTo(PAGE.width - PAGE.margin, y)
      .lineWidth(0.5)
      .strokeColor(COLORS.line)
      .stroke()
    doc
      .font('Helvetica')
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(
        'EaseTask — dossier généré automatiquement à partir des données de l’exploitation.',
        PAGE.margin,
        y + 7,
        { width: CONTENT_WIDTH - 80, lineBreak: false },
      )
    doc
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .fillColor(COLORS.muted)
      .text(`Page ${index + 1} / ${range.count}`, PAGE.width - PAGE.margin - 70, y + 7, {
        width: 70,
        align: 'right',
        lineBreak: false,
      })
    doc.page.margins.bottom = bottomMargin
  }
}

export function pdfFileName(input: PlanInput): string {
  const slug = input.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 48)
  return `easetask-dossier-${slug || 'recolte'}.pdf`
}
