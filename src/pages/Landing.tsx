import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  ClipboardList,
  CloudRain,
  Download,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Sprout,
  Users,
  Wallet,
} from 'lucide-react'
import { api } from '../lib/api'
import type { CropInfo } from '../lib/types'
import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/Navbar'
import { CropThumb } from '../components/CropThumb'
import { TiltCard } from '../components/TiltCard'
import { PlantGallery } from '../components/landing/PlantGallery'
import { Footer } from '../components/Footer'

const FEATURES = [
  {
    icon: CalendarDays,
    title: 'Calendrier cultural daté',
    text: 'Préparation, semis, fertilisation, traitements, récolte : chaque étape est datée automatiquement selon le cycle de votre culture.',
  },
  {
    icon: ClipboardList,
    title: 'Besoins calculés',
    text: 'Semences, NPK, urée, produits phytosanitaires, sacs, transport : les quantités sont ajustées à votre surface.',
  },
  {
    icon: Users,
    title: 'Main-d’œuvre planifiée',
    text: 'Estimez les jours de travail nécessaires et repérez les périodes où renforcer vos équipes.',
  },
  {
    icon: Wallet,
    title: 'Budget & marge',
    text: 'Coût total, revenu attendu, marge nette et rentabilité : sachez avant de semer si le projet tient debout.',
  },
  {
    icon: CloudRain,
    title: 'Alertes agronomiques',
    text: 'Irrigation incompatible, semis hors saison, budget insuffisant : EaseTask signale les risques avant qu’ils coûtent cher.',
  },
  {
    icon: Download,
    title: 'Dossier PDF + CSV',
    text: 'Un document propre à imprimer, partager avec la coopérative ou le financeur, et un tableur pour vos propres calculs.',
  },
]

const STEPS = [
  {
    title: 'Décrivez votre parcelle',
    text: 'Culture, surface, région, type de sol, irrigation et date de semis. Deux minutes suffisent.',
  },
  {
    title: 'EaseTask calcule',
    text: 'Le moteur agronomique construit le calendrier, les quantités d’intrants, la main-d’œuvre et le budget.',
  },
  {
    title: 'Téléchargez le dossier',
    text: 'Un PDF complet et un CSV prêts à imprimer, à envoyer ou à présenter à votre coopérative.',
  },
]

const FALLBACK_CROPS: CropInfo[] = [
  { key: 'mais', label: 'Maïs', emoji: '🌽', cycleDays: 100, yieldPerHa: 4, pricePerKg: 200, irrigation: 'pluvial', season: 'Juin – juillet', equipment: [] },
  { key: 'mil', label: 'Mil', emoji: '🌾', cycleDays: 95, yieldPerHa: 1.5, pricePerKg: 250, irrigation: 'pluvial', season: 'Juin – juillet', equipment: [] },
  { key: 'arachide', label: 'Arachide', emoji: '🥜', cycleDays: 95, yieldPerHa: 1.4, pricePerKg: 350, irrigation: 'pluvial', season: 'Juin – juillet', equipment: [] },
  { key: 'riz', label: 'Riz', emoji: '🌾', cycleDays: 120, yieldPerHa: 4.5, pricePerKg: 300, irrigation: 'irrigue', season: 'Juillet – août', equipment: [] },
  { key: 'oignon', label: 'Oignon', emoji: '🧅', cycleDays: 115, yieldPerHa: 25, pricePerKg: 350, irrigation: 'irrigue', season: 'Octobre – novembre', equipment: [] },
  { key: 'tomate', label: 'Tomate', emoji: '🍅', cycleDays: 100, yieldPerHa: 30, pricePerKg: 300, irrigation: 'irrigue', season: 'Novembre – janvier', equipment: [] },
]

export function Landing() {
  const { user } = useAuth()
  const [crops, setCrops] = useState<CropInfo[]>(FALLBACK_CROPS)
  const startLink = user ? '/app/nouveau' : '/inscription'

  useEffect(() => {
    let active = true
    api
      .catalog()
      .then((result) => {
        if (active && result.crops.length > 0) setCrops(result.crops)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-sand-50">
      <Navbar />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-40 left-1/2 h-[34rem] w-[52rem] -translate-x-1/2 rounded-full bg-brand-200/45 blur-3xl" />
            <div className="absolute right-0 top-40 size-72 rounded-full bg-clay-400/20 blur-3xl" />
            <div className="absolute inset-0 grain opacity-60" />
          </div>

          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20">
            <div className="animate-rise">
              <span className="chip border border-brand-200 bg-white/80 text-brand-700">
                <Sparkles className="size-3.5" />
                Le dossier de récolte, généré en 1 clic
              </span>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] text-ink-900 sm:text-5xl lg:text-[2.9rem] xl:text-[3.4rem]">
                Planifiez la récolte.
                <span className="block text-brand-600">Générez le dossier complet.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
                EaseTask transforme les informations de votre exploitation en un plan de récolte
                clair : calendrier daté, intrants au bon dosage, main-d’œuvre, budget et marge —
                dans un PDF prêt à imprimer.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={startLink} className="btn-primary !px-6 !py-3.5 text-base">
                  Créer mon dossier
                  <ArrowRight className="size-4" />
                </Link>
                <Link to="/connexion?demo=1" className="btn-ghost !px-6 !py-3.5 text-base">
                  Explorer la démo
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-600">
                {['Sans carte bancaire', 'Prêt en 2 minutes', 'PDF + CSV inclus'].map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <span className="grid size-4 place-items-center rounded-full bg-brand-100 text-brand-700">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Mock dossier, surrounded by floating crop photos */}
            <div className="relative animate-rise [animation-delay:120ms]">
              <div className="hero-float absolute -left-4 top-10 z-10 hidden sm:block" style={{ '--float-delay': '0.2s' } as React.CSSProperties}>
                <div className="rounded-2xl border border-white/70 bg-white p-1.5 shadow-lift">
                  <CropThumb crop="mais" label="Maïs" className="size-14 rounded-xl" />
                </div>
              </div>
              <div className="hero-float absolute -right-5 top-1/3 z-10 hidden sm:block" style={{ '--float-delay': '1.1s' } as React.CSSProperties}>
                <div className="rounded-2xl border border-white/70 bg-white p-1.5 shadow-lift">
                  <CropThumb crop="tomate" label="Tomate" className="size-12 rounded-xl" />
                </div>
              </div>
              <div className="hero-float absolute -bottom-6 left-8 z-10 hidden md:block" style={{ '--float-delay': '2s' } as React.CSSProperties}>
                <div className="rounded-2xl border border-white/70 bg-white p-1.5 shadow-lift">
                  <CropThumb crop="oignon" label="Oignon" className="size-11 rounded-xl" />
                </div>
              </div>
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-brand-300/40 via-brand-100/30 to-clay-400/20 blur-2xl" />
              <div className="relative rounded-[2rem] border border-white/70 bg-white/95 p-5 shadow-lift backdrop-blur">
                <div className="flex items-center justify-between">
                  <span className="chip bg-brand-50 text-brand-700">
                    <span className="size-1.5 rounded-full bg-brand-500" />
                    Dossier prêt
                  </span>
                  <span className="text-[0.68rem] font-medium text-ink-600">généré en 3 s</span>
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <CropThumb crop="mais" label="Maïs" className="size-11 rounded-2xl" />
                  <div>
                    <p className="font-display text-base font-bold text-ink-900">
                      Maïs pluvial — Champ Nord
                    </p>
                    <p className="text-xs text-ink-600">2,5 ha · Thiès · semis le 1 juil.</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    ['Coût total', '926 500'],
                    ['Récolte', '09 oct.'],
                    ['Marge', '+673 500'],
                  ].map(([label, value], index) => (
                    <div key={label} className="rounded-xl bg-sand-50 px-3 py-2.5">
                      <p className="text-[0.6rem] font-bold uppercase tracking-wide text-ink-600">
                        {label}
                      </p>
                      <p
                        className={`mt-0.5 text-[0.8rem] font-bold ${
                          index === 2 ? 'text-brand-700' : 'text-ink-900'
                        }`}
                      >
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-3 rounded-2xl border border-sand-200 bg-white p-3.5">
                  {[
                    ['Semis & fertilisation', '01 juil.', true],
                    ['Désherbage & traitement', '21 juil.', true],
                    ['Récolte', '09 oct.', false],
                    ['Séchage & conditionnement', '16 oct.', false],
                  ].map(([label, date, done]) => (
                    <div key={label as string} className="flex items-center gap-3">
                      <span
                        className={`grid size-4 shrink-0 place-items-center rounded-full border ${
                          done
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : 'border-sand-300 bg-white'
                        }`}
                      >
                        {done && <Check className="size-2.5" strokeWidth={4} />}
                      </span>
                      <p className="flex-1 text-[0.72rem] font-medium text-ink-800">
                        {label as string}
                      </p>
                      <span className="text-[0.65rem] font-semibold text-ink-600">
                        {date as string}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-ink-900 px-3.5 py-2.5 text-white">
                  <span className="inline-flex items-center gap-2 text-[0.72rem] font-semibold">
                    <FileText className="size-3.5 text-brand-300" />
                    easetask-dossier-mais.pdf
                  </span>
                  <Download className="size-3.5 text-brand-300" />
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
            <div className="grid divide-y divide-sand-200 rounded-3xl border border-sand-200 bg-white/70 text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                ['12', 'cultures couvertes'],
                ['11', 'étapes datées par dossier'],
                ['2', 'formats : PDF & CSV'],
              ].map(([value, label]) => (
                <div key={label} className="px-6 py-5">
                  <p className="font-display text-2xl font-extrabold text-ink-900">{value}</p>
                  <p className="mt-0.5 text-xs font-medium text-ink-600">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="fonctionnalites" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              Fonctionnalités
            </span>
            <h2 className="section-title mt-3">
              Tout ce qu’il faut pour réussir la récolte, au même endroit
            </h2>
            <p className="mt-4 text-ink-600">
              Pas de tableur compliqué, pas de calculs de dosage approximatifs. EaseTask applique les
              références agronomiques à vos chiffres.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }, index) => (
              <TiltCard
                key={title}
                className="card group animate-rise p-6"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <article>
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-ink-900">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{text}</p>
                </article>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="fonctionnement" className="scroll-mt-24 border-y border-sand-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                  Comment ça marche
                </span>
                <h2 className="section-title mt-3">Trois étapes, un dossier prêt à présenter</h2>
              </div>
              <p className="max-w-sm text-sm text-ink-600">
                Le moteur utilise les cycles, rendements et prix de référence des cultures
                d’Afrique de l’Ouest. Vous gardez la main sur chaque paramètre.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.title} className="relative rounded-3xl bg-sand-50 p-6 ring-1 ring-sand-200">
                  <span className="grid size-9 place-items-center rounded-full bg-ink-900 font-display text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-ink-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CROPS */}
        <section id="cultures" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                Cultures
              </span>
              <h2 className="section-title mt-3">Pensé pour les cultures de la région</h2>
            </div>
            <p className="max-w-md text-sm text-ink-600">
              Cycles, rendements et prix de référence ajustés par culture. Sélectionnez la vôtre,
              EaseTask fait le reste.
            </p>
          </div>

          <p className="mt-3 text-xs font-medium text-ink-600">
            Survolez la galerie : chaque culture est posée à une profondeur différente et la scène
            s’incline avec votre pointeur.
          </p>
          <div className="mt-8 px-5 pb-12">
            <PlantGallery crops={crops} />
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[2.25rem] bg-ink-900 px-6 py-14 text-center sm:px-12">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -left-20 top-0 size-72 rounded-full bg-brand-500/25 blur-3xl" />
              <div className="absolute -right-10 bottom-0 size-64 rounded-full bg-clay-500/20 blur-3xl" />
              <div className="absolute inset-0 grain opacity-20" />
            </div>
            <div className="relative mx-auto max-w-2xl">
              <span className="chip bg-white/10 text-brand-200">
                <Sprout className="size-3.5" />
                Votre prochaine campagne commence ici
              </span>
              <h2 className="mt-5 font-display text-3xl font-extrabold text-white sm:text-4xl">
                Ne semez plus sans savoir combien ça coûte.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-sand-200 sm:text-base">
                Créez votre compte, décrivez votre parcelle et téléchargez votre premier dossier de
                récolte en moins de trois minutes.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link to={startLink} className="btn-primary !px-6 !py-3.5 text-base">
                  Créer mon dossier gratuitement
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/connexion?demo=1"
                  className="btn !border !border-white/20 !bg-white/5 !px-6 !py-3.5 text-base text-white hover:!bg-white/10"
                >
                  Voir la démo
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 py-16 sm:grid-cols-3 sm:px-6">
          {[
            [BarChart3, 'Décisions chiffrées', 'Comparez coût, revenu et marge avant d’engager vos moyens.'],
            [FileSpreadsheet, 'Données réutilisables', 'Export CSV pour votre comptabilité ou votre coopérative.'],
            [CloudRain, 'Réalisme terrain', 'Doses, cycles et prix alignés sur les pratiques locales.'],
          ].map(([Icon, title, text]) => {
            const Component = Icon as typeof BarChart3
            return (
              <div key={title as string} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Component className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink-900">{title as string}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-600">{text as string}</p>
                </div>
              </div>
            )
          })}
        </section>
      </main>

      <Footer />
    </div>
  )
}
