import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { addToCart } from '../../features/cart/cartSlice'

function formatPrice(price) {
  return new Intl.NumberFormat('en-BD').format(Number(price) || 0)
}

const badgeTranslationKeys = {
  'Best Seller': 'badgeBestSeller',
  Popular: 'badgePopular',
  Sale: 'badgeSale',
  New: 'badgeNew',
}

function ProductCard({ product }) {
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()

  const isBangla = (
    i18n.resolvedLanguage || i18n.language
  ).startsWith('bn')

  const productName = product.nameBn || product.nameEn
    ? isBangla
      ? product.nameBn || product.nameEn || product.name
      : product.nameEn || product.nameBn || product.name
    : t(`productsPage.productNames.${product.id}`, {
        defaultValue: product.name,
      })

  const productCategory = product.categoryNameBn || product.categoryNameEn
    ? isBangla
      ? product.categoryNameBn || product.categoryNameEn
      : product.categoryNameEn || product.categoryNameBn
    : t(`productsPage.productCategories.${product.category}`, {
        defaultValue: product.category,
      })

  const badgeKey = badgeTranslationKeys[product.badge]

  const translatedBadge = badgeKey
    ? t(`productsPage.${badgeKey}`, {
        defaultValue: product.badge,
      })
    : product.badge

  const discount =
    product.originalPrice > product.price && product.originalPrice > 0
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100,
        )
      : 0

  const isOutOfStock =
    Number.isFinite(product.stockQuantity) &&
    product.stockQuantity <= 0

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        ...product,
        quantity: 1,
      }),
    )
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <Link
          to={`/products/${product.id}`}
          aria-label={`${t('productsPage.viewDetails')}: ${productName}`}
          className="block h-full w-full"
        >
          {product.image ? (
            <img
              src={product.image}
              alt={productName}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <span className="text-xl font-extrabold tracking-widest text-gray-400">
                NEXORA
              </span>
            </div>
          )}
        </Link>

        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-nexora-green px-3 py-1 text-xs font-semibold text-white">
            {translatedBadge}
          </span>
        )}

        {discount > 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-nexora-gold px-2.5 py-1 text-xs font-bold text-nexora-charcoal">
            -{discount}%
          </span>
        )}

        {/* Wishlist Button - UI Only */}
        <button
          type="button"
          aria-label={`${t('productsPage.wishlistLabel')}: ${productName}`}
          className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:bg-red-50 hover:text-red-500"
        >
          <Heart size={18} />
        </button>
      </div>

      {/* Product Information */}
      <div className="p-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
          {productCategory}
        </p>

        <h3 className="min-h-12 text-sm font-semibold text-nexora-charcoal transition-colors group-hover:text-nexora-green sm:text-base">
          <Link
            to={`/products/${product.id}`}
            className="line-clamp-2 hover:text-nexora-green"
          >
            {productName}
          </Link>
        </h3>

        {/* Rating: Show only when rating data exists */}
        {product.rating != null && (
          <div className="mt-2 flex items-center gap-1.5">
            <Star
              size={15}
              className="fill-nexora-gold text-nexora-gold"
            />

            <span className="text-sm font-semibold">
              {product.rating}
            </span>

            {product.reviews != null && (
              <span className="text-xs text-gray-500">
                ({product.reviews} {t('productsPage.reviews')})
              </span>
            )}
          </div>
        )}

        {/* Price */}
        <div className="mt-3 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-nexora-green">
            ৳{formatPrice(product.price)}
          </span>

          {product.originalPrice > product.price && (
            <span className="text-sm text-gray-400 line-through">
              ৳{formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Add to Cart */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-nexora-green px-4 py-3 text-sm font-semibold text-white transition hover:bg-nexora-green/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart size={17} />
          {isOutOfStock
            ? t('productsPage.outOfStock', {
                defaultValue: 'Out of Stock',
              })
            : t('productsPage.addToCart')}
        </button>
      </div>
    </article>
  )
}

export default ProductCard
