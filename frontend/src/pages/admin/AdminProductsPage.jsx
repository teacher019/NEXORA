import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  Search,
  Filter,
  Package,
  Plus,
  Pencil,
  Power,
  ImagePlus,
  X,
} from 'lucide-react'

import { selectAccessToken } from '../../features/auth/authSlice'
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
} from '../../services/productService'

const initialForm = {
  name_bn: '',
  name_en: '',
  sku: '',
  slug: '',
  category: '',
  description_bn: '',
  description_en: '',
  price: '',
  compare_at_price: '',
  stock_quantity: '0',
  is_active: true,
  is_featured: false,
}

function getImageUrl(image) {
  if (!image) return ''
  return typeof image === 'string' ? image : image.url || ''
}

function getErrorMessage(error, fallback) {
  const data = error.response?.data

  if (typeof data === 'string') return data
  if (data?.detail) return data.detail

  if (data && typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) => {
        const value = Array.isArray(messages)
          ? messages.join(', ')
          : String(messages)

        return `${field}: ${value}`
      })
      .join(' | ')
  }

  return fallback
}

function AdminProductsPage() {
  const { t, i18n } = useTranslation()
  const accessToken = useSelector(selectAccessToken)
  const language = i18n.language.startsWith('en') ? 'en' : 'bn'

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [updatingProductId, setUpdatingProductId] = useState(null)

  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const pageSize = 12
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  async function fetchProducts(targetPage = page) {
    try {
      setIsLoading(true)
      setError('')

      const data = await getProducts({
        page: targetPage,
        search: searchTerm.trim() || undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
        is_active:
          statusFilter === 'all' ? undefined : statusFilter === 'active',
      })

      const results = Array.isArray(data) ? data : data.results || []

      setProducts(results)
      setTotalCount(
        Array.isArray(data) ? data.length : data.count ?? results.length,
      )
      setPage(targetPage)
    } catch (err) {
      setError(getErrorMessage(err, t('adminProducts.loadFailed')))
    } finally {
      setIsLoading(false)
    }
  }

useEffect(() => {
    let isMounted = true

    async function loadInitialData() {
      try {
        setIsLoading(true)
        setError('')

        const [productData, categoryData] = await Promise.all([
          getProducts({ page: 1 }),
          getCategories(),
        ])

        if (!isMounted) return

        const results = Array.isArray(productData)
          ? productData
          : productData.results || []

        setProducts(results)
        setTotalCount(
          Array.isArray(productData)
            ? productData.length
            : productData.count ?? results.length,
        )
        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.results || [],
        )
        setPage(1)
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err, t('adminProducts.loadFailed')))
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    if (accessToken) {
        loadInitialData()
    }

    return () => {
      isMounted = false
    }
  }, [accessToken, t])

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return products.filter((product) => {
      const matchesSearch =
        !search ||
        String(product.name_bn || '').toLowerCase().includes(search) ||
        String(product.name_en || '').toLowerCase().includes(search) ||
        String(product.sku || '').toLowerCase().includes(search)

      const matchesCategory =
        categoryFilter === 'all' ||
        String(product.category) === String(categoryFilter) ||
        String(product.category?.id) === String(categoryFilter)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? product.is_active : !product.is_active)

      return matchesSearch && matchesCategory && matchesStatus
    })
  }, [products, searchTerm, categoryFilter, statusFilter])

  function resetForm() {
    setFormData(initialForm)
    setSelectedImage(null)
    setImagePreview('')
    setEditingProduct(null)
    setFormError('')
    setIsFormOpen(false)
  }

  function openCreateForm() {
    setFormData(initialForm)
    setEditingProduct(null)
    setSelectedImage(null)
    setImagePreview('')
    setFormError('')
    setIsFormOpen(true)
  }

  function openEditForm(product) {
    setEditingProduct(product)
    setFormData({
      name_bn: product.name_bn || '',
      name_en: product.name_en || '',
      sku: product.sku || '',
      slug: product.slug || '',
      category: String(product.category?.id || product.category || ''),
      description_bn: product.description_bn || '',
      description_en: product.description_en || '',
      price: String(product.price ?? ''),
      compare_at_price: String(product.compare_at_price ?? ''),
      stock_quantity: String(product.stock_quantity ?? 0),
      is_active: Boolean(product.is_active),
      is_featured: Boolean(product.is_featured),
    })
    setSelectedImage(null)
    setImagePreview(getImageUrl(product.image))
    setFormError('')
    setIsFormOpen(true)
  }

  function handleFieldChange(event) {
    const { name, value, type, checked } = event.target

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const validTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!validTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setFormError(t('adminProducts.invalidImage'))
      event.target.value = ''
      return
    }

    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setMessage('')

    const price = Number(formData.price)
    const comparePrice =
      formData.compare_at_price === ''
        ? null
        : Number(formData.compare_at_price)
    const stock = Number(formData.stock_quantity)

    if (
      !formData.name_bn.trim() ||
      !formData.name_en.trim() ||
      !formData.sku.trim() ||
      !formData.slug.trim() ||
      !formData.category ||
      !formData.price
    ) {
      setFormError(t('adminProducts.required'))
      return
    }

    if (!Number.isFinite(price) || price < 0.01) {
      setFormError(t('adminProducts.invalidPrice'))
      return
    }

    if (
      comparePrice !== null &&
      (!Number.isFinite(comparePrice) || comparePrice <= price)
    ) {
      setFormError(t('adminProducts.invalidPrice'))
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setFormError(t('adminProducts.invalidStock'))
      return
    }

    try {
      setIsSaving(true)

      const payload = new FormData()

      Object.entries({
        ...formData,
        price: String(price),
        compare_at_price:
          comparePrice === null ? '' : String(comparePrice),
        stock_quantity: String(stock),
      }).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          payload.append(key, String(value))
        }
      })

      if (selectedImage) {
        payload.append('image', selectedImage)
      }

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload)
        setMessage(t('adminProducts.saveSuccess'))
      } else {
        await createProduct(payload)
        setMessage(t('adminProducts.saveSuccess'))
      }

      resetForm()
      await fetchProducts(1)
    } catch (err) {
      setFormError(
        getErrorMessage(err, t('adminProducts.saveFailed')),
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeactivate(product) {
    if (!window.confirm(t('adminProducts.confirmDeactivate'))) return

    try {
      setUpdatingProductId(product.id)
      setMessage('')
      setError('')

      const payload = new FormData()
      payload.append('is_active', 'false')

      await updateProduct(product.id, payload)

      setMessage(t('adminProducts.deactivateSuccess'))
      await fetchProducts(page)
    } catch (err) {
      setError(
        getErrorMessage(err, t('adminProducts.deactivateFailed')),
      )
    } finally {
      setUpdatingProductId(null)
    }
  }

  function clearFilters() {
    setSearchTerm('')
    setCategoryFilter('all')
    setStatusFilter('all')
    setPage(1)
  }

  const activeCount = products.filter((product) => product.is_active).length

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-nexora-green p-3 text-white">
              <Package size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-nexora-charcoal sm:text-3xl">
                {t('adminProducts.title')}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {t('adminProducts.description')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-nexora-green px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            <Plus size={18} />
            {t('adminProducts.addProduct')}
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t('adminProducts.title')}</p>
            <p className="mt-2 text-3xl font-bold text-nexora-charcoal">
              {totalCount}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t('adminProducts.active')}</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {activeCount}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">{t('adminProducts.inactive')}</p>
            <p className="mt-2 text-3xl font-bold text-gray-500">
              {products.length - activeCount}
            </p>
          </div>
        </div>

        {message && (
          <div role="status" className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {isFormOpen && (
          <section className="mb-8 rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-200 p-5 sm:p-6">
              <h2 className="text-xl font-bold text-nexora-charcoal">
                {editingProduct
                  ? t('adminProducts.editProduct')
                  : t('adminProducts.addProduct')}
              </h2>
              <button type="button" onClick={resetForm} aria-label={t('adminProducts.cancel')} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {formError && (
                <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  {t('adminProducts.productImage')}
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  {imagePreview ? (
                    <img src={imagePreview} alt="" className="h-24 w-24 rounded-xl border border-gray-200 object-cover" />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-gray-400">
                      <ImagePlus size={28} />
                    </div>
                  )}
                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:border-nexora-green">
                      <ImagePlus size={17} />
                      {imagePreview ? t('adminProducts.changeImage') : t('adminProducts.uploadImage')}
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden" />
                    </label>
                    <p className="mt-2 text-xs text-gray-500">{t('adminProducts.imageHint')}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ['name_bn', 'nameBn'],
                  ['name_en', 'nameEn'],
                  ['sku', 'sku'],
                  ['slug', 'slug'],
                ].map(([name, labelKey]) => (
                  <div key={name}>
                    <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-gray-700">
                      {t(`adminProducts.${labelKey}`)}
                    </label>
                    <input id={name} name={name} value={formData[name]} onChange={handleFieldChange} required className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/20" />
                  </div>
                ))}

                <div>
                  <label htmlFor="category" className="mb-1.5 block text-sm font-semibold text-gray-700">
                    {t('adminProducts.category')}
                  </label>
                  <select id="category" name="category" value={formData.category} onChange={handleFieldChange} required className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-nexora-green">
                    <option value="">{t('adminProducts.category')}</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {language === 'bn' ? category.name_bn : category.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                {[
                  ['price', 'price'],
                  ['compare_at_price', 'compareAtPrice'],
                  ['stock_quantity', 'stockQuantity'],
                ].map(([name, labelKey]) => (
                  <div key={name}>
                    <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-gray-700">
                      {t(`adminProducts.${labelKey}`)}
                    </label>
                    <input id={name} name={name} type="number" min={name === 'stock_quantity' ? '0' : '0.01'} step={name === 'stock_quantity' ? '1' : '0.01'} value={formData[name]} onChange={handleFieldChange} required={name !== 'compare_at_price'} className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-nexora-green" />
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="description_bn" className="mb-1.5 block text-sm font-semibold text-gray-700">
                    {t('adminProducts.descriptionBn')}
                  </label>
                  <textarea id="description_bn" name="description_bn" rows={4} value={formData.description_bn} onChange={handleFieldChange} className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-nexora-green" />
                </div>
                <div>
                  <label htmlFor="description_en" className="mb-1.5 block text-sm font-semibold text-gray-700">
                    {t('adminProducts.descriptionEn')}
                  </label>
                  <textarea id="description_en" name="description_en" rows={4} value={formData.description_en} onChange={handleFieldChange} className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-nexora-green" />
                </div>
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleFieldChange} className="h-4 w-4 accent-nexora-green" />
                  {t('adminProducts.active')}
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <input type="checkbox" name="is_featured" checked={formData.is_featured} onChange={handleFieldChange} className="h-4 w-4 accent-nexora-green" />
                  {t('adminProducts.featured')}
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={resetForm} className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  {t('adminProducts.cancel')}
                </button>
                <button type="submit" disabled={isSaving} className="rounded-xl bg-nexora-green px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
                  {isSaving ? t('adminProducts.saving') : editingProduct ? t('adminProducts.update') : t('adminProducts.save')}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="relative flex-1">
              <Search size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="search" value={searchTerm}
               onChange={(event) => {
                    setPage(1)
                    setSearchTerm(event.target.value)
                }}
                placeholder={t('adminProducts.searchPlaceholder')} className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-nexora-green" />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-gray-500" />
                <select value={categoryFilter}
                    onChange={(event) => {
                    setPage(1)
                    setCategoryFilter(event.target.value)
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm sm:min-w-40">
                        <option value="all">{t('adminProducts.allCategories')}</option>
                        {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {language === 'bn' ? category.name_bn : category.name_en}
                        </option>
                    ))}
                </select>
              </div>

              <select value={statusFilter}
                    onChange={(event) => {
                        setPage(1)
                        setStatusFilter(event.target.value)
                    }} 
                    className="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm">
                    <option value="all">{t('adminProducts.allStatuses')}</option>
                    <option value="active">{t('adminProducts.active')}</option>
                    <option value="inactive">{t('adminProducts.inactive')}</option>
              </select>
            </div>

            {(searchTerm || categoryFilter !== 'all' || statusFilter !== 'all') && (
              <button type="button" onClick={clearFilters} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:border-nexora-green hover:text-nexora-green">
                {t('adminOrders.clearFilters')}
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-nexora-green" />
              <p className="mt-4 text-sm text-gray-500">{t('adminProducts.loading')}</p>
            </div>
          ) : error ? (
            <div className="m-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Package size={34} className="text-gray-400" />
              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                {products.length === 0 ? t('adminProducts.noProducts') : t('adminProducts.noMatchingProducts')}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {t('adminProducts.noProductsDescription')}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gray-100/80">
                  <tr>
                    {[ 'productImage', 'nameEn', 'sku', 'category', 'price', 'stockQuantity', 'status', 'actions' ].map((key) => (
                      <th key={key} className="px-5 py-4 text-sm font-semibold text-gray-600">
                        {t(`adminProducts.${key}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="transition-colors hover:bg-green-50/60">
                      <td className="px-5 py-4">
                        {getImageUrl(product.image) ? (
                          <img src={getImageUrl(product.image)} alt={product.name_en || ''} className="h-12 w-12 rounded-lg object-cover" />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                            <Package size={20} />
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-gray-800">
                        {language === 'bn' ? product.name_bn : product.name_en}
                        <p className="mt-1 text-xs text-gray-500">
                          {language === 'bn' ? product.name_en : product.name_bn}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{product.sku}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {language === 'bn'
                          ? product.category_name_bn || product.category?.name_bn || product.category
                          : product.category_name_en || product.category?.name_en || product.category}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        ৳{Number(product.price).toLocaleString('en-BD')}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{product.stock_quantity}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {product.is_active ? t('adminProducts.active') : t('adminProducts.inactive')}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => openEditForm(product)} title={t('adminProducts.editProduct')} className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50">
                            <Pencil size={16} />
                          </button>
                          {product.is_active && (
                            <button type="button" onClick={() => handleDeactivate(product)} disabled={updatingProductId === product.id} title={t('adminProducts.delete')} className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50">
                              <Power size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!isLoading && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
              <button type="button" disabled={page <= 1} onClick={() => fetchProducts(page - 1)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40">
                Previous
              </button>
              <span className="text-sm text-gray-600">
                {page} / {totalPages}
              </span>
              <button type="button" disabled={page >= totalPages} onClick={() => fetchProducts(page + 1)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm disabled:opacity-40">
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminProductsPage
