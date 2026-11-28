import { Link, Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import MainLayout from '../components/layout/MainLayout'
import HomePage from '../pages/HomePage'
import ProductsPage from '../pages/ProductsPage'
import ProductDetailsPage from '../pages/ProductDetailsPage'
import CartPage from '../pages/CartPage'
import CheckoutPage from '../pages/CheckoutPage'
import OrderConfirmationPage from '../pages/OrderConfirmationPage'
import MyOrdersPage from '../pages/MyOrdersPage'
import AdminPage from '../pages/AdminPage'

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
          path="/categories"
          element={<PlaceholderPage titleKey="categoriesTitle" />}
        />

        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />

        <Route
          path="/order-confirmation/:orderId"
          element={<OrderConfirmationPage />}
        />

        <Route
          path="/login"
          element={<PlaceholderPage titleKey="loginTitle" />}
        />

        <Route path="/admin" element={<AdminPage />} />

        <Route
          path="*"
          element={<PlaceholderPage titleKey="notFoundTitle" />}
        />
      </Route>
    </Routes>
  )
}

export default AppRouter
