import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  selectCartItems,
  selectCartSubtotal,
  clearCart,
} from '../features/cart/cartSlice'
import { saveOrder } from '../utils/orderStorage'
import { createOrder } from '../services/orderService'

function formatPrice(price, language) {
  const locale = language === 'bn' ? 'bn-BD' : 'en-BD'
  return new Intl.NumberFormat(locale).format(price)
}

function CheckoutPage() {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const language = i18n.resolvedLanguage || 'bn'

  const items = useSelector(selectCartItems)
  const subtotal = useSelector(selectCartSubtotal)

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'cod',
  })

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
  }


  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) return

    const newErrors = {}

    if (!formData.fullName.trim()) {
      newErrors.fullName = t('checkoutPage.required')
    }

    if (!/^[0-9+\-\s]{7,20}$/.test(formData.phone.trim())) {
      newErrors.phone = t('checkoutPage.invalidPhone')
    }

    if (!formData.address.trim()) {
      newErrors.address = t('checkoutPage.required')
    }

    if (!formData.city.trim()) {
      newErrors.city = t('checkoutPage.required')
    }

    if (
      formData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = t('checkoutPage.invalidEmail')
    }

    setErrors(newErrors)
    setSubmitError('')

    if (Object.keys(newErrors).length > 0 || items.length === 0) {
      return
    }

    setIsSubmitting(true)

    try {
      const orderData = {
        full_name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        postal_code: formData.postalCode.trim(),
        payment_method: formData.paymentMethod,
        items: items.map((item) => ({
          product: item.id,
          quantity: item.quantity,
        })),
      }

      // Create the order in the backend database.
      const apiOrder = await createOrder(orderData)

      // Match backend order items with the original cart items.
      const localOrder = {
        id: apiOrder.order_number,
        createdAt: apiOrder.created_at,

        customer: {
          fullName: apiOrder.full_name,
          phone: apiOrder.phone,
          email: apiOrder.email,
        },

        shippingAddress: {
          address: apiOrder.address,
          city: apiOrder.city,
          postalCode: apiOrder.postal_code,
        },

        items: apiOrder.items.map((orderItem) => {
          const cartItem = items.find(
            (item) => String(item.id) === String(orderItem.product),
          )

          return {
            id: orderItem.product,
            name: orderItem.product_name,
            category: cartItem?.category || '',
            price: Number(orderItem.unit_price),
            originalPrice: cartItem?.originalPrice || orderItem.unit_price,
            image: cartItem?.image || '',
            quantity: orderItem.quantity,
          }
        }),

        subtotal: Number(apiOrder.subtotal),
        paymentMethod: apiOrder.payment_method,
        status: apiOrder.status,
      }

      const saved = saveOrder(localOrder)

      if (!saved) {
        setSubmitError(
          'Your order was created, but its confirmation could not be saved locally. Please contact support with your order number: ' +
            apiOrder.order_number,
        )
        return
      }

      dispatch(clearCart())

      navigate(`/order-confirmation/${apiOrder.order_number}`)
    } catch (error) {
      console.error('Order creation failed:', error)

      const responseData = error.response?.data
      const errorMessage =
        responseData?.detail ||
        responseData?.items?.[0] ||
        responseData?.non_field_errors?.[0] ||
        'Unable to place your order. Please check your information and try again.'

      setSubmitError(
        typeof errorMessage === 'string'
          ? errorMessage
          : 'Unable to place your order. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }


  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-4xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-nexora-charcoal">
          {t('checkoutPage.emptyCart')}
        </h1>

        <Link
          to="/products"
          className="mt-6 rounded-xl bg-nexora-green px-6 py-3 font-semibold text-white"
        >
          {t('checkoutPage.shopNow')}
        </Link>
      </main>
    )
  }

  const inputClass =
    'mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/20'

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-nexora-charcoal">
        {t('checkoutPage.title')}
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-2"
        >
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {submitError}
            </div>
          )}
          <section>
            <h2 className="mb-5 text-xl font-bold text-nexora-charcoal">
              {t('checkoutPage.customerInfo')}
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="font-medium">
                  {t('checkoutPage.fullName')} *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={inputClass}
                />
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="font-medium">
                  {t('checkoutPage.phone')} *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="font-medium">
                  {t('checkoutPage.email')}
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-5 text-xl font-bold text-nexora-charcoal">
              {t('checkoutPage.deliveryInfo')}
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="address" className="font-medium">
                  {t('checkoutPage.address')} *
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                  className={inputClass}
                />
                {errors.address && (
                  <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                )}
              </div>

              <div>
                <label htmlFor="city" className="font-medium">
                  {t('checkoutPage.city')} *
                </label>
                <input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className={inputClass}
                />
                {errors.city && (
                  <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                )}
              </div>

              <div>
                <label htmlFor="postalCode" className="font-medium">
                  {t('checkoutPage.postalCode')}
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold text-nexora-charcoal">
              {t('checkoutPage.paymentMethod')}
            </h2>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={formData.paymentMethod === 'cod'}
                onChange={handleChange}
              />
              <span className="font-medium">
                {t('checkoutPage.cashOnDelivery')}
              </span>
            </label>
          </section>

         
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-nexora-green px-6 py-3 font-semibold text-white transition hover:bg-nexora-green/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'Placing Order...'
              : t('checkoutPage.placeOrder')}
          </button>

        </form>

        <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-xl font-bold text-nexora-charcoal">
            {t('checkoutPage.orderSummary')}
          </h2>

          <div className="mt-5 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3 text-sm">
                <span className="text-gray-600">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-semibold">
                  ৳{formatPrice(item.price * item.quantity, language)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-between border-t border-gray-200 pt-4 font-bold">
            <span>{t('checkoutPage.total')}</span>
            <span className="text-nexora-green">
              ৳{formatPrice(subtotal, language)}
            </span>
          </div>

          <Link
            to="/cart"
            className="mt-5 block text-center text-sm font-semibold text-nexora-green hover:underline"
          >
            {t('checkoutPage.backToCart')}
          </Link>
        </aside>
      </div>
    </main>
  )
}

export default CheckoutPage
