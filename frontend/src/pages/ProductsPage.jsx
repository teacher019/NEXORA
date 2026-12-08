import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Container from '../components/common/Container'
import ProductCard from '../components/common/ProductCard'
import { getProducts, getCategories } from '../services/productService'
import { mapProduct } from '../features/products/productAdapter'

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase()
}

function ProductsPage() {
  const { t, i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category') || 'all'

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [sortOption, setSortOption] = useState('default')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

 

  useEffect(() => {
    let isActive = true

    const fetchProducts = async () => {
      setIsLoading(true)
      setError('')

      try {
        const [productData, categoryData] = await Promise.all([
          getProducts({
            page: currentPage,
            ...(selectedCategory !== 'all' && {
              category__slug: selectedCategory,
            }),
          }),
          getCategories(),
        ])

        if (!isActive) return

        const categoryList = categoryData.results || categoryData
        const productList = productData.results || productData

        setCategories(categoryList)
        setProducts(
          productList.map((product) =>
            mapProduct(product, categoryList),
          ),
        )
        setTotalPages(
          Math.max(1, Math.ceil(productData.count / 12)),
        )
        } catch {
        if (isActive) {
          setError(t('productsPage.loadError', {
            defaultValue: 'Unable to load products. Please try again.',
          }))
        }
        } finally {
          if (isActive) {
            setIsLoading(false)
          }
        }
      }

      fetchProducts()

      return () => {
        isActive = false
      }
    }, [currentPage, selectedCategory, t])

  const filteredProducts = useMemo(() => {
    const search = normalizeText(searchTerm)

    const filtered = products.filter((product) => {
      const searchableValues = [
        product.nameBn,
        product.nameEn,
        product.categoryNameBn,
        product.categoryNameEn,
        product.sku,
      ]

      return (
        !search ||
        searchableValues.some((value) =>
          normalizeText(value).includes(search),
        )
      )
    })

    switch (sortOption) {
      case 'price-low':
        return filtered.sort((a, b) => a.price - b.price)

      case 'price-high':
        return filtered.sort((a, b) => b.price - a.price)

      case 'rating':
        return filtered.sort(
          (a, b) => (b.rating || 0) - (a.rating || 0),
        )

      default:
        return filtered
    }
  }, [products, searchTerm, sortOption])

const clearFilters = () => {
  setSearchTerm('')
  setSearchParams({})
  setSortOption('default')
  setCurrentPage(1)
}

  const hasActiveFilters =
    searchTerm !== '' ||
    selectedCategory !== 'all' ||
    sortOption !== 'default'

const handleCategoryChange = (category) => {
  const nextParams = new URLSearchParams(searchParams)

  if (category === 'all') {
    nextParams.delete('category')
  } else {
    nextParams.set('category', category)
  }

  setSearchParams(nextParams)
  setCurrentPage(1)
}

  return (
    <section className="min-h-screen py-10 sm:py-14">
      <Container>
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-nexora-gold">
            NEXORA STORE
          </p>

          <h1 className="text-3xl font-extrabold text-nexora-green sm:text-4xl">
            {t('productsPage.title')}
          </h1>

          <p className="mt-3 text-gray-600">
            {t('productsPage.subtitle')}
          </p>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t('productsPage.searchPlaceholder')}
              aria-label={t('productsPage.searchPlaceholder')}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 outline-none transition focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/10"
            />
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal
              size={19}
              className="shrink-0 text-nexora-green"
            />

            <label
              htmlFor="product-sort"
              className="shrink-0 text-sm font-medium text-gray-600"
            >
              {t('productsPage.sortLabel')}:
            </label>

            <select
              id="product-sort"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-nexora-green md:w-56 md:flex-none"
            >
              <option value="default">{t('productsPage.sortDefault')}</option>
              <option value="price-low">{t('productsPage.sortPriceLow')}</option>
              <option value="price-high">{t('productsPage.sortPriceHigh')}</option>
              <option value="rating">{t('productsPage.sortRating')}</option>
            </select>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              selectedCategory === 'all'
                ? 'border-nexora-green bg-nexora-green text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:border-nexora-green hover:text-nexora-green'
            }`}
          >
            {t('productsPage.allCategories')}
          </button>

          {categories.map((category) => {
            const isSelected = selectedCategory === category.slug
            const categoryName =
              i18n.language.startsWith('bn')
                ? category.name_bn
                : category.name_en

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategoryChange(category.slug)}
                aria-pressed={isSelected}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? 'border-nexora-green bg-nexora-green text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-nexora-green hover:text-nexora-green'
                }`}
              >
                {categoryName}
              </button>
            )
          })}
        </div>

        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            <span className="font-bold text-nexora-green">
              {filteredProducts.length}
            </span>{' '}
            {t('productsPage.productCount')}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-sm font-semibold text-nexora-green transition hover:text-nexora-gold"
            >
              <X size={16} />
              {t('productsPage.clearFilters')}
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-gray-500">
            {t('common.loading', { defaultValue: 'Loading products...' })}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => page)}
              className="mt-4 rounded-xl bg-nexora-green px-5 py-2 font-semibold text-white"
            >
              {t('common.retry', { defaultValue: 'Try again' })}
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-nexora-green disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t('common.previous', { defaultValue: 'Previous' })}
                </button>

                <span className="text-sm font-medium text-gray-600">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-nexora-green disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t('common.next', { defaultValue: 'Next' })}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-nexora-green/10 text-nexora-green">
              <Search size={28} />
            </div>

            <h2 className="text-xl font-bold text-nexora-green">
              {t('productsPage.noProducts')}
            </h2>

            <p className="mt-2 max-w-md text-sm text-gray-500">
              {t('productsPage.noProductsText')}
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-nexora-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-nexora-green/90"
            >
              {t('productsPage.clearFilters')}
            </button>
          </div>
        )}
      </Container>
    </section>
  )
}

export default ProductsPage
