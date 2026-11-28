import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Container from '../components/common/Container'
import ProductCard from '../components/common/ProductCard'
import products from '../features/products/productData'

const categoryOptions = [
  { value: 'all', translationKey: 'allCategories' },
  { value: 'electronics', translationKey: 'electronics' },
  { value: 'fashion', translationKey: 'fashion' },
  { value: 'home', translationKey: 'home' },
  { value: 'beauty', translationKey: 'beauty' },
]

function normalizeText(value) {
  return String(value ?? '').trim().toLowerCase()
}

function ProductsPage() {
  const { t, i18n } = useTranslation()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortOption, setSortOption] = useState('default')

  const filteredProducts = useMemo(() => {
    const search = normalizeText(searchTerm)

    // Search in both languages, regardless of the currently selected language.
    const translateBn = i18n.getFixedT('bn')
    const translateEn = i18n.getFixedT('en')

    const filtered = products.filter((product) => {
      const productNameBn = translateBn(
        `productsPage.productNames.${product.id}`,
        { defaultValue: product.name },
      )

      const productNameEn = translateEn(
        `productsPage.productNames.${product.id}`,
        { defaultValue: product.name },
      )

      const categoryBn = translateBn(
        `productsPage.productCategories.${product.category}`,
        { defaultValue: product.category },
      )

      const categoryEn = translateEn(
        `productsPage.productCategories.${product.category}`,
        { defaultValue: product.category },
      )

      const searchableValues = [
        product.name,
        product.category,
        productNameBn,
        productNameEn,
        categoryBn,
        categoryEn,
      ]

      const matchesSearch =
        search === '' ||
        searchableValues.some((value) =>
          normalizeText(value).includes(search),
        )

      const matchesCategory =
        selectedCategory === 'all' ||
        product.category === selectedCategory

      return matchesSearch && matchesCategory
    })

    switch (sortOption) {
      case 'price-low':
        return filtered.sort((a, b) => a.price - b.price)

      case 'price-high':
        return filtered.sort((a, b) => b.price - a.price)

      case 'rating':
        return filtered.sort((a, b) => b.rating - a.rating)

      default:
        return filtered
    }
  }, [searchTerm, selectedCategory, sortOption, i18n])

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
    setSortOption('default')
  }

  const hasActiveFilters =
    searchTerm !== '' ||
    selectedCategory !== 'all' ||
    sortOption !== 'default'

  return (
    <section className="min-h-screen py-10 sm:py-14">
      <Container>
        {/* Page Heading */}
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

        {/* Search and Sorting */}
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
              <option value="default">
                {t('productsPage.sortDefault')}
              </option>

              <option value="price-low">
                {t('productsPage.sortPriceLow')}
              </option>

              <option value="price-high">
                {t('productsPage.sortPriceHigh')}
              </option>

              <option value="rating">
                {t('productsPage.sortRating')}
              </option>
            </select>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-8 flex flex-wrap gap-2">
          {categoryOptions.map((category) => {
            const isSelected = selectedCategory === category.value

            return (
              <button
                key={category.value}
                type="button"
                onClick={() => setSelectedCategory(category.value)}
                aria-pressed={isSelected}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  isSelected
                    ? 'border-nexora-green bg-nexora-green text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-nexora-green hover:text-nexora-green'
                }`}
              >
                {t(`productsPage.${category.translationKey}`)}
              </button>
            )
          })}
        </div>

        {/* Results Count */}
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

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          /* Empty State */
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

        {/* Demo Notice */}
        <p className="mt-8 rounded-xl bg-nexora-green/5 px-4 py-3 text-center text-xs text-gray-500">
          {t('productsPage.demoNotice')}
        </p>
      </Container>
    </section>
  )
}

export default ProductsPage