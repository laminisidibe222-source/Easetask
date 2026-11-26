import { Link } from 'react-router-dom'
import { ArrowLeft, FileText, Sparkles, Sprout } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from './Logo'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Dossier prêt en quelques secondes',
    body: 'Calendrier cultural, semences, engrais, main-d’œuvre et budget : tout est calculé à partir de votre parcelle, pas de modèle vide à remplir.',
  },
  {
    icon: FileText,
    title: 'Un document à présenter',
    body: 'Le dossier sort en PDF pour la coopérative, la banque ou le technicien, et en CSV pour vos propres calculs.',
  },
]

/**
 * Split sign-in layout: a soft gradient panel with the product promise on the
 * left, a single white form card on the right. On phones the panel is dropped
 * and the card takes the full width.
 */
export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-sand-100 px-3 py-3 sm:px-6 sm:py-8">
      <div className="mx-auto grid max-w-[1180px] overflow-hidden rounded-[22px] border border-sand-200/70 bg-white shadow-lift sm:rounded-[26px] lg:min-h-[700px] lg:grid-cols-[1.06fr_1fr]">
        {/* ── Promise panel ─────────────────────────────────────── */}
        <aside className="relative hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-12">
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="absolute left-[-14%] top-[16%] size-[430px] rounded-full bg-brand-400/35 blur-[90px]" />
            <div className="absolute bottom-[-12%] left-[24%] size-[380px] rounded-full bg-clay-400/35 blur-[90px]" />
            <div className="absolute right-[-8%] top-[-10%] size-[300px] rounded-full bg-brand-200/50 blur-[80px]" />
            <div className="absolute inset-0 bg-gradient-to-br from-white/70 via-white/40 to-white/70" />
          </div>

          <div className="relative">
            <Logo />
          </div>

          <div className="relative mt-10 max-w-[26rem]">
            <h2 className="font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-tight text-ink-900">
              Planifiez la récolte.
              <span className="mt-1 block text-brand-700">Générez le dossier complet.</span>
            </h2>

            <div className="mt-9 space-y-7">
              {FEATURES.map(({ icon: Icon, title: featureTitle, body }) => (
                <div key={featureTitle} className="flex gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-[0_8px_20px_-8px_rgba(0,135,95,0.7)]">
                    <Icon className="size-[18px]" />
                  </span>
                  <div>
                    <p className="font-display text-[0.95rem] font-bold text-ink-900">{featureTitle}</p>
                    <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-600">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mt-10 flex items-center gap-2 text-[0.72rem] font-semibold text-ink-600">
            <Sprout className="size-4 text-brand-700" />
            Pensé pour les cultures d’Afrique de l’Ouest
          </div>
        </aside>

        {/* ── Form panel ────────────────────────────────────────── */}
        <main className="relative flex flex-col bg-sand-50/60 px-4 py-6 sm:px-10 sm:py-9">
          <div className="flex items-center justify-between gap-3">
            <div className="lg:hidden">
              <Logo />
            </div>
            <Link
              to="/"
              className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[0.8rem] font-semibold text-ink-600 transition hover:bg-white hover:text-ink-900"
            >
              <ArrowLeft className="size-4" />
              Accueil
            </Link>
          </div>

          <div className="flex flex-1 flex-col justify-center py-6">
            <div className="mx-auto w-full max-w-[420px] rounded-[20px] border border-sand-200 bg-white p-5 shadow-soft sm:p-8">
              <h1 className="text-center font-display text-[1.6rem] font-extrabold tracking-tight text-ink-900">
                {title}
              </h1>
              <p className="mx-auto mt-1.5 max-w-[19rem] text-center text-[0.82rem] leading-relaxed text-ink-600">
                {subtitle}
              </p>

              <div className="mt-6">{children}</div>

              <div className="mt-5 text-center text-[0.82rem] text-ink-600">{footer}</div>
            </div>

            <p className="mt-4 text-center text-[0.68rem] leading-relaxed text-ink-600/80">
              © {new Date().getFullYear()} EaseTask · Estimations indicatives, à valider avec votre
              technicien.
            </p>
          </div>
        </main>
      </div>
    </div>
  )
}
