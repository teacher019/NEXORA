import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getCategories } from '../services/categoryService'

export default function CustomerCategoriesPage() {
  const { t, i18n } = useTranslation()
  const isBangla = i18n.language.startsWith('bn')

  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadCategories = async () => {
      try {
        const data = await getCategories()
        const categoryList = data.results || data

        if (isMounted) {
          setCategories(
            Array.isArray(categoryList)
              ? categoryList.filter((category) => category.is_active)
              : [],
          )
        }
      } catch {
        if (isMounted) {
          setError(
            isBangla
              ? 'ক্যাটাগরি লোড করা যায়নি। আবার চেষ্টা করুন।'
              : 'Could not load categories. Please try again.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadCategories()

    return () => {
      isMounted = false
    }
  }, [isBangla])

  return (
    <section className="min-h-[60vh] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-nexora-charcoal">
            {t('homepage.categoriesTitle')}
          </h1>
          <p className="mt-2 text-gray-600">
            {t('homepage.categoriesSubtitle')}
          </p>
        </div>

        {isLoading ? (
          <p className="py-12 text-center text-gray-500">
            {isBangla ? 'লোড হচ্ছে...' : 'Loading categories...'}
          </p>
        ) : error ? (
          <p className="py-12 text-center text-red-600">{error}</p>
        ) : categories.length === 0 ? (
          <p className="py-12 text-center text-gray-500">
            {isBangla
              ? 'এখনো কোনো ক্যাটাগরি পাওয়া যায়নি।'
              : 'No categories are available yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-48 items-center justify-center overflow-hidden bg-gray-100">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={isBangla ? category.name_bn : category.name_en}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Package className="h-16 w-16 text-gray-400" />
                  )}
                </div>

                <div className="p-5">
                  <h2 className="text-xl font-semibold text-nexora-charcoal">
                    {isBangla ? category.name_bn : category.name_en}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                    {isBangla
                      ? category.description_bn
                      : category.description_en}
                  </p>

                  <span className="mt-4 inline-block font-semibold text-nexora-green">
                    {t('homepage.exploreCategory')} →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
