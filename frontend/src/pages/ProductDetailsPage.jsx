import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import Container from '../components/common/Container'
import ProductCard from '../components/common/ProductCard'
import { addToCart } from '../features/cart/cartSlice'
import {
  getProductById,
  getProducts,
  getCategories,
} from '../services/productService'
import { mapProduct } from '../features/products/productAdapter'

function formatPrice(price, isBangla) {
  const locale = isBangla ? 'bn-BD' : 'en-BD'

  return new Intl.NumberFormat(locale).format(Number(price) || 0)
}

function ProductDetailsPage() {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()

  const [product, setProduct] = useState(null)
  const [imageError, setImageError] = useState(false)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [quantity, setQuantity] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const isBangla = (
    i18n.resolvedLanguage || i18n.language
  ).startsWith('bn')

  useEffect(() => {
    let isActive = true

    const loadProduct = async () => {
      try {
        const [productData, categoryData] = await Promise.all([
          getProductById(id),
          getCategories(),
        ])

        if (!isActive) return

        const categories = categoryData.results || categoryData
        const mappedProduct = mapProduct(productData, categories)

        setProduct(mappedProduct)
        setImageError(false)
        setError('')
        setQuantity(1)

        try {
          const relatedData = await getProducts({
            category__slug: mappedProduct.category,
          })

          if (!isActive) return

          const relatedList = relatedData.results || relatedData

          setRelatedProducts(
            relatedList
              .filter((item) => item.id !== mappedProduct.id)
              .map((item) => mapProduct(item, categories))
              .slice(0, 4),
          )
        } catch {
          if (isActive) setRelatedProducts([])
        }
      } catch {
        if (isActive) {
          setError(
            'Unable to load this product. It may not exist or may be unavailable.',
          )
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadProduct()

    return () => {
      isActive = false
    }
  }, [id])

  const isCurrentProduct = product?.id === Number(id)

  if (isLoading || (!isCurrentProduct && !error)) {
    return (
      <Container className="py-20 text-center text-gray-500">
        {t('common.loading', { defaultValue: 'Loading product...' })}
      </Container>
    )
  }

  if (error || !isCurrentProduct) {
    return (
      <Container className="py-20 text-center">
        <h1 className="text-3xl font-bold text-nexora-green">
          {t('productDetails.notFound')}
        </h1>

        <p className="mt-3 text-gray-600">
          {error || t('productDetails.notFoundText')}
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

  const productName = isBangla
    ? product.nameBn || product.nameEn
    : product.nameEn || product.nameBn

  const productCategory = isBangla
    ? product.categoryNameBn || product.categoryNameEn
    : product.categoryNameEn || product.categoryNameBn

  const productDescription = isBangla
    ? product.descriptionBn || product.descriptionEn
    : product.descriptionEn || product.descriptionBn

  const discount =
    product.originalPrice > product.price && product.originalPrice > 0
      ? Math.round(
          ((product.originalPrice - product.price) /
            product.originalPrice) *
            100,
        )
      : 0

  const isOutOfStock = product.stockQuantity <= 0

  const handleAddToCart = () => {
    if (isOutOfStock || quantity > product.stockQuantity) return

    dispatch(
      addToCart({
        ...product,
        quantity,
      }),
    )
  }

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
          <div className="relative overflow-hidden rounded-2xl bg-gray-100">
            {product.image && !imageError ? (
              <img
                src={product.image}
                alt={productName}
                onError={() => setImageError(true)}
                className="aspect-square w-full object-cover"
              />
            ) : (
            <div className="flex aspect-square items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              <span className="text-3xl font-extrabold tracking-widest text-gray-400">
                NEXORA
              </span>
            </div>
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

            {/* Price */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-nexora-green">
                ৳{formatPrice(product.price, isBangla)}
              </span>

              {product.originalPrice > product.price && (
                <span className="text-lg text-gray-400 line-through">
                  ৳{formatPrice(product.originalPrice, isBangla)}
                </span>
              )}
            </div>

            {/* Stock Information */}
            <p className={`mt-3 text-sm font-semibold ${
              isOutOfStock ? 'text-red-600' : 'text-green-700'
            }`}>
              {isOutOfStock
                ? t('productsPage.outOfStock', {
                    defaultValue: 'Out of Stock',
                  })
                : isBangla
                  ? `স্টকে আছে: ${product.stockQuantity} টি`
                  : `In stock: ${product.stockQuantity}`}
            </p>

            {/* SKU */}
            {product.sku && (
              <p className="mt-2 text-xs text-gray-500">
                SKU: {product.sku}
              </p>
            )}

            {/* Description */}
            {productDescription && (
              <div className="mt-7">
                <h2 className="text-lg font-bold text-nexora-charcoal">
                  {t('productDetails.description')}
                </h2>

                <p className="mt-3 leading-7 text-gray-600">
                  {productDescription}
                </p>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold">
                {t('productDetails.quantity')}
              </p>

              <div className="inline-flex items-center overflow-hidden rounded-xl border border-gray-200 bg-white">
                <button
                  type="button"
                  disabled={quantity <= 1 || isOutOfStock}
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
                  disabled={
                    isOutOfStock ||
                    quantity >= product.stockQuantity
                  }
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.min(
                        product.stockQuantity,
                        previous + 1,
                      ),
                    )
                  }
                  aria-label={t('productDetails.increaseQuantity')}
                  className="p-3 text-nexora-green transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-nexora-green px-6 py-4 font-bold text-white transition hover:bg-nexora-green/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart size={20} />
              {isOutOfStock
                ? t('productsPage.outOfStock', {
                    defaultValue: 'Out of Stock',
                  })
                : t('productsPage.addToCart')}
            </button>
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
              {relatedProducts.map((relatedProduct) => (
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
