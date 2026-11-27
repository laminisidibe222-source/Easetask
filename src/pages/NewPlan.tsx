import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  Droplets,
  Info,
  Loader2,
  Search,
  Sprout,
  Users,
  Wallet,
} from 'lucide-react'
import { AppShell } from '../components/app/AppShell'
import { CropThumb } from '../components/CropThumb'
import { api } from '../lib/api'
import { fmtDate, money, num, todayIso } from '../lib/format'
import type { ComputedPlan, CropInfo } from '../lib/types'

interface FormState {
  name: string
  crop: string
  plot: string
  region: string
  soil: string
  irrigation: string
  plantingDate: string
  areaText: string
  budgetText: string
  workersText: string
  notes: string
}

const SOILS = ['Limoneux', 'Sableux', 'Argileux', 'Latéritique', 'Humifère']
const REGIONS = [
  'Dakar',
  'Thiès',
  'Diourbel',
  'Fatick',
  'Kaolack',
  'Kaffrine',
  'Louga',
  'Saint-Louis',
  'Matam',
  'Tambacounda',
  'Kédougou',
  'Kolda',
  'Sédhiou',
  'Ziguinchor',
]

const STEPS = ['Culture & parcelle', 'Calendrier & moyens', 'Vérification']

const initialForm = (): FormState => ({
  name: '',
  crop: 'mais',
  plot: '',
  region: '',
  soil: 'Limoneux',
  irrigation: 'pluvial',
  plantingDate: todayIso(),
  areaText: '1',
  budgetText: '',
  workersText: '',
  notes: '',
})

export function NewPlan() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormState>(initialForm)
  const [crops, setCrops] = useState<CropInfo[]>([])
  const [preview, setPreview] = useState<ComputedPlan | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [cropQuery, setCropQuery] = useState('')

  useEffect(() => {
    let active = true
    api
      .catalog()
      .then((result) => {
        if (active) setCrops(result.crops)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const selectedCrop = useMemo(
    () => crops.find((crop) => crop.key === form.crop),
    [crops, form.crop],
  )

  const shownCrops = useMemo(() => {
    const q = cropQuery.trim().toLowerCase()
    if (!q) return crops
    return crops.filter((crop) => crop.label.toLowerCase().includes(q))
  }, [crops, cropQuery])

  const toInput = () => ({
    name: form.name.trim(),
    crop: form.crop,
    plot: form.plot.trim(),
    region: form.region.trim(),
    soil: form.soil,
    irrigation: form.irrigation,
    areaHa: Number(form.areaText.replace(',', '.')) || 0,
    plantingDate: form.plantingDate,
    budget: Number(form.budgetText) || 0,
    workers: Number(form.workersText) || 0,
    notes: form.notes.trim(),
  })

  useEffect(() => {
    const input = toInput()
    if (input.name.length < 3 || input.areaHa <= 0 || !input.plantingDate) {
      setPreview(null)
      return
    }

    let active = true
    setPreviewLoading(true)
    const timer = setTimeout(() => {
      api
        .preview(input)
        .then((result) => {
          if (active) {
            setPreview(result.plan)
            setError(null)
          }
        })
        .catch((err) => {
          if (active) setPreview(null)
          if (active) setError(err instanceof Error ? err.message : 'Aperçu indisponible.')
        })
        .finally(() => {
          if (active) setPreviewLoading(false)
        })
    }, 350)

    return () => {
      active = false
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form])

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const validate = (index: number): string | null => {
    if (index === 0) {
      if (form.name.trim().length < 3) return 'Donnez un nom à votre parcelle (3 caractères minimum).'
      if (!form.crop) return 'Choisissez une culture.'
      const area = Number(form.areaText.replace(',', '.'))
      if (!Number.isFinite(area) || area <= 0) return 'Indiquez une surface valide en hectares.'
      return null
    }
    if (index === 1) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(form.plantingDate)) return 'Choisissez une date de semis.'
      return null
    }
    return null
  }

  const goNext = () => {
    const message = validate(step)
    if (message) {
      setError(message)
      return
    }
    setError(null)
    setStep((current) => Math.min(current + 1, STEPS.length - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    setError(null)
    if (step === 0) {
      navigate('/app')
      return
    }
    setStep((current) => Math.max(current - 1, 0))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async () => {
    for (const index of [0, 1]) {
      const message = validate(index)
      if (message) {
        setStep(index)
        setError(message)
        return
      }
    }

    setSubmitting(true)
    setError(null)
    try {
      const result = await api.createPlan(toInput())
      navigate(`/app/parcelles/${result.plan.id}?created=1`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Création impossible.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell active="new">
      <div className="mx-auto w-full max-w-[1200px]">
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-600 transition hover:text-ink-900"
        >
          <ChevronLeft className="size-4" />
          Dossiers
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              Nouveau dossier
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-ink-900">
              Préparons votre récolte
            </h1>
          </div>
          <p className="text-sm text-ink-600">
            Étape {step + 1} sur {STEPS.length} · {STEPS[step]}
          </p>
        </div>

        <div className="mt-6 flex gap-2">
          {STEPS.map((label, index) => (
            <div key={label} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition ${
                  index <= step ? 'bg-brand-500' : 'bg-sand-200'
                }`}
              />
              <p
                className={`mt-2 hidden text-[0.68rem] font-semibold sm:block ${
                  index <= step ? 'text-brand-700' : 'text-ink-600'
                }`}
              >
                {label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <section className="card p-5 sm:p-7">
            {error && (
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink-900">
                    Quelle culture allez-vous récolter ?
                  </h2>
                  <p className="mt-1 text-sm text-ink-600">
                    Choisissez la culture principale de la parcelle.
                  </p>

                  <div className="relative mt-4">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
                    <input
                      type="search"
                      value={cropQuery}
                      onChange={(event) => setCropQuery(event.target.value)}
                      placeholder={`Rechercher parmi ${crops.length} cultures`}
                      aria-label="Rechercher une culture"
                      className="w-full rounded-2xl border border-sand-200 bg-white py-2.5 pl-10 pr-3 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15"
                    />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {shownCrops.map((crop) => {
                      const active = form.crop === crop.key
                      return (
                        <button
                          key={crop.key}
                          type="button"
                          onClick={() => update('crop', crop.key)}
                          className={`group flex items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                            active
                              ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20'
                              : 'border-sand-200 bg-white hover:border-brand-300 hover:bg-brand-50/30'
                          }`}
                        >
                          <CropThumb crop={crop.key} label={crop.label} className="size-11 rounded-xl" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-ink-900">
                              {crop.label}
                            </span>
                            <span className="block text-[0.65rem] text-ink-600">
                              {crop.cycleDays} j · {crop.yieldPerHa} t/ha
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {cropQuery.trim() && shownCrops.length === 0 && (
                    <p className="mt-3 rounded-xl bg-sand-50 px-3.5 py-3 text-sm text-ink-600">
                      Aucune culture ne correspond à « {cropQuery.trim()} ». Essayez un autre nom.
                    </p>
                  )}

                  {selectedCrop && (
                    <div className="mt-3 flex flex-wrap gap-2 rounded-xl bg-sand-50 px-3 py-2.5 text-[0.7rem] text-ink-600">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5 text-brand-600" />
                        {selectedCrop.season}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Droplets className="size-3.5 text-brand-600" />
                        {selectedCrop.irrigation === 'irrigue'
                          ? 'Irrigation nécessaire'
                          : selectedCrop.irrigation === 'mixte'
                            ? 'Pluvial avec appoint possible'
                            : 'Culture pluviale'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="name" className="label">
                      Nom du dossier
                    </label>
                    <input
                      id="name"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      placeholder="Ex. Maïs pluvial — champ Nord"
                      className="input"
                    />
                    <p className="field-hint">Ce nom apparaîtra sur le PDF généré.</p>
                  </div>

                  <div>
                    <label htmlFor="plot" className="label">
                      Nom de la parcelle <span className="font-normal text-ink-600">(optionnel)</span>
                    </label>
                    <input
                      id="plot"
                      value={form.plot}
                      onChange={(event) => update('plot', event.target.value)}
                      placeholder="Champ Nord"
                      className="input"
                    />
                  </div>

                  <div>
                    <label htmlFor="region" className="label">
                      Région
                    </label>
                    <input
                      id="region"
                      list="regions"
                      value={form.region}
                      onChange={(event) => update('region', event.target.value)}
                      placeholder="Thiès"
                      className="input"
                    />
                    <datalist id="regions">
                      {REGIONS.map((region) => (
                        <option key={region} value={region} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label htmlFor="area" className="label">
                      Surface (hectares)
                    </label>
                    <input
                      id="area"
                      type="number"
                      inputMode="decimal"
                      min="0.05"
                      step="0.05"
                      value={form.areaText}
                      onChange={(event) => update('areaText', event.target.value)}
                      className="input"
                    />
                  </div>

                  <div>
                    <label htmlFor="soil" className="label">
                      Type de sol
                    </label>
                    <select
                      id="soil"
                      value={form.soil}
                      onChange={(event) => update('soil', event.target.value)}
                      className="input"
                    >
                      {SOILS.map((soil) => (
                        <option key={soil} value={soil}>
                          {soil}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="label">Mode d’irrigation</span>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        ['pluvial', 'Pluvial', 'Uniquement la pluie'],
                        ['irrigue', 'Irrigué', 'Forage, puits, motopompe'],
                      ].map(([value, title, hint]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => update('irrigation', value)}
                          className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                            form.irrigation === value
                              ? 'border-brand-500 bg-brand-50'
                              : 'border-sand-300 bg-white hover:border-brand-300'
                          }`}
                        >
                          <span className="block text-sm font-semibold text-ink-900">{title}</span>
                          <span className="block text-[0.65rem] text-ink-600">{hint}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink-900">
                    Quand semez-vous et avec quels moyens ?
                  </h2>
                  <p className="mt-1 text-sm text-ink-600">
                    Ces informations servent à dater le calendrier et à chiffrer le dossier.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="planting" className="label">
                      Date de semis / plantation
                    </label>
                    <input
                      id="planting"
                      type="date"
                      value={form.plantingDate}
                      onChange={(event) => update('plantingDate', event.target.value)}
                      className="input"
                    />
                    {preview && (
                      <p className="field-hint">
                        Récolte estimée : {fmtDate(preview.harvestDate)}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="workers" className="label">
                      Main-d’œuvre disponible (personnes)
                    </label>
                    <input
                      id="workers"
                      type="number"
                      min="0"
                      step="1"
                      value={form.workersText}
                      onChange={(event) => update('workersText', event.target.value)}
                      placeholder="Ex. 6"
                      className="input"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="budget" className="label">
                      Budget prévu (FCFA) <span className="font-normal text-ink-600">(optionnel)</span>
                    </label>
                    <input
                      id="budget"
                      type="number"
                      min="0"
                      step="5000"
                      value={form.budgetText}
                      onChange={(event) => update('budgetText', event.target.value)}
                      placeholder="Ex. 450000"
                      className="input"
                    />
                    <p className="field-hint">
                      Laissez vide si vous n’avez pas encore fixé de budget. EaseTask calculera le
                      coût estimé.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="notes" className="label">
                      Notes <span className="font-normal text-ink-600">(optionnel)</span>
                    </label>
                    <textarea
                      id="notes"
                      rows={3}
                      value={form.notes}
                      onChange={(event) => update('notes', event.target.value)}
                      placeholder="Accès au forage, main-d’œuvre familiale, précédent cultural…"
                      className="input resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-800">
                  <Info className="mt-0.5 size-4 shrink-0" />
                  <p>
                    Les prix et doses sont des références régionales indicatives. Vous pourrez les
                    comparer à vos factures réelles dans le dossier.
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink-900">
                    Vérifiez avant de générer
                  </h2>
                  <p className="mt-1 text-sm text-ink-600">
                    Le dossier PDF reprendra ces informations, le calendrier et les besoins.
                  </p>
                </div>

                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['Dossier', form.name],
                    ['Culture', selectedCrop?.label ?? form.crop],
                    ['Surface', `${num(Number(form.areaText.replace(',', '.')) || 0)} ha`],
                    ['Parcelle', form.plot || '—'],
                    ['Région', form.region || '—'],
                    ['Sol', form.soil],
                    ['Irrigation', form.irrigation === 'irrigue' ? 'Irriguée' : 'Pluviale'],
                    ['Semis', fmtDate(form.plantingDate)],
                    ['Budget déclaré', form.budgetText ? money(Number(form.budgetText)) : 'Non précisé'],
                    ['Main-d’œuvre', form.workersText ? `${form.workersText} personnes` : 'Non précisée'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5">
                      <dt className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-600">
                        {label}
                      </dt>
                      <dd className="mt-0.5 truncate text-sm font-semibold text-ink-900">{value}</dd>
                    </div>
                  ))}
                </dl>

                {form.notes && (
                  <div className="rounded-xl border border-sand-200 bg-white px-3.5 py-2.5">
                    <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-600">
                      Notes
                    </p>
                    <p className="mt-1 text-sm text-ink-800">{form.notes}</p>
                  </div>
                )}

                {preview ? (
                  <div>
                    <h3 className="text-sm font-bold text-ink-900">Besoins calculés</h3>
                    <div className="mt-2 overflow-hidden rounded-xl border border-sand-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-sand-100 text-[0.6rem] uppercase tracking-wide text-ink-600">
                          <tr>
                            <th className="px-3 py-2 font-bold">Article</th>
                            <th className="px-3 py-2 text-right font-bold">Quantité</th>
                            <th className="px-3 py-2 text-right font-bold">Coût</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sand-200 bg-white">
                          {preview.needs.map((need) => (
                            <tr key={`${need.category}-${need.item}`}>
                              <td className="px-3 py-2 text-ink-800">
                                <span className="block font-medium">{need.item}</span>
                                <span className="text-[0.62rem] text-ink-600">{need.category}</span>
                              </td>
                              <td className="px-3 py-2 text-right text-ink-700">
                                {num(need.quantity)} {need.unit}
                              </td>
                              <td className="px-3 py-2 text-right font-semibold text-ink-900">
                                {money(need.total)}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-sand-50 font-bold text-ink-900">
                            <td className="px-3 py-2" colSpan={2}>
                              Total estimé
                            </td>
                            <td className="px-3 py-2 text-right">{money(preview.budget.total)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-ink-600">
                    Renseignez le nom, la surface et la date de semis pour voir le calcul détaillé.
                  </p>
                )}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-sand-200 pt-5">
              <button type="button" onClick={goBack} className="btn-ghost">
                <ArrowLeft className="size-4" />
                {step === 0 ? 'Annuler' : 'Retour'}
              </button>

              {step < 2 ? (
                <button type="button" onClick={goNext} className="btn-primary">
                  Continuer
                  <ArrowRight className="size-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={submitting}
                  className="btn-primary !px-5"
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Check className="size-4" />
                  )}
                  {submitting ? 'Génération…' : 'Générer mon dossier'}
                </button>
              )}
            </div>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="card overflow-hidden">
              <div className="bg-ink-900 px-5 py-4">
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                  Aperçu en direct
                </p>
                <p className="mt-1 font-display text-sm font-bold text-white">
                  {preview ? preview.input.name : 'Votre futur dossier'}
                </p>
              </div>

              <div className="p-5">
                {previewLoading && !preview && (
                  <div className="space-y-3">
                    {[0, 1, 2].map((index) => (
                      <div key={index} className="h-10 animate-pulse rounded-xl bg-sand-100" />
                    ))}
                  </div>
                )}

                {!previewLoading && !preview && (
                  <div className="py-6 text-center">
                    <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                      <Sprout className="size-5" />
                    </span>
                    <p className="mt-3 text-xs leading-relaxed text-ink-600">
                      Remplissez le nom, la surface et la date de semis pour voir les estimations.
                    </p>
                  </div>
                )}

                {preview && (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-brand-50 px-3.5 py-3">
                      <p className="text-[0.6rem] font-bold uppercase tracking-wide text-brand-700">
                        Récolte estimée
                      </p>
                      <p className="mt-0.5 font-display text-base font-bold text-brand-800">
                        {fmtDate(preview.harvestDate)}
                      </p>
                      <p className="text-[0.65rem] text-brand-700">
                        Fenêtre : {fmtDate(preview.harvestWindow.from)} →{' '}
                        {fmtDate(preview.harvestWindow.to)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-sand-200 px-3 py-2">
                        <p className="text-[0.58rem] font-bold uppercase tracking-wide text-ink-600">
                          Coût total
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-ink-900">
                          {money(preview.budget.total)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-sand-200 px-3 py-2">
                        <p className="text-[0.58rem] font-bold uppercase tracking-wide text-ink-600">
                          Revenu
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-ink-900">
                          {money(preview.budget.revenue)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2">
                        <p className="text-[0.58rem] font-bold uppercase tracking-wide text-brand-700">
                          Marge
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-brand-800">
                          {money(preview.budget.margin)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-sand-200 px-3 py-2">
                        <p className="text-[0.58rem] font-bold uppercase tracking-wide text-ink-600">
                          Rendement
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-ink-900">
                          {num(preview.yieldEstimate.tonnes)} t
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-sand-50 px-3 py-2 text-[0.68rem]">
                      <span className="inline-flex items-center gap-1.5 text-ink-600">
                        <Wallet className="size-3.5 text-brand-600" />
                        Rentabilité
                      </span>
                      <span className="font-bold text-ink-900">{preview.budget.roi} %</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-sand-50 px-3 py-2 text-[0.68rem]">
                      <span className="inline-flex items-center gap-1.5 text-ink-600">
                        <Users className="size-3.5 text-brand-600" />
                        Jours de main-d’œuvre
                      </span>
                      <span className="font-bold text-ink-900">
                        {preview.needs.find((need) => need.category === 'Main-d’œuvre')?.quantity ?? 0}
                      </span>
                    </div>

                    {preview.alerts.length > 0 && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[0.68rem] leading-relaxed text-amber-800">
                        <p className="inline-flex items-center gap-1.5 font-bold">
                          <AlertTriangle className="size-3.5" />
                          {preview.alerts.length} alerte{preview.alerts.length > 1 ? 's' : ''}
                        </p>
                        <ul className="mt-1 list-disc space-y-1 pl-4">
                          {preview.alerts.map((alert) => (
                            <li key={alert}>{alert}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <p className="px-2 text-[0.68rem] leading-relaxed text-ink-600">
              Estimations basées sur des références régionales. Elles ne remplacent pas l’avis d’un
              technicien agricole.
            </p>
          </aside>
        </div>
      </div>
    </AppShell>
  )
}
