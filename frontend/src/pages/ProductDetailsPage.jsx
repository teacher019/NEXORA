
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Minus, Plus, Star, ShoppingCart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Container from '../components/common/Container'
import products from '../features/products/productData'
import ProductCard from '../components/common/ProductCard'

function formatPrice(price) {
  return new Intl.NumberFormat('en-BD').format(price)
}

const badgeTranslationKeys = {
  'Best Seller': 'badgeBestSeller',
  Popular: 'badgePopular',
  Sale: 'badgeSale',
  New: 'badgeNew',
}

function ProductDetailsPage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const [quantity, setQuantity] = useState(1)

  const product = products.find(
    (item) => item.id === Number(id),
  )

  if (!product) {
    return (
      <Container className="py-20 text-center">
        <h1 className="text-3xl font-bold text-nexora-green">
          {t('productDetails.notFound')}
        </h1>

        <p className="mt-3 text-gray-600">
          {t('productDetails.notFoundText')}
        </p>

        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-nexora-green px-5 py-3 font-semibold text-white"
        >
          <ArrowLeft size={18} />
          {t('productDetails.backToProducts')}
        </Link>
      </Container>
    )
  }

  const productName = t(`productsPage.productNames.${product.id}`, {
    defaultValue: product.name,
  })

  const productCategory = t(
    `productsPage.productCategories.${product.category}`,
    {
      defaultValue: product.category,
    },
  )

  const productDescription = t(
    `productDetails.productDescriptions.${product.id}`,
    {
      defaultValue: product.description,
    },
  )

  const productFeatures = t(
    `productDetails.productFeatures.${product.id}`,
    {
      returnObjects: true,
      defaultValue: product.features,
    },
  )

  const badgeKey = badgeTranslationKeys[product.badge]

  const translatedBadge = badgeKey
    ? t(`productsPage.${badgeKey}`, {
        defaultValue: product.badge,
      })
    : product.badge

  const relatedProducts = products.filter(
    (item) =>
      item.category === product.category &&
      item.id !== product.id,
  )

  const discount = Math.round(
    ((product.originalPrice - product.price) /
      product.originalPrice) * 100,
  )

  return (
    <section className="min-h-screen py-10 sm:py-14">
      <Container>
        <Link
          to="/products"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-nexora-green hover:text-nexora-gold"
        >
          <ArrowLeft size={18} />
          {t('productDetails.backToProducts')}
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Product Image */}
          <div className="relative overflow-hidden rounded-2xl bg-white">
            <img
              src={product.image}
              alt={productName}
              className="aspect-square w-full object-cover"
            />

            {product.badge && (
              <span className="absolute left-5 top-5 rounded-full bg-nexora-green px-4 py-2 text-sm font-semibold text-white">
                {translatedBadge}
              </span>
            )}

            {discount > 0 && (
              <span className="absolute right-5 top-5 rounded-full bg-nexora-gold px-4 py-2 text-sm font-bold text-nexora-charcoal">
                -{discount}%
              </span>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-nexora-gold">
              {productCategory}
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-nexora-green sm:text-4xl">
              {productName}
            </h1>

            {/* Rating */}
            <div className="mt-4 flex items-center gap-2">
              <Star
                size={19}
                className="fill-nexora-gold text-nexora-gold"
              />

              <span className="font-bold">{product.rating}</span>

              <span className="text-sm text-gray-500">
                ({product.reviews} {t('productsPage.reviews')})
              </span>
            </div>

            {/* Price */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-nexora-green">
                ৳{formatPrice(product.price)}
              </span>

              {product.originalPrice > product.price && (
                <span className="text-lg text-gray-400 line-through">
                  ৳{formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <div className="mt-7">
              <h2 className="text-lg font-bold text-nexora-charcoal">
                {t('productDetails.description')}
              </h2>

              <p className="mt-3 leading-7 text-gray-600">
                {productDescription}
              </p>
            </div>

            {/* Features */}
            <div className="mt-6">
              <h2 className="text-lg font-bold text-nexora-charcoal">
                {t('productDetails.features')}
              </h2>

              <ul className="mt-3 space-y-2">
                {productFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2 text-sm text-gray-600"
                  >
                    <span className="mt-1 text-nexora-gold">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Quantity Selector */}
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold">
                {t('productDetails.quantity')}
              </p>

              <div className="inline-flex items-center overflow-hidden rounded-xl border border-gray-200 bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.max(1, previous - 1),
                    )
                  }
                  aria-label={t('productDetails.decreaseQuantity')}
                  className="p-3 text-nexora-green transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={18} />
                </button>

                <span className="min-w-12 text-center font-bold">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((previous) => previous + 1)
                  }
                  aria-label={t('productDetails.increaseQuantity')}
                  className="p-3 text-nexora-green transition hover:bg-gray-100"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Add to Cart - UI Only */}
            <button
              type="button"
              disabled
              title={t('productDetails.comingSoon')}
              className="mt-7 flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl bg-nexora-green px-6 py-4 font-bold text-white opacity-60"
            >
              <ShoppingCart size={20} />
              {t('productsPage.addToCart')}
            </button>

            <p className="mt-3 text-center text-xs text-gray-500">
              {t('productDetails.comingSoon')}
            </p>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-gray-200 pt-12">
            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-nexora-gold">
                NEXORA STORE
              </p>

              <h2 className="text-2xl font-extrabold text-nexora-green sm:text-3xl">
                {t('productDetails.relatedProducts')}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {t('productDetails.relatedProductsText')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {relatedProducts.slice(0, 4).map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                />
              ))}
            </div>
          </section>
        )}
      </Container>
    </section>
  )
}

export default ProductDetailsPage
