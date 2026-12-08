import { Menu, LogOut, UserCircle, Globe } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  logout,
  selectCurrentUser,
} from '../../features/auth/authSlice'

function AdminHeader({ onMenuClick }) {
  const dispatch = useDispatch()
  const { t, i18n } = useTranslation()
  const user = useSelector(selectCurrentUser)

  const currentLanguage = i18n.language.startsWith('en') ? 'en' : 'bn'

  const handleLanguageChange = (language) => {
    i18n.changeLanguage(language)
  }

  const handleLogout = () => {
    dispatch(logout())
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-nexora-charcoal sm:text-xl">
            {t('adminDashboard.title')}
          </h2>
          <p className="hidden text-xs text-gray-500 sm:block">
            {t('adminDashboard.description')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-1">
          <Globe size={16} className="mx-1 text-gray-500" />

          <button
            type="button"
            onClick={() => handleLanguageChange('bn')}
            aria-pressed={currentLanguage === 'bn'}
            className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
              currentLanguage === 'bn'
                ? 'bg-nexora-green text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            বাংলা
          </button>

          <button
            type="button"
            onClick={() => handleLanguageChange('en')}
            aria-pressed={currentLanguage === 'en'}
            className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
              currentLanguage === 'en'
                ? 'bg-nexora-green text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            EN
          </button>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <UserCircle size={22} className="text-nexora-green" />
          <div className="max-w-40">
            <p className="truncate text-sm font-semibold text-gray-800">
              {user?.first_name || user?.email || 'Admin'}
            </p>
            <p className="text-xs text-gray-500">Administrator</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">
            {t('auth.logout')}
          </span>
        </button>
      </div>
    </header>
  )
}

export default AdminHeader
