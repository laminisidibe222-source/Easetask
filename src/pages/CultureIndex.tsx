import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, Search, Sprout, Wallet } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { CropThumb } from '../components/CropThumb'
import { api } from '../lib/api'
import type { CropInfo } from '../lib/types'
import { GUIDES } from '../content/guides'

const SITE = 'https://easetask.vercel.app'

/** Crawlable hub: every crop in the catalogue, with its figures and guide link. */
export function CultureIndex() {
  const [crops, setCrops] = useState<CropInfo[] | null>(null)
  const [query, setQuery] = useState('')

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

  useEffect(() => {
    const canonical = `${SITE}/cultures`
    const title = 'Cultures couvertes — cycles, rendements et budgets | EaseTask'
    const description =
      'Les 20 cultures calculées par EaseTask : maïs, mil, sorgho, arachide, riz, niébé, oignon, tomate, manioc, pastèque, piment, gombo, patate douce, igname, sésame, soja, chou, aubergine, bissap et pomme de terre. Cycle, rendement, prix et budget par hectare.'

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
  }, [])

  const shown = useMemo(() => {
    const list = crops ?? []
    const q = query.trim().toLowerCase()
    return q ? list.filter((crop) => crop.label.toLowerCase().includes(q)) : list
  }, [crops, query])

  const guideKeys = new Set(GUIDES.map((guide) => guide.key))

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6">
        <span className="chip w-fit bg-brand-50 text-brand-700">
          <Sprout className="size-3.5" /> Catalogue
        </span>
        <h1 className="mt-4 font-display text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[2.6rem]">
          Les cultures couvertes par EaseTask
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-700">
          Vingt cultures, avec leur cycle, leur rendement de référence et le budget complet d’un hectare.
          Chaque fiche donne le calendrier daté et la marge estimée ; chaque guide explique la conduite
          technique.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="relative">
            <label htmlFor="crop-search" className="sr-only">
              Rechercher une culture
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <input
              id="crop-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une culture"
              className="h-10 w-[260px] rounded-full border border-sand-200 bg-white pl-10 pr-3 text-sm text-ink-900 outline-none placeholder:text-ink-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15"
            />
          </div>
          <Link to="/guides" className="btn-ghost !py-2 !text-[13px]">
            <BookOpen className="size-4" /> Guides de culture
          </Link>
        </div>

        {!crops && <div className="mt-8 h-64 animate-pulse rounded-2xl bg-sand-200/60" aria-hidden />}

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((crop) => (
            <div key={crop.key} className="group flex gap-3 rounded-2xl border border-sand-200 bg-white p-3">
              <Link to={`/cultures/${crop.key}`} className="shrink-0" aria-label={`Fiche ${crop.label}`}>
                <CropThumb crop={crop.key} label={crop.label} className="size-[68px] rounded-xl" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={`/cultures/${crop.key}`}
                    className="truncate font-display text-[15px] font-bold text-ink-900 hover:text-brand-800"
                  >
                    {crop.label}
                  </Link>
                  {guideKeys.has(crop.key) && (
                    <span className="chip shrink-0 !px-2 !py-0.5 bg-brand-50 text-[10px] font-bold text-brand-700">
                      Guide
                    </span>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-ink-600">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3" /> {crop.cycleDays} j
                  </span>
                  <span>{crop.yieldPerHa} t/ha</span>
                  <span className="inline-flex items-center gap-1">
                    <Wallet className="size-3" /> {crop.pricePerKg} FCFA/kg
                  </span>
                </p>
                <div className="mt-1.5 flex flex-wrap gap-2 text-[11.5px] font-semibold">
                  <Link to={`/cultures/${crop.key}`} className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                    Budget 1 ha <ArrowRight className="size-3" />
                  </Link>
                  {guideKeys.has(crop.key) && (
                    <Link to={`/guides/${crop.key}`} className="text-ink-600 hover:text-brand-800 hover:underline">
                      Guide
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {crops && shown.length === 0 && (
          <p className="mt-6 rounded-xl bg-white px-4 py-3 text-sm text-ink-600 ring-1 ring-sand-200">
            Aucune culture ne correspond à « {query.trim()} ».
          </p>
        )}

        <section className="mt-10 rounded-[1.5rem] bg-ink-900 px-6 py-10 text-center text-white">
          <h2 className="font-display text-2xl font-bold">Votre culture n’est pas dans la liste ?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/70">
            EaseTask calcule n’importe quelle parcelle à partir du moment où le cycle, le rendement et le
            prix de référence sont connus. Écrivez-nous la culture à ajouter.
          </p>
          <Link to="/inscription" className="btn-primary mt-5 !bg-brand-400 !text-ink-900 hover:!bg-brand-300">
            Créer mon dossier gratuit <ArrowRight className="size-4" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  )
}
