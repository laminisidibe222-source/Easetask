import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CloudRain,
  Droplets,
  Layers,
  ListChecks,
  Ruler,
  Scale,
  Sprout,
  Wallet,
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { CropThumb } from '../components/CropThumb'
import { api } from '../lib/api'
import { fmtDate, money, num } from '../lib/format'
import type { CropInfo } from '../lib/types'
import { computePlan } from '../../server/catalog'
import { GUIDES } from '../content/guides'

const SITE = 'https://easetask.vercel.app'

const CATEGORY_LABEL: Record<string, string> = {
  Semences: 'Semences',
  Engrais: 'Engrais',
  Protection: 'Protection des cultures',
  'Main-d’œuvre': 'Main-d’œuvre',
  Matériel: 'Matériel',
  Logistique: 'Logistique',
}

const IRRIGATION_LABEL: Record<string, string> = {
  pluvial: 'Culture pluviale',
  irrigue: 'Culture irriguée',
  mixte: 'Pluviale ou irriguée',
}

const toIso = (date: Date) => date.toISOString().slice(0, 10)

const MONTHS: Record<string, number> = {
  janvier: 0,
  février: 1,
  fevrier: 1,
  mars: 2,
  avril: 3,
  mai: 4,
  juin: 5,
  juillet: 6,
  août: 7,
  aout: 7,
  septembre: 8,
  octobre: 9,
  novembre: 10,
  décembre: 11,
  decembre: 11,
}

/**
 * The example budget is dated on the crop's own sowing window, not on today:
 * a November date for maize would contradict the "sow in June" advice on the
 * same page. Falls back to today when the season text has no month.
 */
function exampleDate(season: string) {
  const match = season.toLowerCase().match(/[a-zéûô]+/g) ?? []
  const month = match.map((word) => MONTHS[word]).find((value) => value !== undefined)
  const today = new Date()

  if (month === undefined) return toIso(today)

  const date = new Date(today.getFullYear(), month, 15)
  if (date.getTime() < today.getTime()) date.setFullYear(today.getFullYear() + 1)
  return toIso(date)
}

/**
 * Public, indexable page per crop. Everything on it comes from the same
 * catalogue the app uses, so the figures can never drift from the product.
 */
export function CulturePage() {
  const { key = '' } = useParams()
  const [crops, setCrops] = useState<CropInfo[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    api
      .catalog()
      .then((result) => {
        if (active) setCrops(result.crops)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [])

  const crop = useMemo(() => crops?.find((item) => item.key === key) ?? null, [crops, key])

  const plan = useMemo(() => {
    if (!crop) return null
    try {
      return computePlan({
        name: 'Exemple',
        crop: crop.key,
        plot: '1 ha',
        region: 'Sénégal',
        soil: 'Limoneux',
        irrigation: crop.irrigation,
        areaHa: 1,
        plantingDate: exampleDate(crop.season),
        budget: 0,
        workers: 0,
        notes: '',
      })
    } catch {
      return null
    }
  }, [crop])

  useEffect(() => {
    if (!crop || !plan) return
    const canonical = `${SITE}/cultures/${crop.key}`
    const title = `Cultiver le ${crop.label.toLowerCase()} : cycle ${crop.cycleDays} jours, rendement et budget par hectare — EaseTask`
    const description = `Le ${crop.label.toLowerCase()} en Afrique de l'Ouest : cycle de ${crop.cycleDays} jours, rendement de référence ${crop.yieldPerHa} t/ha, prix ${crop.pricePerKg} FCFA/kg et budget complet pour 1 hectare (${money(plan.budget.total)}) avec marge estimée.`

    document.title = title

    const setTag = (selector: string, attrs: Record<string, string>) => {
      let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector)
      if (!el) {
        el = document.createElement(selector.startsWith('link') ? 'link' : 'meta')
        document.head.appendChild(el)
      }
      Object.entries(attrs).forEach(([name, value]) => el!.setAttribute(name, value))
    }

    setTag('meta[name="robots"]', { name: 'robots', content: 'index, follow, max-image-preview:large' })
    setTag('meta[name="description"]', { name: 'description', content: description })
    setTag('link[rel="canonical"]', { rel: 'canonical', href: canonical })
    setTag('meta[property="og:title"]', { property: 'og:title', content: title })
    setTag('meta[property="og:description"]', { property: 'og:description', content: description })
    setTag('meta[property="og:url"]', { property: 'og:url', content: canonical })
    setTag('meta[property="og:image"]', { property: 'og:image', content: `${SITE}/crops/${crop.key}.jpg` })

    const ld = document.createElement('script')
    ld.type = 'application/ld+json'
    ld.id = 'crop-jsonld'
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Cultures', item: `${SITE}/#cultures` },
            { '@type': 'ListItem', position: 3, name: crop.label, item: canonical },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: `Quel est le cycle du ${crop.label.toLowerCase()} ?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Le ${crop.label.toLowerCase()} se récolte environ ${crop.cycleDays} jours après le semis, avec un semis recommandé ${crop.season.toLowerCase()}.`,
              },
            },
            {
              '@type': 'Question',
              name: `Quel rendement attendre du ${crop.label.toLowerCase()} ?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Le rendement de référence retenu par EaseTask est de ${crop.yieldPerHa} tonnes par hectare, soit ${money(plan.budget.revenue)} de revenu brut pour 1 hectare au prix de ${crop.pricePerKg} FCFA/kg.`,
              },
            },
            {
              '@type': 'Question',
              name: `Combien coûte 1 hectare de ${crop.label.toLowerCase()} ?`,
              acceptedAnswer: {
                '@type': 'Answer',
                text: `Le budget complet (semences, engrais, protection, main-d'œuvre, matériel et logistique) est estimé à ${money(plan.budget.total)} pour 1 hectare, pour une marge nette d'environ ${money(plan.budget.margin)}.`,
              },
            },
          ],
        },
      ],
    })
    const previous = document.getElementById('crop-jsonld')
    if (previous) previous.remove()
    document.head.appendChild(ld)

    return () => {
      ld.remove()
    }
  }, [crop, plan])

  const others = (crops ?? []).filter((item) => item.key !== key)

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-600">
          <Link to="/" className="hover:text-brand-700">
            Accueil
          </Link>
          <ChevronRight className="size-3" />
          <Link to="/#cultures" className="hover:text-brand-700">
            Cultures
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink-800">{crop?.label ?? '…'}</span>
        </nav>

        {failed && (
          <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Le catalogue n'a pas pu être chargé. Réessayez dans quelques instants.
          </p>
        )}

        {!crop && !failed && (
          <div className="mt-8 h-64 animate-pulse rounded-[2rem] bg-sand-200/70" aria-hidden />
        )}

        {crop && plan && (
          <>
            <header className="mt-6 grid items-stretch gap-6 lg:grid-cols-[1.15fr_1fr]">
              <div className="flex flex-col justify-center">
                <span className="chip w-fit bg-brand-50 text-brand-700">
                  <Sprout className="size-3.5" /> Fiche culture
                </span>
                <h1 className="mt-4 font-display text-[2rem] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem]">
                  Cultiver le {crop.label.toLowerCase()}
                </h1>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-700">
                  {crop.cycleDays} jours de cycle, {crop.yieldPerHa} t/ha de rendement de référence et{' '}
                  {crop.pricePerKg} FCFA/kg. Semis conseillé&nbsp;: {crop.season.toLowerCase()}. Voici le
                  budget complet et le calendrier cultural pour 1 hectare.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link to="/inscription" className="btn-primary">
                    Générer mon dossier <ArrowRight className="size-4" />
                  </Link>
                  {GUIDES.some((item) => item.key === crop.key) ? (
                    <Link to={`/guides/${crop.key}`} className="btn-ghost">
                      Lire le guide de culture <ArrowRight className="size-4" />
                    </Link>
                  ) : (
                    <Link to="/#fonctionnement" className="btn-ghost">
                      Voir comment ça marche
                    </Link>
                  )}
                </div>
              </div>
              <div className="overflow-hidden rounded-[1.75rem] border border-sand-200 bg-white shadow-[0_20px_50px_-40px_rgba(10,15,28,0.6)]">
                <CropThumb crop={crop.key} label={crop.label} className="aspect-[4/3] w-full rounded-none" />
              </div>
            </header>

            {/* key figures */}
            <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Chiffres clés">
              {[
                { icon: CalendarDays, label: 'Cycle de culture', value: `${crop.cycleDays} jours` },
                { icon: Scale, label: 'Rendement de référence', value: `${crop.yieldPerHa} t/ha` },
                { icon: Wallet, label: 'Prix de référence', value: `${crop.pricePerKg} FCFA/kg` },
                { icon: Droplets, label: 'Mode de culture', value: IRRIGATION_LABEL[crop.irrigation] ?? 'Pluviale' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-2xl border border-sand-200 bg-white p-4">
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="size-4" />
                  </span>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600">{label}</p>
                  <p className="mt-1 font-display text-lg font-bold text-ink-900">{value}</p>
                </div>
              ))}
            </section>

            {/* budget */}
            <section className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
              <div className="rounded-[1.5rem] border border-sand-200 bg-white p-5">
                <h2 className="font-display text-xl font-bold">Budget pour 1 hectare</h2>
                <p className="mt-1 text-sm text-ink-600">
                  Semis au {fmtDate(plan.input.plantingDate)} · récolte autour du {fmtDate(plan.harvestDate)}.
                </p>
                <ul className="mt-4 divide-y divide-sand-100">
                  {Object.entries(
                    plan.needs.reduce<Record<string, number>>((acc, need) => {
                      acc[need.category] = (acc[need.category] ?? 0) + need.total
                      return acc
                    }, {}),
                  ).map(([category, total]) => (
                    <li key={category} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="text-ink-700">{CATEGORY_LABEL[category] ?? category}</span>
                      <span className="font-semibold tabular-nums text-ink-900">{money(total)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1.5 rounded-xl bg-sand-50 p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink-700">Coût total</span>
                    <span className="font-bold tabular-nums">{money(plan.budget.total)}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="min-w-0 flex-1 text-ink-600">
                      Revenu attendu ({num(plan.yieldEstimate.tonnes)} t × {crop.pricePerKg} FCFA/kg)
                    </span>
                    <span className="whitespace-nowrap font-semibold tabular-nums text-ink-800">
                      {money(plan.budget.revenue)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 border-t border-sand-200 pt-1.5">
                    <span className="font-semibold text-brand-800">Marge nette estimée</span>
                    <span className="whitespace-nowrap font-bold tabular-nums text-brand-800">
                      {money(plan.budget.margin)}
                    </span>
                  </div>
                  <p className="pt-1 text-[11px] leading-snug text-ink-500">
                    Prix de référence du marché local, hors amortissement du matériel déjà possédé. Ajustez
                    surface, sol et budget dans l'application pour votre propre parcelle.
                  </p>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-sand-200 bg-white p-5">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                  <CalendarDays className="size-4 text-brand-700" /> Calendrier cultural
                </h2>
                <ol className="mt-4 space-y-3">
                  {plan.timeline
                    .filter((step) => ['preparation', 'semis', 'fertilisation-couverture', 'traitement-1', 'recolte', 'conditionnement'].includes(step.key))
                    .map((step) => (
                      <li key={step.key} className="flex gap-3">
                        <span className="mt-0.5 grid h-7 min-w-7 shrink-0 place-items-center rounded-full bg-brand-50 px-1.5 text-[10px] font-bold tabular-nums text-brand-800">
                          J{step.dayOffset > 0 ? `+${step.dayOffset}` : step.dayOffset}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink-900">{step.label}</p>
                          <p className="text-xs text-ink-600">{fmtDate(step.date)}</p>
                        </div>
                      </li>
                    ))}
                </ol>
                <p className="mt-3 text-[11px] text-ink-500">
                  Dates calculées à partir d'un semis le {fmtDate(plan.input.plantingDate)}.
                </p>
                <div className="mt-4 rounded-xl bg-brand-50/60 p-3">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-brand-800">Dans le dossier complet</p>
                  <ul className="mt-2 space-y-1 text-[12.5px] leading-snug text-ink-700">
                    <li>{plan.timeline.length} étapes datées, du labour à la vente</li>
                    <li>{plan.needs.length} lignes d'intrants chiffrées</li>
                    <li>Checklist imprimable et export CSV</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* advice */}
            <section className="mt-10 rounded-[1.5rem] border border-sand-200 bg-white p-5">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <ListChecks className="size-4 text-brand-700" /> Trois conseils pour le {crop.label.toLowerCase()}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {plan.recommendations.slice(0, 3).map((tip) => (
                  <li key={tip} className="rounded-xl bg-sand-50 p-3 text-sm leading-relaxed text-ink-700">
                    {tip}
                  </li>
                ))}
              </ul>
            </section>

            {/* alerts / material */}
            <section className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-sand-200 bg-white p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900">
                  <Layers className="size-4 text-brand-700" /> Matériel nécessaire
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{crop.equipment.join(' · ')}</p>
              </div>
              <div className="rounded-2xl border border-sand-200 bg-white p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900">
                  <CloudRain className="size-4 text-brand-700" /> Semis et irrigation
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  Semis&nbsp;: {crop.season.toLowerCase()}. Mode&nbsp;: {IRRIGATION_LABEL[crop.irrigation]?.toLowerCase() ?? 'pluviale'}.
                </p>
              </div>
            </section>

            {/* other crops */}
            <section className="mt-10">
              <h2 className="font-display text-xl font-bold text-ink-900">Autres cultures couvertes</h2>
              <p className="mt-1 text-sm text-ink-600">EaseTask calcule le même dossier pour 20 cultures.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {others.map((item) => (
                  <Link
                    key={item.key}
                    to={`/cultures/${item.key}`}
                    className="chip border border-sand-200 bg-white text-ink-700 transition hover:border-brand-300 hover:text-brand-800"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link to="/#cultures" className="chip border border-sand-200 bg-white text-brand-700">
                  <Ruler className="size-3.5" /> Voir les 20 cultures
                </Link>
              </div>
            </section>

            <section className="mt-12 rounded-[1.75rem] bg-ink-900 px-6 py-10 text-center text-white">
              <h2 className="font-display text-2xl font-bold">Combien va vous rapporter votre parcelle ?</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-white/70">
                Entrez votre surface réelle, votre sol et votre budget : EaseTask recalcule le calendrier et
                la marge, puis génère le dossier PDF à présenter.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link to="/inscription" className="btn-primary !bg-brand-400 !text-ink-900 hover:!bg-brand-300">
                  Créer mon dossier gratuit <ArrowRight className="size-4" />
                </Link>
                <Link to="/connexion" className="btn-ghost !border-white/20 !bg-white/10 !text-white hover:!bg-white/15">
                  J'ai déjà un compte
                </Link>
              </div>
            </section>
          </>
        )}

        {crops && !crop && !failed && (
          <div className="mt-10 rounded-2xl border border-sand-200 bg-white p-8 text-center">
            <h1 className="font-display text-2xl font-bold">Cette culture n'existe pas encore</h1>
            <p className="mt-2 text-sm text-ink-600">
              EaseTask couvre 20 cultures d'Afrique de l'Ouest. Choisissez-en une dans le catalogue.
            </p>
            <Link to="/#cultures" className="btn-primary mt-5">
              Voir les cultures <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
