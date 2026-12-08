import { useCallback, useEffect, useState } from 'react'

import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  X,
  Images,
  Search,
} from 'lucide-react'

import { selectAccessToken } from '../../features/auth/authSlice'
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
} from '../../services/bannerService'

const initialFormData = {
  title_bn: '',
  title_en: '',
  description_bn: '',
  description_en: '',
  button_text_bn: '',
  button_text_en: '',
  link_url: '',
  is_active: true,
  display_order: '0',
}

function getImageUrl(image) {
  if (!image) return ''
  return typeof image === 'string' ? image : image.url || ''
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data?.detail === 'string') return data.detail

  if (data && typeof data === 'object') {
    const firstValue = Object.values(data)[0]

    if (Array.isArray(firstValue)) return firstValue[0]
    if (typeof firstValue === 'string') return firstValue
  }

  return fallback
}

export default function AdminBannersPage() {
  const { t, i18n } = useTranslation()
  const accessToken = useSelector(selectAccessToken)
  const isEnglish = i18n.language.startsWith('en')

  const [banners, setBanners] = useState([])
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingBanner, setEditingBanner] = useState(null)
  const [formData, setFormData] = useState(initialFormData)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const pageSize = 12
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const loadBanners = useCallback(async (targetPage = page) => {
    if (!accessToken) return

    try {
      const data = await getBanners({ page: targetPage })

      if (Array.isArray(data)) {
        setBanners(data)
        setTotalCount(data.length)
      } else {
        setBanners(data.results || [])
        setTotalCount(data.count || 0)
      }

      setError('')
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          t('adminBanners.loadError', 'Failed to load banners.'),
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, page, t])

    useEffect(() => {
    let isMounted = true

    const fetchBanners = async () => {
      if (!accessToken) return

      try {
        const data = await getBanners({ page })

        if (!isMounted) return

        if (Array.isArray(data)) {
          setBanners(data)
          setTotalCount(data.length)
        } else {
          setBanners(data.results || [])
          setTotalCount(data.count || 0)
        }

        setError('')
      } catch (requestError) {
        if (!isMounted) return

        setError(
          getErrorMessage(
            requestError,
            t('adminBanners.loadError', 'Failed to load banners.'),
          ),
        )
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    fetchBanners()

    return () => {
      isMounted = false
    }
  }, [accessToken, page, t])

  const filteredBanners = banners.filter((banner) => {
    const query = search.trim().toLowerCase()

    if (!query) return true

    return (
      banner.title_bn?.toLowerCase().includes(query) ||
      banner.title_en?.toLowerCase().includes(query)
    )
  })

  const resetForm = () => {
    setFormData(initialFormData)
    setSelectedImage(null)
    setImagePreview('')
    setEditingBanner(null)
    setFormError('')
    setShowForm(false)
  }

  const openCreateForm = () => {
    resetForm()
    setShowForm(true)
    setMessage('')
  }

  const openEditForm = (banner) => {
    setEditingBanner(banner)
    setFormData({
      title_bn: banner.title_bn || '',
      title_en: banner.title_en || '',
      description_bn: banner.description_bn || '',
      description_en: banner.description_en || '',
      button_text_bn: banner.button_text_bn || '',
      button_text_en: banner.button_text_en || '',
      link_url: banner.link_url || '',
      is_active: banner.is_active,
      display_order: String(banner.display_order ?? 0),
    })
    setSelectedImage(null)
    setImagePreview(getImageUrl(banner.image))
    setFormError('')
    setMessage('')
    setShowForm(true)
  }

  const handleFieldChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setFormError(
        t(
          'adminBanners.invalidImage',
          'Please select a JPG, PNG or WebP image.',
        ),
      )
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError(
        t('adminBanners.imageTooLarge', 'Image size must be under 5 MB.'),
      )
      event.target.value = ''
      return
    }

    setFormError('')
    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setMessage('')

    if (!formData.title_bn.trim() || !formData.title_en.trim()) {
      setFormError(
        t('adminBanners.requiredTitles', 'Both banner titles are required.'),
      )
      return
    }

    if (!editingBanner && !selectedImage) {
      setFormError(
        t('adminBanners.imageRequired', 'Please select a banner image.'),
      )
      return
    }

    const payload = new FormData()

    Object.entries(formData).forEach(([key, value]) => {
      payload.append(key, String(value))
    })

    if (selectedImage) {
      payload.append('image', selectedImage)
    }

    try {
      setIsSaving(true)

      if (editingBanner) {
        await updateBanner(editingBanner.id, payload)
        setMessage(
          t('adminBanners.updateSuccess', 'Banner updated successfully.'),
        )
      } else {
        await createBanner(payload)
        setMessage(
          t('adminBanners.createSuccess', 'Banner created successfully.'),
        )
      }

      resetForm()
      await loadBanners(page)
    } catch (requestError) {
      setFormError(
        getErrorMessage(
          requestError,
          t('adminBanners.saveError', 'Failed to save banner.'),
        ),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (banner) => {
    const confirmed = window.confirm(
      t(
        'adminBanners.confirmDelete',
        'Are you sure you want to delete this banner?',
      ),
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await deleteBanner(banner.id)

      setMessage(
        t('adminBanners.deleteSuccess', 'Banner deleted successfully.'),
      )

      const nextPage =
        banners.length === 1 && page > 1 ? page - 1 : page

      if (nextPage !== page) {
        setPage(nextPage)
      } else {
        await loadBanners(page)
      }
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          t('adminBanners.deleteError', 'Failed to delete banner.'),
        ),
      )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-nexora-charcoal dark:text-white">
            <Images className="h-7 w-7 text-nexora-green" />
            {t('adminBanners.title', 'Banners & Featured')}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t(
              'adminBanners.description',
              'Manage homepage promotional banners.',
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-nexora-green px-4 py-2.5 font-semibold text-white hover:opacity-90"
        >
          <Plus size={18} />
          {t('adminBanners.addBanner', 'Add Banner')}
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              {editingBanner
                ? t('adminBanners.editBanner', 'Edit Banner')
                : t('adminBanners.addBanner', 'Add Banner')}
            </h2>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label={t('common.close', 'Close')}
            >
              <X size={20} />
            </button>
          </div>

          {formError && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.titleBn', 'Title (Bengali)')} *
              <input
                name="title_bn"
                value={formData.title_bn}
                onChange={handleFieldChange}
                required
                maxLength={200}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.titleEn', 'Title (English)')} *
              <input
                name="title_en"
                value={formData.title_en}
                onChange={handleFieldChange}
                required
                maxLength={200}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.descriptionBn', 'Description (Bengali)')}
              <textarea
                name="description_bn"
                value={formData.description_bn}
                onChange={handleFieldChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.descriptionEn', 'Description (English)')}
              <textarea
                name="description_en"
                value={formData.description_en}
                onChange={handleFieldChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.buttonTextBn', 'Button Text (Bengali)')}
              <input
                name="button_text_bn"
                value={formData.button_text_bn}
                onChange={handleFieldChange}
                maxLength={100}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.buttonTextEn', 'Button Text (English)')}
              <input
                name="button_text_en"
                value={formData.button_text_en}
                onChange={handleFieldChange}
                maxLength={100}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200 md:col-span-2">
              {t('adminBanners.linkUrl', 'Button Link URL')}
              <input
                name="link_url"
                value={formData.link_url}
                onChange={handleFieldChange}
                maxLength={500}
                placeholder="/products"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminBanners.displayOrder', 'Display Order')}
              <input
                name="display_order"
                type="number"
                min="0"
                value={formData.display_order}
                onChange={handleFieldChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-gray-700 dark:text-gray-200">
              <input
                name="is_active"
                type="checkbox"
                checked={formData.is_active}
                onChange={handleFieldChange}
                className="h-4 w-4 accent-nexora-green"
              />
              {t('adminBanners.active', 'Active')}
            </label>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
              <ImagePlus size={18} />
              {t('adminBanners.bannerImage', 'Banner Image')}
              {!editingBanner && '*'}
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:font-medium dark:text-gray-300 dark:file:bg-gray-800"
            />

            <p className="text-xs text-gray-500">
              {t(
                'adminBanners.imageHint',
                'JPG, PNG or WebP. Maximum size 5 MB.',
              )}
            </p>

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Banner preview"
                className="mt-3 max-h-52 w-full rounded-lg border border-gray-200 object-cover"
              />
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-nexora-green px-5 py-2.5 font-semibold text-white disabled:opacity-60"
            >
              {isSaving
                ? t('common.saving', 'Saving...')
                : editingBanner
                  ? t('common.update', 'Update')
                  : t('common.save', 'Save')}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-200"
            >
              {t('common.cancel', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 dark:border-gray-700 dark:bg-gray-900">
        <Search size={18} className="text-gray-400" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('adminBanners.search', 'Search banners...')}
          className="w-full bg-transparent py-3 text-sm outline-none dark:text-white"
        />
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-gray-500">
          {t('common.loading', 'Loading...')}
        </div>
      ) : filteredBanners.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-14 text-center dark:border-gray-700">
          <Images className="mx-auto mb-3 h-10 w-10 text-gray-400" />
          <p className="font-medium text-gray-600 dark:text-gray-300">
            {search
              ? t('adminBanners.noSearchResults', 'No matching banners found.')
              : t('adminBanners.empty', 'No banners have been added yet.')}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredBanners.map((banner) => (
            <article
              key={banner.id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {getImageUrl(banner.image) ? (
                <img
                  src={getImageUrl(banner.image)}
                  alt={isEnglish ? banner.title_en : banner.title_bn}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 items-center justify-center bg-gray-100 dark:bg-gray-800">
                  <Images className="h-10 w-10 text-gray-400" />
                </div>
              )}

              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">
                      {isEnglish ? banner.title_en : banner.title_bn}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {isEnglish ? banner.title_bn : banner.title_en}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      banner.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {banner.is_active
                      ? t('adminBanners.active', 'Active')
                      : t('adminBanners.inactive', 'Inactive')}
                  </span>
                </div>

                <p className="text-xs text-gray-500">
                  {t('adminBanners.displayOrder', 'Display Order')}:{' '}
                  {banner.display_order}
                </p>

                {banner.link_url && (
                  <p className="truncate text-xs text-gray-500">
                    {banner.link_url}
                  </p>
                )}

                <div className="flex gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => openEditForm(banner)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <Pencil size={15} />
                    {t('common.edit', 'Edit')}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(banner)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                    {t('common.delete', 'Delete')}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            {t('adminBanners.page', 'Page')} {page} / {totalPages}
            {' · '}
            {totalCount} {t('adminBanners.total', 'banners')}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-600 dark:text-white"
            >
              {t('common.previous', 'Previous')}
            </button>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-600 dark:text-white"
            >
              {t('common.next', 'Next')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
