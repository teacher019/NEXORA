import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { getOrderById as getLocalOrderById } from '../utils/orderStorage'
import { getOrderByNumber } from '../services/orderService'
import { getProductById } from '../services/productService'

function formatPrice(price, language) {
  const locale = language === 'bn' ? 'bn-BD' : 'en-BD'

  return new Intl.NumberFormat(locale).format(Number(price) || 0)
}

function OrderConfirmationPage() {
  const { orderId } = useParams()
  const { t, i18n } = useTranslation()
  const language = i18n.resolvedLanguage || 'bn'

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated,
  )

  const localOrder = getLocalOrderById(orderId)

  const [backendOrder, setBackendOrder] = useState(null)
  const [loading, setLoading] = useState(isAuthenticated)

  useEffect(() => {
    if (!isAuthenticated) {
      return
    }

    let isMounted = true

    const fetchOrder = async () => {
      try {
        const data = await getOrderByNumber(orderId)
        const savedItems = getLocalOrderById(orderId)?.items || []
        const items = await Promise.all(
          (data.items || []).map(async (item) => {
            const localItem = savedItems.find(
              (savedItem) =>
                String(savedItem.id) === String(item.product),
            )

            let image = localItem?.image || ''

            try {
              const product = await getProductById(item.product)
              image = product.image || image
            } catch {
              // Keep the locally saved image if product lookup fails.
            }

            return {
              id: item.id,
              name: item.product_name,
              image,
              price: Number(item.unit_price),
              quantity: item.quantity,
            }
          }),
        )

        const mappedOrder = {
          id: data.order_number,
          createdAt: data.created_at,
          status: data.status,
          customer: {
            fullName: data.full_name,
            phone: data.phone,
            email: data.email,
          },
          shippingAddress: {
            address: data.address,
            city: data.city,
            postalCode: data.postal_code,
          },
          items,
          subtotal: Number(data.subtotal),
          paymentMethod: data.payment_method,
        }

        if (isMounted) {
          setBackendOrder(mappedOrder)
          setLoading(false)
        }
      } catch {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchOrder()

    return () => {
      isMounted = false
    }
  }, [orderId, isAuthenticated])

  const order =
    isAuthenticated && backendOrder?.id === orderId
      ? backendOrder
      : localOrder

  if (loading && !order) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          {language === 'bn' ? 'অর্ডার লোড হচ্ছে...' : 'Loading order...'}
        </p>
      </main>
    )
  }

  if (!order) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-nexora-charcoal">
          {t('orderConfirmation.notFound')}
        </h1>

        <Link
          to="/products"
          className="mt-6 rounded-xl bg-nexora-green px-6 py-3 font-semibold text-white transition hover:bg-nexora-green/90"
        >
          {t('orderConfirmation.continueShopping')}
        </Link>
      </main>
    )
  }

  const orderDate = new Intl.DateTimeFormat(
    language === 'bn' ? 'bn-BD' : 'en-BD',
    {
      dateStyle: 'long',
      timeStyle: 'short',
    },
  ).format(new Date(order.createdAt))

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
          ✓
        </div>

        <div className="mt-5 text-center">
          <h1 className="text-2xl font-bold text-nexora-charcoal sm:text-3xl">
            {t('orderConfirmation.title')}
          </h1>

          <p className="mt-3 text-gray-600">
            {t('orderConfirmation.message')}
          </p>
        </div>

        <div className="mt-8 rounded-xl bg-gray-50 p-5">
          <div className="flex flex-wrap justify-between gap-3">
            <span className="font-medium text-gray-600">
              {t('orderConfirmation.orderId')}
            </span>

            <span className="font-bold text-nexora-green">
              {order.id}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap justify-between gap-3">
            <span className="font-medium text-gray-600">
              {t('orderConfirmation.orderDate')}
            </span>

            <span className="text-sm text-gray-700">
              {orderDate}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap justify-between gap-3">
            <span className="font-medium text-gray-600">
              {t('orderConfirmation.status')}
            </span>

            <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold text-yellow-800">
              {t(`myOrders.statuses.${order.status || 'pending'}`, {
                defaultValue: order.status || 'pending',
              })}
            </span>
          </div>
        </div>

        <section className="mt-8 rounded-xl border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold text-nexora-charcoal">
            {t('orderConfirmation.trackingTitle')}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {t('orderConfirmation.trackingDescription')}
          </p>

          {order.status === 'cancelled' ? (
            <p className="mt-5 rounded-lg bg-red-50 p-4 font-medium text-red-700">
              {t('orderConfirmation.cancelledMessage')}
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {['pending', 'processing', 'shipped', 'delivered'].map(
                (step, index) => {
                  const statuses = [
                    'pending',
                    'processing',
                    'shipped',
                    'delivered',
                  ]

                  const currentIndex = statuses.indexOf(
                    order.status || 'pending',
                  )

                  const isCompleted = index <= currentIndex

                  return (
                    <div key={step} className="flex items-start gap-4">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${
                          isCompleted
                            ? 'bg-nexora-green text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {isCompleted ? '✓' : index + 1}
                      </div>

                      <div className="flex-1 border-b border-gray-100 pb-4">
                        <p
                          className={`font-semibold ${
                            isCompleted
                              ? 'text-nexora-green'
                              : 'text-gray-400'
                          }`}
                        >
                          {t(`myOrders.statuses.${step}`)}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {t(`orderConfirmation.steps.${step}`)}
                        </p>
                      </div>
                    </div>
                  )
                },
              )}
            </div>
          )}
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-nexora-charcoal">
            {t('orderConfirmation.customerDetails')}
          </h2>

          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <p>
              <strong>{t('orderConfirmation.name')}:</strong>{' '}
              {order.customer.fullName}
            </p>

            <p>
              <strong>{t('orderConfirmation.phone')}:</strong>{' '}
              {order.customer.phone}
            </p>

            {order.customer.email && (
              <p>
                <strong>{t('orderConfirmation.email')}:</strong>{' '}
                {order.customer.email}
              </p>
            )}

            <p>
              <strong>{t('orderConfirmation.address')}:</strong>{' '}
              {order.shippingAddress.address}, {order.shippingAddress.city}
              {order.shippingAddress.postalCode
                ? ` - ${order.shippingAddress.postalCode}`
                : ''}
            </p>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-nexora-charcoal">
            {t('orderConfirmation.orderedItems')}
          </h2>

          <div className="mt-4 divide-y divide-gray-200">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-lg bg-gray-100 object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400"
                      aria-label={item.name}
                    >
                      NEXORA
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="font-semibold text-nexora-charcoal">
                      {item.name}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      ৳{formatPrice(item.price, language)} × {item.quantity}
                    </p>
                  </div>
                </div>

                <p className="shrink-0 font-semibold text-nexora-charcoal">
                  ৳{formatPrice(item.price * item.quantity, language)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-6 flex justify-between border-t border-gray-200 pt-5 text-lg font-bold">
          <span>{t('orderConfirmation.total')}</span>

          <span className="text-nexora-green">
            ৳{formatPrice(order.subtotal, language)}
          </span>
        </div>

        <div className="mt-8 rounded-xl border border-gray-200 p-4">
          <p className="font-semibold text-nexora-charcoal">
            {t('orderConfirmation.paymentMethod')}
          </p>

          <p className="mt-1 text-sm text-gray-600">
            {t('orderConfirmation.cashOnDelivery')}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/products"
            className="flex-1 rounded-xl bg-nexora-green px-6 py-3 text-center font-semibold text-white transition hover:bg-nexora-green/90"
          >
            {t('orderConfirmation.continueShopping')}
          </Link>

          <Link
            to="/"
            className="flex-1 rounded-xl border border-gray-300 px-6 py-3 text-center font-semibold text-nexora-charcoal transition hover:bg-gray-50"
          >
            {t('orderConfirmation.backToHome')}
          </Link>
        </div>
      </section>
    </main>
  )
}

export default OrderConfirmationPage
