import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import { useAuth } from '../context/AuthContext'

export function Footer() {
  const { user } = useAuth()

  return (
    <footer className="mt-24 border-t border-sand-200 bg-white">
      <div
        className={`mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 ${
          user ? 'md:grid-cols-[1.6fr_1fr]' : 'md:grid-cols-[1.4fr_1fr_1fr]'
        }`}
      >
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-600">
            EaseTask transforme les informations de votre exploitation en un dossier de récolte
            complet : calendrier, besoins, budget et checklist prêts à partager.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
            Conçu pour les producteurs d’Afrique de l’Ouest
          </p>
        </div>

        {!user && (
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-600">Produit</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
            <li>
              <Link to="/#fonctionnalites" className="hover:text-brand-700">
                Fonctionnalités
              </Link>
            </li>
            <li>
              <Link to="/#fonctionnement" className="hover:text-brand-700">
                Comment ça marche
              </Link>
            </li>
            <li>
              <Link to="/#cultures" className="hover:text-brand-700">
                Cultures couvertes
              </Link>
            </li>
            <li>
              <Link to="/guides" className="hover:text-brand-700">
                Guides de culture
              </Link>
            </li>
          </ul>
        </div>
        )}

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-600">Compte</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
            {user ? (
              <>
                <li>
                  <Link to="/app" className="hover:text-brand-700">
                    Mes dossiers
                  </Link>
                </li>
                <li>
                  <Link to="/app/nouveau" className="hover:text-brand-700">
                    Nouveau dossier
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/inscription" className="hover:text-brand-700">
                    Créer un compte
                  </Link>
                </li>
                <li>
                  <Link to="/connexion" className="hover:text-brand-700">
                    Se connecter
                  </Link>
                </li>
                <li>
                  <Link to="/connexion?demo=1" className="hover:text-brand-700">
                    Explorer la démo
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-sand-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-ink-600 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} EaseTask. Tous droits réservés.</p>
          <p>Estimations indicatives — validez toujours avec votre technicien agricole.</p>
        </div>
      </div>
    </footer>
  )
}
