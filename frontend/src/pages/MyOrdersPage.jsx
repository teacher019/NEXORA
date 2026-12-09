import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { getOrders as getLocalOrders } from '../utils/orderStorage'
import { getOrders as getBackendOrders } from '../services/orderService'

function MyOrdersPage() {
  const { t, i18n } = useTranslation()
  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated,
  )
  const accessToken = useSelector((state) => state.auth.accessToken)

  const [backendOrders, setBackendOrders] = useState([])
  const [request, setRequest] = useState({
    loading: isAuthenticated,
    error: false,
  })

  const language = i18n.resolvedLanguage || 'bn'

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return
    }

    let isMounted = true

    const fetchOrders = async () => {
      try {
        const data = await getBackendOrders(accessToken)
        const orders = Array.isArray(data) ? data : data.results || []

        if (isMounted) {
          setBackendOrders(
            orders.map((order) => ({
              ...order,
              id: order.order_number,
              createdAt: order.created_at,
            })),
          )
          setRequest({ loading: false, error: false })
        }
      } catch {
        if (isMounted) {
          setRequest({ loading: false, error: true })
        }
      }
    }

    fetchOrders()

    return () => {
      isMounted = false
    }
  }, [isAuthenticated, accessToken])

  const orders = isAuthenticated ? backendOrders : getLocalOrders()

  const formatPrice = (price) =>
    new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-BD').format(
      Number(price) || 0,
    )

  const formatDate = (date) =>
    new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-BD', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(date))

  const getStatusLabel = (status) => {
    const statusKey = status === 'pending' ? 'pending' : status
    return t(`myOrders.statuses.${statusKey}`, { defaultValue: status })
  }

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-nexora-charcoal">
            {t('myOrders.title')}
          </h1>
          <p className="mt-2 text-gray-600">
            {t('myOrders.description')}
          </p>
        </div>

        {request.loading && isAuthenticated ? (
          <p className="py-8 text-center text-gray-600 dark:text-gray-400">
            {t('myOrders.loading', {
              defaultValue:
                language === 'bn'
                  ? 'অর্ডার লোড হচ্ছে...'
                  : 'Loading orders...',
            })}
          </p>
        ) : request.error && isAuthenticated ? (
          <p className="py-8 text-center text-red-600">
            {t('myOrders.loadError', {
              defaultValue:
                language === 'bn'
                  ? 'অর্ডার লোড করা যায়নি। আবার চেষ্টা করুন।'
                  : 'Could not load orders. Please try again.',
            })}
          </p>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {t('myOrders.empty')}
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              {t('myOrders.emptyDescription')}
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700"
            >
              {t('myOrders.continueShopping')}
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t('myOrders.orderId')}
                    </p>
                    <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                      {order.id}
                    </p>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      {t('myOrders.orderDate')}: {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-5">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {t('myOrders.status')}
                      </p>
                      <span className="mt-1 inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        {getStatusLabel(order.status)}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {t('myOrders.total')}
                      </p>
                      <p className="mt-1 font-bold text-gray-900 dark:text-white">
                        ৳{formatPrice(order.subtotal)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-3 border-t border-gray-200 pt-4 dark:border-gray-700 sm:flex-row sm:items-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.items?.length || 0} {t('myOrders.items')}
                  </p>

                  <Link
                    to={`/order-confirmation/${order.id}`}
                    className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    {t('myOrders.viewDetails')}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default MyOrdersPage
