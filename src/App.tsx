import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Forgot } from './pages/Forgot'
import { Reset } from './pages/Reset'
import { Dashboard } from './pages/Dashboard'
import { NewPlan } from './pages/NewPlan'
import { PlanDetail } from './pages/PlanDetail'
import { NotFound } from './pages/NotFound'
import { CulturePage } from './pages/CulturePage'
import { CultureIndex } from './pages/CultureIndex'
import { CropGuide } from './pages/CropGuide'
import { GuidesIndex } from './pages/GuidesIndex'
import { ProtectedRoute } from './components/ProtectedRoute'
import { GuestRoute } from './components/AuthGates'
import { MobileTabBar } from './components/app/MobileTabBar'

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return null
}

const SITE = 'https://easetask.vercel.app'
const TITLES: Record<string, { title: string; description: string }> = {
  '/': {
    title: "EaseTask — dossier de récolte, budget et calendrier pour les cultures d'Afrique de l'Ouest",
    description:
      "EaseTask génère le dossier complet d'une parcelle : calendrier cultural, intrants, main-d'œuvre, budget en FCFA, marge estimée, PDF et CSV. 20 cultures, pensé pour l'Afrique de l'Ouest.",
  },
  '/connexion': {
    title: 'Connexion — EaseTask',
    description: 'Accédez à vos dossiers de récolte, budgets et calendriers culturaux EaseTask.',
  },
  '/inscription': {
    title: 'Créer un compte gratuit — EaseTask',
    description:
      "Créez votre compte EaseTask et générez votre premier dossier de recolte gratuitement : calendrier, intrants, budget FCFA et marge.",
  },
}

/** Keeps the document title, description, canonical and robots tag in step with the route. */
function PageMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const isPrivate = pathname.startsWith('/app')
    const meta = TITLES[pathname] ?? TITLES['/']

    document.title = isPrivate ? 'EaseTask — mon espace' : meta.title

    const setTag = (selector: string, attrs: Record<string, string>) => {
      let el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector)
      if (!el) {
        el = document.createElement(selector.startsWith('link') ? 'link' : 'meta')
        document.head.appendChild(el)
      }
      Object.entries(attrs).forEach(([key, value]) => el!.setAttribute(key, value))
    }

    setTag('meta[name="robots"]', {
      name: 'robots',
      content: isPrivate ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    })
    setTag('meta[name="description"]', {
      name: 'description',
      content: isPrivate ? 'Espace personnel EaseTask.' : meta.description,
    })
    setTag('link[rel="canonical"]', {
      rel: 'canonical',
      href: isPrivate ? `${SITE}/` : `${SITE}${pathname === '/' ? '/' : pathname}`,
    })
    setTag('meta[property="og:title"]', { property: 'og:title', content: isPrivate ? 'EaseTask' : meta.title })
    setTag('meta[property="og:description"]', {
      property: 'og:description',
      content: isPrivate ? 'EaseTask' : meta.description,
    })
    setTag('meta[property="og:url"]', {
      property: 'og:url',
      content: `${SITE}${pathname === '/' ? '/' : pathname}`,
    })
  }, [pathname])

  return null
}

/**
 * La barre ne doit apparaître que dans l'espace connecté. Elle est montée ici,
 * hors des routes, pour rester en place d'une page à l'autre.
 */
function AccountTabBar() {
  const { pathname } = useLocation()
  if (!pathname.startsWith('/app')) return null
  return <MobileTabBar />
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <PageMeta />
      {/* Barre d'onglets mobile — montée une seule fois pour tout l'espace
          connecté, afin qu'elle ne disparaisse jamais pendant une navigation. */}
      <AccountTabBar />
      <Routes>
        <Route
          path="/"
          element={
            <GuestRoute>
              <Landing />
            </GuestRoute>
          }
        />
        <Route
          path="/connexion"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/inscription"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route path="/mot-de-passe-oublie" element={<Forgot />} />
        <Route path="/update-password" element={<Reset />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/nouveau"
          element={
            <ProtectedRoute>
              <NewPlan />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/parcelles/:id"
          element={
            <ProtectedRoute>
              <PlanDetail />
            </ProtectedRoute>
          }
        />
        <Route path="/cultures" element={<CultureIndex />} />
        <Route path="/cultures/:key" element={<CulturePage />} />
        <Route path="/guides" element={<GuidesIndex />} />
        <Route path="/guides/:key" element={<CropGuide />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
