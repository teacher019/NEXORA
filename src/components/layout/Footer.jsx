import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import Container from '../common/Container'
const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  const { t } = useTranslation()

  const exploreLinks = [
    { to: '/', label: t('navigation.home') },
    { to: '/products', label: t('navigation.products') },
    { to: '/categories', label: t('navigation.categories') },
  ]

  const accountLinks = [
    { to: '/cart', label: t('navigation.cart') },
    { to: '/login', label: t('navigation.login') },
  ]

  return (
    <footer className="bg-nexora-green text-white">
      <Container className="py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">

          {/* Brand Section */}
          <div>
            <Link
              to="/"
              className="inline-block text-3xl font-extrabold tracking-wider"
              aria-label={t('navigation.brandHome')}
            >
              NEXORA<span className="text-nexora-gold">.</span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-7 text-white/75">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Explore Links */}
          <div>
            <h3 className="mb-5 text-base font-bold text-nexora-gold">
              {t('footer.explore')}
            </h3>

            <ul className="space-y-3">
              {exploreLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 text-sm text-white/75 transition hover:text-nexora-gold"
                  >
                    <ArrowRight size={14} />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h3 className="mb-5 text-base font-bold text-nexora-gold">
              {t('footer.account')}
            </h3>

            <ul className="space-y-3">
              {accountLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 text-sm text-white/75 transition hover:text-nexora-gold"
                  >
                    <ArrowRight size={14} />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Copyright Section */}
        <div className="mt-12 border-t border-white/15 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
            <p className="text-xs text-white/65">
              © {CURRENT_YEAR} NEXORA. {t('footer.rights')}
            </p>

            <p className="text-xs font-medium text-nexora-gold">
              {t('footer.managedBy')}
            </p>
          </div>
        </div>
      </Container>
    </footer>
  )
}

export default Footer
