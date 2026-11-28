
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { ShoppingBag, Plus, Minus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  selectCartItems,
  selectCartItemCount,
  selectCartSubtotal,
  updateQuantity,
  removeFromCart,
  clearCart,
} from '../features/cart/cartSlice'

function formatPrice(price, language) {
  const locale = language === 'bn' ? 'bn-BD' : 'en-BD'

  return new Intl.NumberFormat(locale).format(price)
}

function CartPage() {
  const { t, i18n } = useTranslation()
  const currentLanguage = i18n.resolvedLanguage || 'bn'
  const dispatch = useDispatch()

  const items = useSelector(selectCartItems)
  const itemCount = useSelector(selectCartItemCount)
  const subtotal = useSelector(selectCartSubtotal)

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-nexora-charcoal">
            {t('cartPage.title', { defaultValue: 'Shopping Cart' })}
          </h1>
          <p className="mt-2 text-gray-500">
            {itemCount} {t('cartPage.items', { defaultValue: 'items' })}
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch(clearCart())}
            className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
            {t('cartPage.clearCart', { defaultValue: 'Clear Cart' })}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 text-center">
          <ShoppingBag size={48} className="text-gray-400" />

          <h2 className="mt-4 text-xl font-semibold text-nexora-charcoal">
            {t('cartPage.empty', { defaultValue: 'Your cart is empty' })}
          </h2>

          <Link
            to="/products"
            className="mt-6 rounded-xl bg-nexora-green px-6 py-3 font-semibold text-white"
          >
            {t('cartPage.shopNow', { defaultValue: 'Continue Shopping' })}
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <section className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-28 w-full rounded-xl object-cover sm:w-28"
                />

                <div className="flex-1">
                  <h2 className="font-semibold text-nexora-charcoal">
                    {item.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {item.category}
                  </p>

                  <p className="mt-2 font-bold text-nexora-green">
                    ৳{formatPrice(item.price, currentLanguage)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-1">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: item.id,
                            quantity: item.quantity - 1,
                          }),
                        )
                      }
                      aria-label={t('cartPage.decrease', {
                        defaultValue: 'Decrease quantity',
                      })}
                      className="rounded-md p-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-6 text-center font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        dispatch(
                          updateQuantity({
                            id: item.id,
                            quantity: item.quantity + 1,
                          }),
                        )
                      }
                      aria-label={t('cartPage.increase', {
                        defaultValue: 'Increase quantity',
                      })}
                      className="rounded-md p-2 transition hover:bg-gray-100"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.id))}
                    aria-label={t('cartPage.remove', {
                      defaultValue: 'Remove product',
                    })}
                    className="flex items-center gap-1 rounded-lg p-2 text-sm font-medium text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                    {t('cartPage.remove', { defaultValue: 'Remove' })}
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-xl font-bold text-nexora-charcoal">
              {t('cartPage.summary', { defaultValue: 'Order Summary' })}
            </h2>

            <div className="mt-6 flex justify-between border-b border-gray-200 pb-4">
              <span className="text-gray-600">
                {t('cartPage.subtotal', { defaultValue: 'Subtotal' })}
              </span>

              <span className="font-bold">
                ৳{formatPrice(subtotal, currentLanguage)}
              </span>
            </div>

            <div className="mt-4 flex justify-between text-lg font-bold">
              <span>
                {t('cartPage.total', { defaultValue: 'Total' })}
              </span>

              <span className="text-nexora-green">
                ৳{formatPrice(subtotal, currentLanguage)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="mt-6 block w-full rounded-xl bg-nexora-green px-5 py-3 text-center font-semibold text-white transition hover:bg-nexora-green/90"
            >
              {t('cartPage.checkout', {
                defaultValue: 'Proceed to Checkout',
              })}
            </Link>

            <Link
              to="/products"
              className="mt-4 block text-center text-sm font-semibold text-nexora-green hover:underline"
            >
              {t('cartPage.continueShopping', {
                defaultValue: 'Continue Shopping',
              })}
            </Link>
          </aside>
        </div>
      )}
    </main>
  )
}

export default CartPage
