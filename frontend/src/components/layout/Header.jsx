import { useState } from 'react'
import { Globe, Menu, ShoppingBag, X } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import Container from '../common/Container'
import { selectCartItemCount } from '../../features/cart/cartSlice'
import {
  logout,
  selectCurrentUser,
  selectIsAuthenticated,
} from '../../features/auth/authSlice'

function Header() {
  const cartItemCount = useSelector(selectCartItemCount)
  const user = useSelector(selectCurrentUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { t, i18n } = useTranslation()

  const currentLanguage = i18n.resolvedLanguage || 'bn'
  const isBangla = currentLanguage.startsWith('bn')
  const displayName = user?.first_name || user?.email || ''

  const navigationLinks = [
    { to: '/', label: t('navigation.home'), end: true },
    { to: '/products', label: t('navigation.products') },
    { to: '/categories', label: t('navigation.categories') },
    { to: '/cart', label: t('navigation.cart') },
    { to: '/orders', label: t('navigation.orders') },
    ...(!isAuthenticated
      ? [{ to: '/login', label: t('navigation.login') }]
      : []),
  ]

  const getLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-nexora-green text-white'
        : 'text-nexora-charcoal hover:bg-nexora-green/10 hover:text-nexora-green'
    }`

  const closeMenu = () => setIsMenuOpen(false)

  const handleLogout = () => {
    dispatch(logout())
    closeMenu()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-nexora-green/10 bg-white shadow-sm">
      <Container className="flex min-h-20 items-center justify-between gap-4">
        <Link
          to="/"
          onClick={closeMenu}
          className="shrink-0 text-2xl font-extrabold tracking-wider text-nexora-green"
          aria-label={t('navigation.brandHome')}
        >
          NEXORA<span className="text-nexora-gold">.</span>
        </Link>

        <nav
          aria-label={t('navigation.mainNavigation')}
          className="hidden items-center gap-1 md:flex"
        >
          {navigationLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={getLinkClass}
            >
              {item.to === '/cart' ? (
                <span className="flex items-center gap-2">
                  {item.label}
                  {cartItemCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-nexora-gold px-1 text-xs font-bold text-nexora-charcoal">
                      {cartItemCount > 99 ? '99+' : cartItemCount}
                    </span>
                  )}
                </span>
              ) : (
                item.label
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {isAuthenticated && (
            <div className="hidden items-center gap-2 lg:flex">
              <span className="max-w-36 truncate text-sm font-semibold text-nexora-green">
                {displayName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-nexora-green px-3 py-2 text-sm font-semibold text-nexora-green transition hover:bg-nexora-green hover:text-white"
              >
                {t('auth.logout')}
              </button>
            </div>
          )}

          <Globe size={19} className="hidden text-nexora-green sm:block" />

          <div className="flex items-center gap-1 text-xs font-semibold sm:text-sm">
            <button
              type="button"
              onClick={() => i18n.changeLanguage('bn')}
              aria-label={t('homepage.languageBangla')}
              aria-pressed={isBangla}
              className={`rounded-md px-2 py-2 transition sm:px-3 ${
                isBangla
                  ? 'bg-nexora-green text-white'
                  : 'text-nexora-green hover:bg-nexora-green/10'
              }`}
            >
              বাংলা
            </button>

            <button
              type="button"
              onClick={() => i18n.changeLanguage('en')}
              aria-label={t('homepage.languageEnglish')}
              aria-pressed={!isBangla}
              className={`rounded-md px-2 py-2 transition sm:px-3 ${
                !isBangla
                  ? 'bg-nexora-green text-white'
                  : 'text-nexora-green hover:bg-nexora-green/10'
              }`}
            >
              EN
            </button>
          </div>

          <Link
            to="/cart"
            aria-label={t('navigation.cart')}
            className="relative hidden rounded-lg p-2 text-nexora-green transition hover:bg-nexora-green/10 sm:block md:hidden"
          >
            <span className="relative inline-flex">
              <ShoppingBag size={21} />
              {cartItemCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-nexora-gold px-1 text-xs font-bold text-nexora-charcoal">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-label={
              isMenuOpen
                ? t('navigation.closeMenu')
                : t('navigation.menu')
            }
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="rounded-lg p-2 text-nexora-green transition hover:bg-nexora-green/10 md:hidden"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </Container>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label={t('navigation.mobileNavigation')}
          className="border-t border-nexora-green/10 bg-white px-6 py-4 md:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navigationLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={getLinkClass}
              >
                {item.to === '/cart' ? (
                  <span className="flex items-center justify-between gap-2">
                    <span>{item.label}</span>
                    {cartItemCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-nexora-gold px-1 text-xs font-bold text-nexora-charcoal">
                        {cartItemCount > 99 ? '99+' : cartItemCount}
                      </span>
                    )}
                  </span>
                ) : (
                  item.label
                )}
              </NavLink>
            ))}

            {isAuthenticated && (
              <div className="mt-2 border-t border-gray-100 pt-3">
                <p className="mb-2 truncate px-3 text-sm font-semibold text-nexora-green">
                  {displayName}
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  {t('auth.logout')}
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}

export default Header

