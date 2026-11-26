import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  FileSpreadsheet,
  FileText,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react'
import { AppShell } from '../components/app/AppShell'
import { CropThumb } from '../components/CropThumb'
import { TiltCard } from '../components/TiltCard'
import { useAuth } from '../context/AuthContext'
import { api, downloadFile } from '../lib/api'
import { fmtDate, harvestLabel, money, moneyShort, num } from '../lib/format'
import type { PlanWithSummary } from '../lib/types'

/** Tiny vertical bar chart used inside the stat cards. */
const Sparkbars = ({
  values,
  tone = '#35b47b',
  label,
}: {
  values: number[]
  tone?: string
  label: string
}) => {
  const max = Math.max(...values, 1)
  return (
    <svg viewBox={`0 0 ${values.length * 10} 32`} className="h-9 w-[72px]" role="img" aria-label={label}>
      {values.map((value, i) => {
        const h = Math.max(3, Math.round((Math.max(value, 0) / max) * 28))
        return (
          <rect
            key={i}
            x={i * 10}
            y={32 - h}
            width="6"
            height={h}
            rx="2.5"
            fill={value < 0 ? '#e28a7c' : tone}
            opacity={i === values.length - 1 ? 1 : 0.45}
          />
        )
      })}
    </svg>
  )
}

/** Ring gauge, used for the rentability and countdown cards. */
const Gauge = ({
  pct,
  size = 92,
  stroke = 9,
  track = 'rgba(255,255,255,0.18)',
  fill = '#3dc48a',
  children,
}: {
  pct: number
  size?: number
  stroke?: number
  track?: string
  fill?: string
  children?: React.ReactNode
}) => {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, pct))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={fill}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (clamped / 100) * c}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">{children}</div>
    </div>
  )
}

export function Dashboard() {
  const { user, mode } = useAuth()
  const [plans, setPlans] = useState<PlanWithSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    api
      .plans()
      .then((result) => {
        if (active) setPlans(result.plans)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Chargement impossible.')
      })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const list = plans ?? []
    const hectares = list.reduce((acc, plan) => acc + Number(plan.area_ha), 0)
    const margin = list.reduce((acc, plan) => acc + plan.summary.margin, 0)
    const revenue = list.reduce((acc, plan) => acc + plan.summary.revenue, 0)
    const upcoming = list.filter(
      (plan) => plan.summary.daysToHarvest >= 0 && plan.summary.daysToHarvest <= 30,
    ).length
    const alerts = list.reduce((acc, plan) => acc + plan.summary.alerts, 0)
    const next = [...list]
      .filter((plan) => plan.summary.daysToHarvest >= 0)
      .sort((a, b) => a.summary.daysToHarvest - b.summary.daysToHarvest)[0]
    const rentability = revenue > 0 ? Math.round((margin / revenue) * 100) : 0
    return { count: list.length, hectares, margin, revenue, upcoming, alerts, next, rentability }
  }, [plans])

  const byCulture = useMemo(() => {
    const map = new Map<string, { ha: number; count: number }>()
    for (const plan of plans ?? []) {
      const current = map.get(plan.summary.cropLabel) ?? { ha: 0, count: 0 }
      map.set(plan.summary.cropLabel, {
        ha: current.ha + Number(plan.area_ha),
        count: current.count + 1,
      })
    }
    const total = [...map.values()].reduce((a, b) => a + b.ha, 0) || 1
    return [...map.entries()]
      .map(([label, value]) => ({ label, ...value, share: Math.round((value.ha / total) * 100) }))
      .sort((a, b) => b.ha - a.ha)
  }, [plans])

  const byRegion = useMemo(() => {
    const map = new Map<string, number>()
    for (const plan of plans ?? []) {
      const key = plan.region?.trim() || 'Non précisé'
      map.set(key, (map.get(key) ?? 0) + Number(plan.area_ha))
    }
    const total = [...map.values()].reduce((a, b) => a + b, 0) || 1
    return [...map.entries()]
      .map(([label, ha]) => ({ label, ha, share: Math.round((ha / total) * 100) }))
      .sort((a, b) => b.ha - a.ha)
  }, [plans])

  const alertPlans = (plans ?? []).filter((plan) => plan.summary.alerts > 0)
  const DOTS = ['#35b47b', '#e9b93b', '#6aa9d8', '#c98cc9']

  const handleDownload = async (plan: PlanWithSummary, kind: 'pdf' | 'csv') => {
    setBusy(`${plan.id}:${kind}`)
    try {
      await downloadFile(`/api/plans/${plan.id}/${kind}`, `easetask-${kind}-${plan.name}.${kind}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Téléchargement impossible.')
    } finally {
      setBusy(null)
    }
  }

  const handleDelete = async (plan: PlanWithSummary) => {
    if (!window.confirm(`Supprimer définitivement « ${plan.name} » ?`)) return
    setBusy(`${plan.id}:delete`)
    try {
      await api.deletePlan(plan.id)
      setPlans((current) => current?.filter((item) => item.id !== plan.id) ?? null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Suppression impossible.')
    } finally {
      setBusy(null)
    }
  }

  const firstName = user?.name.split(' ')[0] ?? ''
  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <AppShell
      active="dossiers"
      header={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.16em] text-ink-600">{today}</p>
            <h1 className="mt-1 font-display text-[1.4rem] font-extrabold leading-tight text-ink-900">
              Bonjour, {firstName}
            </h1>
            <p className="mt-0.5 text-[0.8rem] text-ink-600">
              {stats.count > 0
                ? `${stats.count} dossier${stats.count > 1 ? 's' : ''} · ${num(stats.hectares)} ha suivis`
                : 'Votre exploitation, dossier par dossier.'}
            </p>
          </div>
          <Link
            to="/app/nouveau"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#111f1b] px-4 text-[0.78rem] font-semibold text-white transition hover:bg-ink-900"
          >
            <Plus className="size-4" />
            Nouveau dossier
          </Link>
        </div>
      }
    >
      {mode === 'memory' && (
        <div className="mb-3 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-[0.78rem] text-amber-800">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            <span className="font-semibold">Mode démonstration.</span> Vos dossiers restent le temps de
            la session ; l’enregistrement permanent s’active dès que la base de données est connectée.
          </p>
        </div>
      )}

      {error && (
        <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[0.8rem] text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="font-semibold">
            Fermer
          </button>
        </div>
      )}

      {/* ── Row 1 · KPI cards ───────────────────────────────────── */}
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: 'Surface suivie',
            value: `${num(stats.hectares)} ha`,
            badge: `${stats.count} dossier${stats.count > 1 ? 's' : ''}`,
            tone: '#35b47b',
            bars: (plans ?? []).map((plan) => Number(plan.area_ha)),
          },
          {
            label: 'Marge potentielle',
            value: moneyShort(stats.margin),
            badge: `${stats.rentability} % de rentabilité`,
            tone: '#8fbf3f',
            bars: (plans ?? []).map((plan) => plan.summary.margin),
          },
          {
            label: 'Récoltes sous 30 j',
            value: String(stats.upcoming),
            badge: stats.next ? `prochaine dans ${stats.next.summary.daysToHarvest} j` : 'aucune échéance',
            tone: '#e9b93b',
            bars: (plans ?? []).map((plan) => Math.max(0, plan.summary.daysToHarvest)),
          },
        ].map((card, index) => (
          <TiltCard
            key={card.label}
            className="animate-rise rounded-2xl border border-sand-200/80 bg-white p-4 shadow-[0_2px_10px_-6px_rgba(10,15,28,0.25)]"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.1em] text-ink-600">{card.label}</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <p className="font-display text-[1.45rem] font-extrabold leading-none text-ink-900">
                {card.value}
              </p>
              {card.bars.length > 1 ? (
                <Sparkbars values={card.bars} tone={card.tone} label={`${card.label} par dossier`} />
              ) : (
                <span className="grid size-9 place-items-center rounded-full bg-sand-100 text-ink-600">
                  <Sprout className="size-4" />
                </span>
              )}
            </div>
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[0.62rem] font-semibold text-ink-700">
              {card.badge}
            </p>
          </TiltCard>
        ))}
      </section>

      {/* ── Row 2 · gauge, cultures, regions ─────────────────────── */}
      <section className="mt-3 grid gap-3 lg:grid-cols-3">
        <TiltCard className="animate-rise rounded-2xl border border-sand-200/80 bg-white p-4 shadow-[0_2px_10px_-6px_rgba(10,15,28,0.25)]">
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.1em] text-ink-600">Rentabilité</p>
          <div className="mt-3 flex items-center gap-4">
            <Gauge pct={stats.rentability} track="#eceee9" fill="#35b47b">
              <span className="font-display text-[1.05rem] font-extrabold text-ink-900">
                {stats.rentability}%
              </span>
            </Gauge>
            <div className="min-w-0">
              <p className="text-[0.78rem] font-semibold text-ink-900">
                {stats.rentability >= 50 ? 'Marge solide' : stats.rentability > 0 ? 'Marge à surveiller' : 'Pas encore de marge'}
              </p>
              <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-600">
                Part de la marge sur le revenu prévu, tous dossiers confondus.
              </p>
            </div>
          </div>
        </TiltCard>

        <TiltCard className="animate-rise flex flex-col rounded-2xl border border-sand-200/80 bg-white p-4 shadow-[0_2px_10px_-6px_rgba(10,15,28,0.25)]">
          <p className="text-[0.66rem] font-bold uppercase tracking-[0.1em] text-ink-600">Cultures</p>
          {byCulture.length === 0 ? (
            <p className="mt-3 text-[0.75rem] text-ink-600">Aucune culture suivie pour le moment.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {byCulture.slice(0, 4).map((row, i) => (
                <li key={row.label} className="flex items-center gap-2 text-[0.76rem]">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: DOTS[i % DOTS.length] }}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium text-ink-800">{row.label}</span>
                  <span className="shrink-0 font-bold text-ink-900">{row.share} %</span>
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/app"
            className="mt-auto inline-flex min-h-8 w-fit items-center gap-1 rounded-full bg-[#111f1b] px-3 text-[0.68rem] font-semibold text-white transition hover:bg-ink-900"
          >
            Voir les dossiers
            <ArrowUpRight className="size-3.5" />
          </Link>
        </TiltCard>

        <TiltCard className="animate-rise rounded-2xl border border-sand-200/80 bg-white p-4 shadow-[0_2px_10px_-6px_rgba(10,15,28,0.25)]">
          <p className="flex items-center gap-1.5 text-[0.66rem] font-bold uppercase tracking-[0.1em] text-ink-600">
            <MapPin className="size-3.5" />
            Régions
          </p>
          {byRegion.length === 0 ? (
            <p className="mt-3 text-[0.75rem] text-ink-600">Renseignez la région de vos parcelles.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {byRegion.slice(0, 3).map((row, i) => (
                <li key={row.label}>
                  <div className="flex items-baseline justify-between gap-2 text-[0.72rem]">
                    <span
                      className={`min-w-0 truncate ${i === 0 ? 'font-bold text-ink-900' : 'text-ink-700'}`}
                    >
                      {row.label}
                    </span>
                    <span className="shrink-0 font-semibold text-ink-600">{row.share} %</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(4, row.share)}%`,
                        backgroundColor: i === 0 ? '#35b47b' : i === 1 ? '#8fc9a9' : '#cfdcd3',
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {byRegion.length > 0 && (
            <p className="mt-3 text-[0.62rem] font-semibold text-ink-600">
              {byRegion.length} région{byRegion.length > 1 ? 's' : ''} couverte{byRegion.length > 1 ? 's' : ''}
            </p>
          )}
        </TiltCard>
      </section>

      {/* ── Row 3 · alerts + next harvest ───────────────────────── */}
      <section className="mt-3 grid gap-3 sm:grid-cols-2">
        <TiltCard className="animate-rise relative overflow-hidden rounded-2xl bg-[#0e3a31] p-5 text-white">
          <div className="absolute -right-10 -top-10 size-40 rounded-full bg-brand-400/15 blur-2xl" />
          <div className="relative flex items-start gap-4">
            <Gauge pct={stats.alerts > 0 ? 100 : 0} size={78} stroke={8} fill="#f0b45c">
              <span className="font-display text-lg font-extrabold">{stats.alerts}</span>
            </Gauge>
            <div className="min-w-0">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#f0b45c]">
                Points d’attention
              </p>
              <p className="mt-1 font-display text-[1rem] font-bold leading-snug">
                {stats.alerts === 0 ? 'Aucun point bloquant' : 'À vérifier avant la prochaine étape'}
              </p>
              <p className="mt-1 text-[0.72rem] text-white/60">
                {alertPlans.length > 0
                  ? `${alertPlans.length} dossier${alertPlans.length > 1 ? 's' : ''} concerné${alertPlans.length > 1 ? 's' : ''}`
                  : 'Vos dossiers sont cohérents.'}
              </p>
            </div>
          </div>
          {alertPlans.length > 0 && (
            <ul className="relative mt-3 space-y-1.5">
              {alertPlans.slice(0, 2).map((plan) => (
                <li key={plan.id}>
                  <Link
                    to={`/app/parcelles/${plan.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2 text-[0.72rem] transition hover:bg-white/10"
                  >
                    <span className="min-w-0 truncate">{plan.name}</span>
                    <span className="shrink-0 font-semibold text-[#f7d9a8]">
                      {plan.summary.alerts} alerte{plan.summary.alerts > 1 ? 's' : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </TiltCard>

        <TiltCard className="animate-rise rounded-2xl bg-[#eaf5ee] p-5">
          <div className="flex items-start gap-4">
            <Gauge
              pct={stats.next ? Math.min(100, Math.max(6, 100 - (stats.next.summary.daysToHarvest / 120) * 100)) : 0}
              size={78}
              stroke={8}
              track="rgba(14,58,49,0.12)"
              fill="#0e3a31"
            >
              <span className="font-display text-[0.95rem] font-extrabold text-[#0e3a31]">
                {stats.next ? `${stats.next.summary.daysToHarvest}j` : '—'}
              </span>
            </Gauge>
            <div className="min-w-0">
              <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-[#0e3a31]/60">
                Prochaine récolte
              </p>
              <p className="mt-1 font-display text-[1rem] font-bold leading-snug text-[#0e3a31]">
                {stats.next ? stats.next.name : 'Aucune récolte planifiée'}
              </p>
              <p className="mt-1 text-[0.72rem] text-[#0e3a31]/60">
                {stats.next ? fmtDate(stats.next.summary.harvestDate) : 'Créez un dossier pour démarrer'}
              </p>
            </div>
          </div>
          <Link
            to={stats.next ? `/app/parcelles/${stats.next.id}` : '/app/nouveau'}
            className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#0e3a31] px-4 text-[0.72rem] font-semibold text-white transition hover:bg-[#0a2c25]"
          >
            {stats.next ? 'Ouvrir le dossier' : 'Créer un dossier'}
            <ArrowUpRight className="size-3.5" />
          </Link>
        </TiltCard>
      </section>

      {/* ── Dossiers ────────────────────────────────────────────── */}
      <section className="animate-rise mt-3 rounded-2xl border border-sand-200/80 bg-white shadow-[0_2px_10px_-6px_rgba(10,15,28,0.25)]">
        <div className="flex items-center justify-between gap-2 border-b border-sand-200 px-4 py-3.5 sm:px-5">
          <h2 className="font-display text-[0.95rem] font-bold text-ink-900">Vos dossiers</h2>
          <span className="text-[0.68rem] font-semibold text-ink-600">
            {plans ? `${plans.length} dossier${plans.length > 1 ? 's' : ''}` : ''}
          </span>
        </div>

        {!plans && (
          <div className="space-y-3 p-4 sm:p-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-sand-100" />
            ))}
          </div>
        )}

        {plans && plans.length === 0 && (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <Sparkles className="size-7" />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-ink-900">
              Votre premier dossier vous attend
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-ink-600">
              Décrivez votre culture, votre surface et votre date de semis : le dossier complet est
              généré en quelques secondes.
            </p>
            <Link to="/app/nouveau" className="btn-primary mt-5">
              <Plus className="size-4" />
              Créer mon premier dossier
            </Link>
          </div>
        )}

        {plans && plans.length > 0 && (
          <ul className="divide-y divide-sand-200">
            {plans.map((plan) => (
              <li key={plan.id}>
                <div className="group flex flex-wrap items-center gap-3 px-4 py-3 transition hover:bg-sand-50/70 sm:px-5">
                  <CropThumb crop={plan.crop} label={plan.summary.cropLabel} className="size-10 rounded-xl" />

                  <Link to={`/app/parcelles/${plan.id}`} className="min-w-0 flex-1 basis-40">
                    <p className="line-clamp-2 text-[0.86rem] font-bold leading-snug text-ink-900">
                      {plan.name}
                    </p>
                    <p className="mt-0.5 truncate text-[0.7rem] text-ink-600">
                      {plan.summary.cropLabel} · {num(Number(plan.area_ha))} ha
                      {plan.region ? ` · ${plan.region}` : ''}
                    </p>
                  </Link>

                  <div className="hidden basis-32 sm:block">
                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-700">
                      Récolte
                    </p>
                    <p className="text-[0.74rem] font-semibold text-ink-800">
                      {fmtDate(plan.summary.harvestDate)}
                    </p>
                  </div>

                  <div className="basis-24">
                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-700">
                      Marge
                    </p>
                    <p
                      className={`text-[0.74rem] font-bold ${
                        plan.summary.margin >= 0 ? 'text-brand-700' : 'text-red-600'
                      }`}
                    >
                      {money(plan.summary.margin)}
                    </p>
                  </div>

                  <span
                    className={`chip shrink-0 ${
                      plan.summary.daysToHarvest < 0
                        ? 'bg-sand-100 text-ink-600'
                        : plan.summary.daysToHarvest <= 14
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    {plan.summary.daysToHarvest < 0
                      ? 'Récoltée'
                      : harvestLabel(plan.summary.daysToHarvest)}
                  </span>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDownload(plan, 'pdf')}
                      disabled={busy === `${plan.id}:pdf`}
                      title="Télécharger le PDF"
                      aria-label={`Télécharger le PDF de ${plan.name}`}
                      className="grid size-10 place-items-center rounded-lg text-ink-700 transition hover:bg-sand-100 hover:text-ink-900 disabled:opacity-50 sm:size-9"
                    >
                      {busy === `${plan.id}:pdf` ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <FileText className="size-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(plan, 'csv')}
                      disabled={busy === `${plan.id}:csv`}
                      title="Télécharger le CSV"
                      aria-label={`Télécharger le CSV de ${plan.name}`}
                      className="grid size-10 place-items-center rounded-lg text-ink-700 transition hover:bg-sand-100 hover:text-ink-900 disabled:opacity-50 sm:size-9"
                    >
                      {busy === `${plan.id}:csv` ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="size-4" />
                      )}
                    </button>
                    <span className="mx-0.5 h-5 w-px bg-sand-200" aria-hidden />
                    <button
                      type="button"
                      onClick={() => handleDelete(plan)}
                      disabled={busy === `${plan.id}:delete`}
                      title="Supprimer"
                      aria-label={`Supprimer ${plan.name}`}
                      className="grid size-9 place-items-center rounded-lg text-ink-700 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      {busy === `${plan.id}:delete` ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </button>
                    <Link
                      to={`/app/parcelles/${plan.id}`}
                      className="ml-0.5 inline-flex min-h-9 items-center gap-1 rounded-lg bg-[#111f1b] px-3 text-[0.7rem] font-semibold text-white transition hover:bg-ink-900"
                    >
                      Ouvrir
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-4 text-[0.7rem] text-ink-600">
        Estimations indicatives, à valider avec votre technicien agricole.
      </p>
    </AppShell>
  )
}
