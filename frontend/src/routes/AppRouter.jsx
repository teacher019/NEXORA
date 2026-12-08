import { Link, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import MainLayout from '../components/layout/MainLayout'
import AdminLayout from '../components/admin/AdminLayout'
import HomePage from '../pages/HomePage'
import ProductsPage from '../pages/ProductsPage'
import ProductDetailsPage from '../pages/ProductDetailsPage'
import CartPage from '../pages/CartPage'
import CheckoutPage from '../pages/CheckoutPage'
import OrderConfirmationPage from '../pages/OrderConfirmationPage'
import MyOrdersPage from '../pages/MyOrdersPage'
import AdminPage from '../pages/AdminPage'
import AdminProductsPage from '../pages/admin/AdminProductsPage'
import AdminInventoryPage from '../pages/admin/AdminInventoryPage'
import AdminBannersPage from '../pages/admin/AdminBannersPage'
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ProtectedRoute from './ProtectedRoute'
import CustomerCategoriesPage from '../pages/CustomerCategoriesPage'


function PlaceholderPage({ titleKey }) {
  const { t } = useTranslation()

  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold text-nexora-green">
        {t(`placeholderPage.${titleKey}`)}
      </h1>

      <p className="mt-3 text-gray-600">
        {t('placeholderPage.underDevelopment')}
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-nexora-green px-6 py-3 font-semibold text-white"
      >
        {t('placeholderPage.backToHome')}
      </Link>
    </section>
  )
}

function AdminOverviewPage() {
  const { t } = useTranslation()

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold text-nexora-charcoal">
        {t('adminDashboard.welcome')}
      </h1>

      <p className="text-gray-600">
        {t('adminDashboard.description')}
      </p>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          {t('adminDashboard.comingSoon')}
        </p>
      </div>
    </section>
  )
}

function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />

        <Route
          path="/products/:id"
          element={<ProductDetailsPage />}
        />
        <Route
          path="categories"
          element={<CustomerCategoriesPage />}
        />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />

        <Route
          path="/order-confirmation/:orderId"
          element={<OrderConfirmationPage />}
        />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="*"
          element={<PlaceholderPage titleKey="notFoundTitle" />}
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="orders" element={<AdminPage />} />

          <Route
            path="products"
            element={<AdminProductsPage />}
          />
          <Route
            path="categories"
            element={<AdminCategoriesPage />}
          />
          <Route
            path="customers"
            element={<PlaceholderPage titleKey="customersTitle" />}
          />
          <Route
            path="inventory"
            element={<AdminInventoryPage />}
          />
          <Route
            path="banners"
            element={<AdminBannersPage />}
          />
          <Route
            path="reports"
            element={<PlaceholderPage titleKey="reportsTitle" />}
          />
          <Route
            path="settings"
            element={<PlaceholderPage titleKey="settingsTitle" />}
          />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRouter
