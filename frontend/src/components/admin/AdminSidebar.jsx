import {
  BarChart3,
  Boxes,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react'
import { NavLink, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const navigationItems = [
  { key: 'overview', path: '/admin', icon: LayoutDashboard, end: true },
  { key: 'orders', path: '/admin/orders', icon: ClipboardList },
  { key: 'products', path: '/admin/products', icon: Package },
  { key: 'categories', path: '/admin/categories', icon: FolderTree },
  { key: 'customers', path: '/admin/customers', icon: Users },
  { key: 'inventory', path: '/admin/inventory', icon: Boxes },
  { key: 'banners', path: '/admin/banners', icon: ShoppingBag },
  { key: 'reports', path: '/admin/reports', icon: BarChart3 },
  { key: 'settings', path: '/admin/settings', icon: Settings },
]

function AdminSidebar({ isOpen, onClose }) {
  const { t } = useTranslation()

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-nexora-green text-white">
              <ShoppingBag size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide text-nexora-green">
                NEXORA
              </h1>
              <p className="text-xs text-gray-500">Administration</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {t('adminDashboard.manageStore')}
          </p>

          {navigationItems.map(({ key, path, icon: Icon, end }) => (
            <NavLink
              key={key}
              to={path}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-nexora-green text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-nexora-green'
                }`
              }
            >
              <Icon size={19} />
              <span>{t(`adminDashboard.${key}`)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-nexora-green"
          >
            <ShoppingBag size={19} />
            {t('adminDashboard.backToStore')}
          </Link>
        </div>
      </aside>
    </>
  )
}

export default AdminSidebar
