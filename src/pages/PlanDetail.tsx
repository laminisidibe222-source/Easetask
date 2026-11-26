import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  MapPin,
  Package,
  Printer,
  Sprout,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { AppShell } from '../components/app/AppShell'
import { CropThumb } from '../components/CropThumb'
import { api, downloadFile } from '../lib/api'
import { fmtDate, money, num } from '../lib/format'
import type { ComputedPlan, PlanRow } from '../lib/types'

interface Detail {
  plan: PlanRow
  computed: ComputedPlan
}

const BUDGET_COLORS = [
  'bg-brand-500',
  'bg-brand-400',
  'bg-brand-300',
  'bg-clay-400',
  'bg-ink-700',
  'bg-brand-600',
]

export function PlanDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const justCreated = params.get('created') === '1'

  const [data, setData] = useState<Detail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!id) return
    let active = true
    setData(null)
    api
      .plan(id)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Chargement impossible.')
      })
    return () => {
      active = false
    }
  }, [id])

  const storageKey = `easetask:checklist:${id}`
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) setChecked(JSON.parse(raw))
    } catch {
      /* ignore */
    }
  }, [storageKey])

  const toggleCheck = (key: string) => {
    setChecked((current) => {
      const next = { ...current, [key]: !current[key] }
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const computed = data?.computed
  const plan = data?.plan

  const breakdown = useMemo(() => {
    if (!computed) return []
    const entries = [
      { label: 'Semences', value: computed.budget.seeds },
      { label: 'Engrais', value: computed.budget.fertilizer },
      { label: 'Protection', value: computed.budget.protection },
      { label: 'Main-d’œuvre', value: computed.budget.labour },
      { label: 'Matériel', value: computed.budget.equipment },
      { label: 'Logistique', value: computed.budget.logistics },
    ]
    return entries.map((entry, index) => ({
      ...entry,
      color: BUDGET_COLORS[index % BUDGET_COLORS.length],
      percent: computed.budget.total > 0 ? (entry.value / computed.budget.total) * 100 : 0,
    }))
  }, [computed])

  const handleDownload = async (kind: 'pdf' | 'csv') => {
    if (!id) return
    setBusy(kind)
    setError(null)
    try {
      await downloadFile(
        `/api/plans/${id}/${kind}`,
        `easetask-dossier-${kind === 'pdf' ? 'recolte' : 'besoins'}.${kind}`,
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Téléchargement impossible.')
    } finally {
      setBusy(null)
    }
  }

  const handleDelete = async () => {
    if (!id || !plan) return
    if (!window.confirm(`Supprimer définitivement « ${plan.name} » ?`)) return
    setBusy('delete')
    try {
      await api.deletePlan(id)
      navigate('/app')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression impossible.')
      setBusy(null)
    }
  }

  if (error && !data) {
    return (
      <AppShell active="dossiers">
        <div className="grid min-h-[60vh] place-items-center text-center">
          <div>
            <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-red-50 text-red-500">
              <AlertTriangle className="size-8" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-bold text-ink-900">Dossier introuvable</h1>
            <p className="mt-2 text-sm text-ink-600">{error}</p>
            <Link to="/app" className="btn-primary mt-6">
              Retour aux dossiers
            </Link>
          </div>
        </div>
      </AppShell>
    )
  }

  if (!data || !computed || !plan) {
    return (
      <AppShell active="dossiers">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="h-5 w-32 animate-pulse rounded bg-sand-200" />
          <div className="mt-6 h-16 animate-pulse rounded-2xl bg-sand-200" />
          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="h-28 animate-pulse rounded-2xl bg-sand-200" />
            ))}
          </div>
          <div className="mt-6 h-96 animate-pulse rounded-3xl bg-sand-200" />
        </div>
      </AppShell>
    )
  }

  const totalSteps = computed.timeline.length
  const doneSteps = computed.timeline.filter((step) => checked[step.key]).length

  return (
    <AppShell active="dossiers">
      <div className="mx-auto w-full max-w-[1200px]">
        <Link
          to="/app"
          className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-ink-600 transition hover:text-ink-900"
        >
          <ChevronLeft className="size-4" />
          Dossiers
        </Link>

        {justCreated && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-semibold">Votre dossier de récolte est prêt.</p>
              <p className="mt-0.5 text-xs text-brand-700">
                Téléchargez le PDF pour l’imprimer ou le partager, et le CSV pour vos calculs.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <header className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="flex items-start gap-4">
            <CropThumb
              crop={computed.crop.key}
              label={computed.crop.label}
              className="size-14 rounded-2xl shadow-soft ring-1 ring-sand-200"
            />
            <div>
              <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">
                {plan.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-600">
                <span className="font-semibold text-ink-800">{computed.crop.label}</span>
                <span className="text-sand-300">•</span>
                <span>{num(Number(plan.area_ha))} ha</span>
                {plan.region && (
                  <>
                    <span className="text-sand-300">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" />
                      {plan.region}
                    </span>
                  </>
                )}
                {plan.plot && (
                  <>
                    <span className="text-sand-300">•</span>
                    <span>{plan.plot}</span>
                  </>
                )}
                <span className="chip bg-brand-50 text-brand-700">
                  {plan.irrigation === 'irrigue' ? 'Irrigué' : 'Pluvial'}
                </span>
              </div>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownload('pdf')}
              disabled={busy === 'pdf'}
              className="btn-primary"
            >
              {busy === 'pdf' ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              Télécharger le PDF
            </button>
            <button
              type="button"
              onClick={() => handleDownload('csv')}
              disabled={busy === 'csv'}
              className="btn-ghost"
            >
              {busy === 'csv' ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="size-4" />
              )}
              CSV
            </button>
            <button type="button" onClick={() => window.print()} className="btn-ghost" title="Imprimer">
              <Printer className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy === 'delete'}
              className="btn-danger"
              title="Supprimer le dossier"
            >
              {busy === 'delete' ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
            </button>
          </div>
        </header>

        {computed.alerts.length > 0 && (
          <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-amber-800">
              <AlertTriangle className="size-4" />
              Points d’attention ({computed.alerts.length})
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-800">
              {computed.alerts.map((alert) => (
                <li key={alert} className="flex gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-amber-500" />
                  {alert}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-600">
              Récolte prévue
            </p>
            <p className="mt-1.5 font-display text-lg font-extrabold text-ink-900">
              {fmtDate(computed.harvestDate)}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-brand-700">
              <Clock className="size-3.5" />
              {computed.daysToHarvest >= 0
                ? `dans ${computed.daysToHarvest} jours`
                : `il y a ${Math.abs(computed.daysToHarvest)} jours`}
            </p>
          </div>

          <div className="card p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-600">
              Fenêtre de récolte
            </p>
            <p className="mt-1.5 font-display text-sm font-bold text-ink-900">
              {fmtDate(computed.harvestWindow.from)}
            </p>
            <p className="text-[0.7rem] text-ink-600">au {fmtDate(computed.harvestWindow.to)}</p>
          </div>

          <div className="card p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-600">
              Coût total estimé
            </p>
            <p className="mt-1.5 font-display text-lg font-extrabold text-ink-900">
              {money(computed.budget.total)}
            </p>
            <p className="mt-1 text-[0.7rem] text-ink-600">
              {plan.budget > 0 ? `Budget déclaré : ${money(plan.budget)}` : 'Budget non précisé'}
            </p>
          </div>

          <div className="card border-brand-200 bg-brand-50 p-5">
            <p className="text-[0.62rem] font-bold uppercase tracking-wide text-brand-700">
              Marge nette
            </p>
            <p
              className={`mt-1.5 font-display text-lg font-extrabold ${
                computed.budget.margin >= 0 ? 'text-brand-800' : 'text-red-600'
              }`}
            >
              {money(computed.budget.margin)}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[0.7rem] font-semibold text-brand-700">
              <TrendingUp className="size-3.5" />
              Rentabilité {computed.budget.roi} %
            </p>
          </div>
        </section>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink-900">
                <CalendarDays className="size-4.5 text-brand-600" />
                Calendrier cultural
              </h2>
              <span className="text-[0.68rem] font-semibold text-ink-600">
                {computed.timeline.length} étapes
              </span>
            </div>

            <ol className="mt-5 space-y-0">
              {computed.timeline.map((step, index) => {
                const isHarvest = step.key === 'recolte'
                const isLast = index === computed.timeline.length - 1
                return (
                  <li key={step.key} className="relative flex gap-3.5 pb-5">
                    {!isLast && (
                      <span className="absolute left-[7px] top-4 h-full w-px bg-sand-200" />
                    )}
                    <span
                      className={`relative mt-1 grid size-4 shrink-0 place-items-center rounded-full ring-4 ring-white ${
                        isHarvest ? 'bg-brand-500' : 'bg-sand-300'
                      }`}
                    >
                      {isHarvest && <span className="size-1.5 rounded-full bg-white" />}
                    </span>
                    <div
                      className={`min-w-0 flex-1 rounded-xl px-3 py-2 ${
                        isHarvest ? 'bg-brand-50' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <p
                          className={`text-sm font-bold ${
                            isHarvest ? 'text-brand-800' : 'text-ink-900'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[0.68rem] font-semibold text-ink-600">
                          {fmtDate(step.date)}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                        {step.description}
                      </p>
                      <div className="mt-1 flex gap-2 text-[0.62rem] font-semibold text-ink-600">
                        <span className="rounded bg-sand-100 px-1.5 py-0.5">
                          {step.dayOffset >= 0 ? `J+${step.dayOffset}` : `J${step.dayOffset}`}
                        </span>
                        <span className="rounded bg-sand-100 px-1.5 py-0.5">
                          {step.durationDays} j
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          <div className="space-y-4">
            <section className="card p-5 sm:p-6">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink-900">
                <Wallet className="size-4.5 text-brand-600" />
                Répartition du budget
              </h2>

              <div className="mt-4 space-y-3">
                {breakdown.map((entry) => (
                  <div key={entry.label}>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-ink-800">{entry.label}</span>
                      <span className="font-semibold text-ink-900">{money(entry.value)}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand-100">
                      <div
                        className={`h-full rounded-full ${entry.color}`}
                        style={{ width: `${Math.max(entry.percent, 1)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-2 border-t border-sand-200 pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-600">Coût total</span>
                  <span className="font-bold text-ink-900">{money(computed.budget.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600">Revenu estimé</span>
                  <span className="font-bold text-brand-700">{money(computed.budget.revenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-600">Marge nette</span>
                  <span
                    className={`font-bold ${
                      computed.budget.margin >= 0 ? 'text-brand-700' : 'text-red-600'
                    }`}
                  >
                    {money(computed.budget.margin)}
                  </span>
                </div>
              </div>
            </section>

            <section className="card p-5 sm:p-6">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink-900">
                <Sprout className="size-4.5 text-brand-600" />
                Production attendue
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-ink-600">
                    Rendement
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">
                    {num(computed.yieldEstimate.tonnes)} t
                  </p>
                </div>
                <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-ink-600">
                    Sacs de 50 kg
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">
                    {computed.yieldEstimate.bags}
                  </p>
                </div>
                <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-ink-600">
                    Prix de référence
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">
                    {money(computed.yieldEstimate.pricePerKg)}/kg
                  </p>
                </div>
                <div className="rounded-xl bg-sand-50 px-3 py-2.5">
                  <p className="text-[0.6rem] font-bold uppercase tracking-wide text-ink-600">
                    Saison
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">{computed.crop.season}</p>
                </div>
              </div>
              <p className="mt-3 text-[0.68rem] leading-relaxed text-ink-600">
                Cycle de {computed.crop.cycleDays} jours · sol {plan.soil.toLowerCase()} ·{' '}
                {plan.workers > 0 ? `${plan.workers} personnes disponibles` : 'main-d’œuvre non précisée'}
              </p>
            </section>
          </div>
        </div>

        <section className="card mt-6 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 p-5 sm:px-6">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink-900">
              <Package className="size-4.5 text-brand-600" />
              Besoins pour la récolte
            </h2>
            <span className="text-[0.68rem] font-semibold text-ink-600">
              {computed.needs.length} postes · {money(computed.budget.total)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="bg-sand-50 text-[0.62rem] uppercase tracking-wide text-ink-600">
                <tr>
                  <th className="px-5 py-3 font-bold sm:px-6">Catégorie</th>
                  <th className="px-3 py-3 font-bold">Article</th>
                  <th className="px-3 py-3 text-right font-bold">Quantité</th>
                  <th className="px-3 py-3 text-right font-bold">Coût unitaire</th>
                  <th className="px-5 py-3 text-right font-bold sm:px-6">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {computed.needs.map((need) => (
                  <tr key={`${need.category}-${need.item}`} className="hover:bg-sand-50/60">
                    <td className="px-5 py-3 sm:px-6">
                      <span className="chip bg-sand-100 text-ink-700">{need.category}</span>
                    </td>
                    <td className="px-3 py-3 font-medium text-ink-900">{need.item}</td>
                    <td className="px-3 py-3 text-right text-ink-700">
                      {num(need.quantity)} {need.unit}
                    </td>
                    <td className="px-3 py-3 text-right text-ink-600">{money(need.unitCost)}</td>
                    <td className="px-5 py-3 text-right font-semibold text-ink-900 sm:px-6">
                      {money(need.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-sand-50">
                <tr>
                  <td className="px-5 py-3 font-bold text-ink-900 sm:px-6" colSpan={4}>
                    Total estimé
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-brand-700 sm:px-6">
                    {money(computed.budget.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="card p-5 sm:p-6">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink-900">
              <Users className="size-4.5 text-brand-600" />
              Recommandations
            </h2>
            <ul className="mt-4 space-y-3">
              {computed.recommendations.map((tip) => (
                <li key={tip} className="flex gap-2.5 text-xs leading-relaxed text-ink-700">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                    <Check className="size-2.5" strokeWidth={3.5} />
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-ink-900">
                <FileText className="size-4.5 text-brand-600" />
                Checklist de campagne
              </h2>
              <span className="text-[0.68rem] font-semibold text-ink-600">
                {doneSteps}/{totalSteps}
              </span>
            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sand-100">
              <div
                className="h-full rounded-full bg-brand-500 transition-all"
                style={{ width: `${totalSteps > 0 ? (doneSteps / totalSteps) * 100 : 0}%` }}
              />
            </div>

            <ul className="mt-4 space-y-1.5">
              {computed.timeline.map((step) => {
                const isChecked = Boolean(checked[step.key])
                return (
                  <li key={step.key}>
                    <button
                      type="button"
                      onClick={() => toggleCheck(step.key)}
                      className="flex w-full items-start gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition hover:bg-sand-50"
                    >
                      <span
                        className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border transition ${
                          isChecked
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : 'border-sand-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="size-2.5" strokeWidth={4} />}
                      </span>
                      <span
                        className={`flex-1 text-xs ${
                          isChecked ? 'text-ink-600 line-through' : 'text-ink-800'
                        }`}
                      >
                        {step.label}
                      </span>
                      <span className="text-[0.62rem] font-medium text-ink-600">
                        {fmtDate(step.date)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        {plan.notes && (
          <section className="card mt-6 p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-ink-900">Notes de l’exploitation</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-700">
              {plan.notes}
            </p>
          </section>
        )}

        <div className="no-print mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-sand-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-600">
            Dernière génération : {fmtDate(plan.created_at)} · Dossier calculé à partir des données de
            votre parcelle.
          </p>
          <button type="button" onClick={() => handleDownload('pdf')} className="btn-dark !px-4 !py-2 text-xs">
            <Download className="size-3.5" />
            Exporter le dossier
          </button>
        </div>
      </div>
    </AppShell>
  )
}
