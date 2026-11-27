import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, Clock, Sprout } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { CropThumb } from '../components/CropThumb'
import { GUIDES } from '../content/guides'

const SITE = 'https://easetask.vercel.app'

const SUMMARY: Record<string, string> = {
  mais: 'Semis, densité, fertilisation azotée et chenille légionnaire.',
  mil: 'La céréale des zones sèches : poquets, oiseaux et striga.',
  arachide: 'Semences fraîches, calcium, rosette et séchage sans aflatoxine.',
  riz: 'Pépinière, repiquage, conduite de l’eau et pyriculariose.',
  oignon: 'Planches, pépinière, thrips et conservation des bulbes.',
}

/** Hub page so every guide is one click from the homepage. */
export function GuidesIndex() {
  useEffect(() => {
    const canonical = `${SITE}/guides`
    const title = 'Guides de culture — semis, engrais, récolte et budget | EaseTask'
    const description =
      'Guides pratiques pour cultiver le maïs, le mil, l’arachide, le riz et l’oignon en Afrique de l’Ouest : semis, fertilisation, ravageurs, récolte et budget par hectare.'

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

  return (
    <div className="min-h-screen bg-sand-50 text-ink-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-12 sm:px-6">
        <span className="chip w-fit bg-brand-50 text-brand-700">
          <BookOpen className="size-3.5" /> Guides
        </span>
        <h1 className="mt-4 font-display text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[2.6rem]">
          Guides de culture, du semis à la vente
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-700">
          Chaque guide suit le même plan : sol, semis, fertilisation, ravageurs, récolte, puis le budget réel
          d’un hectare calculé par EaseTask. Écrit pour les producteurs d’Afrique de l’Ouest.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {GUIDES.map((guide) => (
            <Link
              key={guide.key}
              to={`/guides/${guide.key}`}
              className="group flex gap-4 rounded-[1.25rem] border border-sand-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-[0_18px_40px_-32px_rgba(10,15,28,0.55)]"
            >
              <CropThumb crop={guide.key} label={guide.title} className="size-20 rounded-xl" />
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-ink-900 group-hover:text-brand-800">
                  {guide.title}
                </p>
                <p className="mt-1 text-[13px] leading-snug text-ink-600">{SUMMARY[guide.key]}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-500">
                  <Clock className="size-3" /> {guide.readMinutes} min
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </p>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-10 rounded-[1.5rem] border border-sand-200 bg-white p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <CalendarDays className="size-4 text-brand-700" /> Et pour les autres cultures ?
          </h2>
          <p className="mt-1.5 text-sm text-ink-700">
            EaseTask calcule un dossier complet pour 20 cultures, avec calendrier propre à chaque cycle et
            prix de référence local. Les guides sont publiés culture par culture.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/#cultures" className="btn-ghost !py-2 !text-[13px]">
              <Sprout className="size-4" /> Voir les 20 cultures
            </Link>
            <Link to="/inscription" className="btn-primary !py-2 !text-[13px]">
              Générer mon dossier <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
