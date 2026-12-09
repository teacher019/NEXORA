import { useEffect, useState } from 'react'
import { getBanners } from '../services/bannerService'
import { getProducts } from '../services/productService'
import { getCategories } from '../services/categoryService'
import {
  ArrowRight,
  CheckCircle,
  Headphones,
  ShieldCheck,
  Smartphone,
  Shirt,
  Sofa,
  Sparkles,
  Truck,
  Package,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Container from '../components/common/Container'

const categoryIcons = {
  electronics: Smartphone,
  fashion: Shirt,
  home: Sofa,
  beauty: Sparkles,
}


function formatPrice(price, language) {
  const locale = language.startsWith('bn') ? 'bn-BD' : 'en-BD'

  return `৳${price.toLocaleString(locale)}`
}

function HomePage() {
  const { t, i18n } = useTranslation()
  const [banners, setBanners] = useState([])
  const [bannerLoading, setBannerLoading] = useState(true)
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [imageErrors, setImageErrors] = useState({})
  const [featuredLoading, setFeaturedLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const fetchBanners = async () => {
      try {
        const data = await getBanners()

        if (isMounted) {
          setBanners(Array.isArray(data) ? data : data.results || [])
        }
      } catch (error) {
        console.error('Failed to load homepage banners:', error)
      } finally {
        if (isMounted) {
          setBannerLoading(false)
        }
      }
    }

    fetchBanners()

    return () => {
      isMounted = false
    }
  }, [])
  useEffect(() => {
    let isMounted = true

    const fetchFeaturedProducts = async () => {
      try {
        const data = await getProducts({
          is_featured: true,
          is_active: true,
        })

        if (isMounted) {
          setFeaturedProducts(
            Array.isArray(data) ? data : data.results || [],
          )
        }
      } catch (error) {
        console.error('Failed to load featured products:', error)
      } finally {
        if (isMounted) {
          setFeaturedLoading(false)
        }
      }
    }

    fetchFeaturedProducts()

    return () => {
      isMounted = false
    }
  }, [])
  useEffect(() => {
  let isMounted = true

  const fetchCategories = async () => {
    try {
      const data = await getCategories()

      if (isMounted) {
        setCategories(
          Array.isArray(data) ? data : data.results || [],
        )
      }
    } catch (error) {
      console.error('Failed to load homepage categories:', error)
    } finally {
      if (isMounted) {
        setCategoriesLoading(false)
      }
    }
  }

  fetchCategories()

  return () => {
    isMounted = false
  }
}, [])
  const currentLanguage = i18n.resolvedLanguage || i18n.language
  const isBangla = currentLanguage.startsWith('bn')
  const activeBanner = banners[0]

const bannerTitle = isBangla
  ? activeBanner?.title_bn
  : activeBanner?.title_en

const bannerDescription = isBangla
  ? activeBanner?.description_bn
  : activeBanner?.description_en

const bannerButtonText = isBangla
  ? activeBanner?.button_text_bn
  : activeBanner?.button_text_en

const bannerImage = activeBanner?.image

const bannerLink = activeBanner?.link_url || '/products'

  const handleLanguageChange = (language) => {
    i18n.changeLanguage(language)
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="overflow-hidden bg-nexora-green text-white">
        <Container className="grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
          <div className="max-w-xl">
            {/* Language Switcher */}
            <div className="mb-6 flex justify-end">
              <div
                className="inline-flex rounded-lg border border-white/20 bg-white/10 p-1"
                aria-label={t('homepage.languageSelector')}
              >
                <button
                  type="button"
                  onClick={() => handleLanguageChange('bn')}
                  aria-pressed={isBangla}
                  className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                    isBangla
                      ? 'bg-nexora-gold text-nexora-charcoal'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  {t('homepage.languageBangla')}
                </button>

                <button
                  type="button"
                  onClick={() => handleLanguageChange('en')}
                  aria-pressed={!isBangla}
                  className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
                    !isBangla
                      ? 'bg-nexora-gold text-nexora-charcoal'
                      : 'text-white hover:bg-white/10'
                  }`}
                >
                  {t('homepage.languageEnglish')}
                </button>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-nexora-ivory">
              <Sparkles size={16} className="text-nexora-gold" />
              {bannerTitle || t('homepage.eyebrow')}
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {bannerTitle || t('tagline')}
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-white/75 sm:text-lg">
              {bannerDescription || t('description')}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to={bannerLink}
                className="inline-flex items-center gap-3 rounded-lg bg-nexora-gold px-7 py-4 font-bold text-nexora-charcoal transition hover:bg-amber-400"
              >
                {bannerButtonText || t('explore')}
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/categories"
                className="rounded-lg border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                {t('homepage.viewCategories')}
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/80">
              <span className="flex items-center gap-2">
                <CheckCircle size={17} className="text-nexora-gold" />
                {t('homepage.quality')}
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle size={17} className="text-nexora-gold" />
                {t('homepage.easyShopping')}
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
          {activeBanner && !bannerLoading ? (
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-5 rounded-full bg-nexora-gold/15 blur-3xl" />

                <img
                  src={bannerImage}
                  alt={bannerTitle || 'NEXORA Banner'}
                  className="relative aspect-5/4 w-full rounded-2xl object-cover shadow-2xl"
                />

                <div className="absolute inset-x-4 bottom-4 rounded-xl bg-white/95 p-4 text-nexora-charcoal shadow-xl sm:left-8 sm:right-8">
                  <p className="text-lg font-extrabold text-nexora-green">
                    {bannerTitle}
                  </p>

                  {bannerDescription && (
                    <p className="mt-1 text-sm text-gray-600">
                      {bannerDescription}
                    </p>
                  )}

                  {bannerButtonText && (
                    <Link
                      to={bannerLink}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-nexora-gold px-5 py-2 font-bold text-nexora-charcoal"
                    >
                      {bannerButtonText}
                      <ArrowRight size={17} />
                    </Link>
                  )}
                </div>
              </div>
            ) : (
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute -inset-5 rounded-full bg-nexora-gold/15 blur-3xl" />

                <img
                  src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1000&auto=format&fit=crop&q=85"
                  alt={t('homepage.shoppingDestination')}
                  className="relative aspect-5/4 w-full rounded-2xl object-cover shadow-2xl"
                />
              </div>
            )}

            <div className="absolute -bottom-5 left-4 rounded-xl bg-white px-5 py-4 text-nexora-charcoal shadow-xl sm:left-8">
              <p className="text-xs font-medium text-gray-500">
                {t('homepage.shoppingDestination')}
              </p>

              <p className="mt-1 text-lg font-extrabold text-nexora-green">
                NEXORA.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-nexora-gold">
                {t('homepage.discover')}
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-nexora-green sm:text-4xl">
                {t('homepage.categoriesTitle')}
              </h2>

              <p className="mt-3 text-gray-600">
                {t('homepage.categoriesSubtitle')}
              </p>
            </div>

            <Link
              to="/categories"
              className="inline-flex items-center gap-2 font-semibold text-nexora-green hover:text-nexora-gold"
            >
              {t('homepage.viewAll')}
              <ArrowRight size={18} />
            </Link>
          </div>

         {categoriesLoading ? (
          <p className="col-span-full py-10 text-center text-gray-500">
            {t('common.loading')}
          </p>
        ) : categories.length === 0 ? (
          <p className="col-span-full py-10 text-center text-gray-500">
            {t('homepage.categoriesSubtitle')}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((category) => {
              const CategoryIcon =
              categoryIcons[category.slug] || Package

              const categoryName = isBangla
              ? category.name_bn
              : category.name_en

            return (
              <Link
                key={category.id}
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group rounded-2xl border border-nexora-green/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-nexora-gold/50 hover:shadow-lg sm:p-8"
              >
                <div className="flex size-14 items-center justify-center overflow-hidden rounded-xl bg-nexora-green/10 text-nexora-green transition group-hover:bg-nexora-green group-hover:text-white">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={categoryName}
                      className="size-full object-cover"
                    />
                  ) : (
                    <CategoryIcon size={27} />
                  )}
                </div>

                <h3 className="mt-5 font-bold text-nexora-green">
                  {categoryName}
                </h3>

                <span className="mt-2 inline-flex items-center gap-2 text-sm text-gray-500">
                  {t('homepage.exploreCategory')}
                  <ArrowRight size={15} />
                </span>
              </Link>
            )
          })}
        </div>
      )}
        </Container>
      </section>

      {/* Featured Products */}
      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-nexora-gold">
                {t('homepage.handpicked')}
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-nexora-green sm:text-4xl">
                {t('homepage.featuredTitle')}
              </h2>

              <p className="mt-3 text-gray-600">
                {t('homepage.featuredSubtitle')}
              </p>
            </div>

            <Link
             to="/products"
              className="inline-flex items-center gap-2 font-semibold text-nexora-green hover:text-nexora-gold"
            >
              {t('homepage.viewAll')}
              <ArrowRight size={18} />
            </Link>
          </div>
          {featuredLoading ? (
            <p className="col-span-full py-10 text-center text-gray-500">
              {t('common.loading')}
            </p>
          ) : featuredProducts.length === 0 ? (
            <p className="col-span-full py-10 text-center text-gray-500">
              {t('homepage.featuredSubtitle')}
            </p>
          ) : (

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => {
              const productName = isBangla
              ? product.name_bn
              : product.name_en

              const hasDiscount =
              product.compare_at_price &&
              Number(product.compare_at_price) > Number(product.price)

    return (
      <article
        key={product.id}
        className="group overflow-hidden rounded-2xl border border-gray-100 bg-nexora-ivory/50 transition hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="relative overflow-hidden">
          {product.image && !imageErrors[product.id] ? (
          <img
            src={product.image}
            alt={productName}
            loading="lazy"
            onError={() =>
              setImageErrors((prev) => ({
                ...prev,
                [product.id]: true,
              }))
            }
            className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105"
          />
          ) : (
          <div className="flex aspect-square w-full items-center justify-center bg-nexora-green/10 text-nexora-green">
            <Package size={64} strokeWidth={1.5} />
          </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-nexora-gold px-3 py-1 text-xs font-bold text-nexora-charcoal">
            {t('homepage.featuredBadge')}
          </span>
        </div>

        <div className="p-5">
          <h3 className="font-bold text-nexora-charcoal">
            {productName}
          </h3>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-lg font-extrabold text-nexora-green">
              {formatPrice(Number(product.price), currentLanguage)}
            </span>

            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">
                {formatPrice(
                  Number(product.compare_at_price),
                  currentLanguage,
                )}
              </span>
            )}
          </div>

          <Link
            to={`/products/${product.id}`}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-nexora-green px-4 py-3 text-sm font-bold text-nexora-green transition hover:bg-nexora-green hover:text-white"
          >
            {t('homepage.viewProduct')}
            <ArrowRight size={16} />
          </Link>
        </div>
      </article>
    )
  })}
</div>
        )}
        </Container>
      </section>

      {/* Promotional Banner */}
      <section className="py-16">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-nexora-green px-7 py-12 text-white sm:px-12 sm:py-16">
            <div className="absolute -right-16 -top-24 size-72 rounded-full border-35px border-white/5" />

            <div className="relative max-w-2xl">
              <span className="inline-block rounded-full bg-nexora-gold px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-nexora-charcoal">
                {t('homepage.offerBadge')}
              </span>

              <h2 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">
                {t('homepage.offerTitle')}
              </h2>

              <p className="mt-4 max-w-xl leading-7 text-white/75">
                {t('homepage.offerDescription')}
              </p>

              <Link
                to={bannerLink}
                className="mt-8 inline-flex items-center gap-3 rounded-lg bg-nexora-gold px-7 py-4 font-bold text-nexora-charcoal transition hover:bg-amber-400"
              >
                {t('homepage.offerButton')}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Shopping Benefits */}
      <section className="pb-16 sm:pb-20">
        <Container>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="flex items-center gap-4 rounded-xl bg-white p-6">
              <Truck size={30} className="shrink-0 text-nexora-gold" />

              <div>
                <h3 className="font-bold text-nexora-green">
                  {t('homepage.deliveryTitle')}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {t('homepage.deliveryText')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-6">
              <ShieldCheck size={30} className="shrink-0 text-nexora-gold" />

              <div>
                <h3 className="font-bold text-nexora-green">
                  {t('homepage.paymentTitle')}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {t('homepage.paymentText')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white p-6">
              <Headphones size={30} className="shrink-0 text-nexora-gold" />

              <div>
                <h3 className="font-bold text-nexora-green">
                  {t('homepage.supportTitle')}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {t('homepage.supportText')}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}

export default HomePage