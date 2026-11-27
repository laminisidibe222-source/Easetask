import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock,
  ListChecks,
  Sprout,
  Wallet,
} from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { CropThumb } from '../components/CropThumb'
import { api } from '../lib/api'
import { money } from '../lib/format'
import type { CropInfo } from '../lib/types'
import { computePlan, getCrop } from '../../server/catalog'
import { GUIDES } from '../content/guides'

const SITE = 'https://easetask.vercel.app'

function exampleDate(season: string) {
  const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  const normalise = (word: string) => word.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const words = season.toLowerCase().split(/[^a-zéûôàè]+/i).map(normalise)
  const month = months.map(normalise).findIndex((name) => words.includes(name))
  const today = new Date()
  if (month < 0) return today.toISOString().slice(0, 10)
  const date = new Date(today.getFullYear(), month, 15)
  if (date.getTime() < today.getTime()) date.setFullYear(today.getFullYear() + 1)
  return date.toISOString().slice(0, 10)
}

/**
 * Long-form crop guide. All numbers are injected from the catalogue + the same
 * plan engine the app uses, so a guide figure can never contradict a dossier.
 */
export function CropGuide() {
  const { key = '' } = useParams()
  const guide = useMemo(() => GUIDES.find((item) => item.key === key) ?? null, [key])
  const [crops, setCrops] = useState<CropInfo[] | null>(null)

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

  const values = useMemo(() => {
    if (!crop || !plan) return null
    const full = getCrop(crop.key)
    return {
      seed: String(full?.seedRate ?? '—'),
      seedArea: String(full?.seedRate ?? '—'),
      npk: String(full?.npkPerHa ?? '—'),
      urea: String(full?.ureaPerHa ?? '—'),
      cycle: String(crop.cycleDays),
      yieldHa: String(crop.yieldPerHa),
      price: String(crop.pricePerKg),
      total: money(plan.budget.total),
      margin: money(plan.budget.margin),
      revenue: money(plan.budget.revenue),
    }
  }, [crop, plan])

  useEffect(() => {
    if (!guide || !values) return
    const canonical = `${SITE}/guides/${guide.key}`
    const title = `${guide.headline} — cycle, semis, engrais et budget | EaseTask`
    const description = `${guide.title} : semis, densité, fertilisation, ravageurs, récolte et budget réel pour 1 hectare (${values.total}). Guide pratique pour l’Afrique de l’Ouest.`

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

    const ld = document.createElement('script')
    ld.type = 'application/ld+json'
    ld.id = 'guide-jsonld'
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE}/guides` },
            { '@type': 'ListItem', position: 3, name: guide.title, item: canonical },
          ],
        },
        {
          '@type': 'Article',
          headline: guide.headline,
          description,
          inLanguage: 'fr',
          mainEntityOfPage: canonical,
          author: { '@type': 'Organization', name: 'EaseTask' },
          publisher: { '@type': 'Organization', name: 'EaseTask' },
          about: { '@type': 'Thing', name: guide.title },
        },
        {
          '@type': 'FAQPage',
          mainEntity: guide.faq.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        },
      ],
    })
    document.getElementById('guide-jsonld')?.remove()
    document.head.appendChild(ld)

    return () => {
      ld.remove()
    }
  }, [guide, values])

  if (!guide) {
    return (
      <div className="min-h-screen bg-sand-50">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Ce guide n'existe pas encore</h1>
          <p className="mt-2 text-sm text-ink-600">Nous publions les guides culture par culture.</p>
          <Link to="/guides" className="btn-primary mt-5">
            Voir les guides disponibles <ArrowRight className="size-4" />
          </Link>
        </main>
        <Footer />
      </div>
    )
  }

  const fill = (text: string, extra?: Record<string, string>) => {
    const dict: Record<string, string> = { ...(values ?? {}), ...(extra ?? {}) }
    return text.replace(/\{\{(\w+)\}\}/g, (_, token: string) => dict[token] ?? '')
  }

  const others = GUIDES.filter((item) => item.key !== guide.key)

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 pb-20 pt-10 sm:px-6">
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-600">
          <Link to="/" className="hover:text-brand-700">Accueil</Link>
          <ChevronRight className="size-3" />
          <Link to="/guides" className="hover:text-brand-700">Guides</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink-800">{guide.title}</span>
        </nav>

        <header className="mt-6">
          <span className="chip w-fit bg-brand-50 text-brand-700">
            <BookOpen className="size-3.5" /> Guide de culture
          </span>
          <h1 className="mt-4 font-display text-[1.9rem] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[2.5rem]">
            {guide.headline}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-700">{guide.intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-600">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" /> {guide.readMinutes} min de lecture
            </span>
            {crop && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" /> Cycle {crop.cycleDays} jours · {crop.yieldPerHa} t/ha
              </span>
            )}
            <Link to={`/cultures/${guide.key}`} className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline">
              Voir la fiche et le budget <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </header>

        {crop && (
          <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-sand-200">
            <CropThumb crop={crop.key} label={crop.label} className="aspect-[21/9] w-full rounded-none" />
          </div>
        )}

        <div className="mt-10 grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">Sommaire</p>
            <ol className="mt-2 space-y-1.5 text-sm">
              {guide.sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="flex gap-2 text-ink-700 hover:text-brand-800">
                    <span className="text-ink-400">{index + 1}.</span>
                    {section.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#budget" className="flex gap-2 text-ink-700 hover:text-brand-800">
                  <span className="text-ink-400">{guide.sections.length + 1}.</span>
                  Budget et marge pour 1 ha
                </a>
              </li>
              <li>
                <a href="#faq" className="flex gap-2 text-ink-700 hover:text-brand-800">
                  <span className="text-ink-400">{guide.sections.length + 2}.</span>
                  Questions fréquentes
                </a>
              </li>
            </ol>
          </aside>

          <article className="min-w-0">
            {guide.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24 border-t border-sand-200 py-7 first:border-t-0 first:pt-0">
                <h2 className="font-display text-xl font-bold sm:text-[1.4rem]">{section.title}</h2>
                {section.body && (
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-700">{fill(section.body)}</p>
                )}
                {section.bullets && (
                  <ul className="mt-3 space-y-2">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink-700">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span>{fill(bullet)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.table && (
                  <div className="mt-4 overflow-x-auto rounded-xl border border-sand-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-sand-50 text-[11px] uppercase tracking-[0.08em] text-ink-600">
                        <tr>
                          {section.table.head.map((cell) => (
                            <th key={cell} className="px-3 py-2 font-semibold">{cell}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand-100">
                        {section.table.rows.map((row) => (
                          <tr key={row.join('|')}>
                            {row.map((cell, index) => (
                              <td key={index} className={`px-3 py-2 ${index === 0 ? 'font-medium text-ink-800' : 'text-ink-700'}`}>
                                {fill(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {crop && plan && (
              <section id="budget" className="scroll-mt-24 rounded-[1.5rem] border border-sand-200 bg-white p-5">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                  <Wallet className="size-4 text-brand-700" /> Budget et marge pour 1 hectare
                </h2>
                <p className="mt-1 text-sm text-ink-600">
                  Calculé pour un semis le {new Date(`${plan.input.plantingDate}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}, récolte autour du{' '}
                  {new Date(`${plan.harvestDate}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}.
                </p>
                <ul className="mt-3 divide-y divide-sand-100">
                  {Object.entries(
                    plan.needs.reduce<Record<string, number>>((acc, need) => {
                      acc[need.category] = (acc[need.category] ?? 0) + need.total
                      return acc
                    }, {}),
                  ).map(([category, total]) => (
                    <li key={category} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="text-ink-700">{category}</span>
                      <span className="whitespace-nowrap font-semibold tabular-nums">{money(total)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-xl bg-sand-50 p-3">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-ink-500">Coût total</p>
                    <p className="mt-0.5 font-bold tabular-nums">{money(plan.budget.total)}</p>
                  </div>
                  <div className="rounded-xl bg-sand-50 p-3">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-ink-500">Revenu attendu</p>
                    <p className="mt-0.5 font-bold tabular-nums">{money(plan.budget.revenue)}</p>
                  </div>
                  <div className="rounded-xl bg-brand-50 p-3">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-brand-800">Marge nette</p>
                    <p className="mt-0.5 font-bold tabular-nums text-brand-900">{money(plan.budget.margin)}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to={`/cultures/${guide.key}`} className="btn-ghost !py-2 !text-[13px]">
                    Fiche {guide.title.toLowerCase()} <ArrowRight className="size-3.5" />
                  </Link>
                  <Link to="/inscription" className="btn-primary !py-2 !text-[13px]">
                    Calculer pour ma parcelle <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </section>
            )}

            <section id="faq" className="mt-8 scroll-mt-24">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold">
                <ListChecks className="size-4 text-brand-700" /> Questions fréquentes
              </h2>
              <div className="mt-3 divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white">
                {guide.faq.map((item) => (
                  <details key={item.q} className="group p-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink-900">
                      {item.q}
                      <ChevronRight className="size-4 shrink-0 text-ink-400 transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-ink-700">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className="mt-8 rounded-[1.5rem] bg-ink-900 px-5 py-8 text-center text-white">
              <h2 className="font-display text-xl font-bold">Passez du guide au dossier chiffré</h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-white/70">
                EaseTask applique ces étapes à votre surface, votre sol et votre budget, puis génère le PDF.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Link to="/inscription" className="btn-primary !bg-brand-400 !text-ink-900 hover:!bg-brand-300">
                  Créer mon dossier gratuit <ArrowRight className="size-4" />
                </Link>
                <Link to={`/cultures/${guide.key}`} className="btn-ghost !border-white/20 !bg-white/10 !text-white hover:!bg-white/15">
                  Voir les chiffres
                </Link>
              </div>
            </section>

            <section className="mt-8">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <Sprout className="size-4 text-brand-700" /> Autres guides
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {others.map((item) => (
                  <Link
                    key={item.key}
                    to={`/guides/${item.key}`}
                    className="rounded-xl border border-sand-200 bg-white p-3 text-sm font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800"
                  >
                    {item.headline}
                  </Link>
                ))}
              </div>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  )
}
