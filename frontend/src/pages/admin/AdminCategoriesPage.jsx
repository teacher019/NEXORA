
import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  FolderTree,
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
} from 'lucide-react'

import { selectAccessToken } from '../../features/auth/authSlice'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../services/categoryService'

const initialFormData = {
  name_bn: '',
  name_en: '',
  slug: '',
  description_bn: '',
  description_en: '',
  is_active: true,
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

export default function AdminCategoriesPage() {
  const { t, i18n } = useTranslation()
  const accessToken = useSelector(selectAccessToken)
  const isEnglish = i18n.language.startsWith('en')

  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState(initialFormData)
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const pageSize = 12
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const loadCategories = useCallback(async (targetPage = page) => {
    if (!accessToken) return

    try {
        const data = await getCategories({ page: targetPage })

      if (Array.isArray(data)) {
        setCategories(data)
        setTotalCount(data.length)
      } else {
        setCategories(data.results || [])
        setTotalCount(data.count || 0)
      }

      setError('')
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          t('adminCategories.loadError', 'Failed to load categories.'),
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, page, t])

  useEffect(() => {
  let isMounted = true

  const fetchCategories = async () => {
    if (!accessToken) {
      if (isMounted) {
        setCategories([])
        setTotalCount(0)
        setIsLoading(false)
      }
      return
    }

    try {
      const data = await getCategories({ page })

      if (!isMounted) return

      if (Array.isArray(data)) {
        setCategories(data)
        setTotalCount(data.length)
      } else {
        setCategories(data.results || [])
        setTotalCount(data.count || 0)
      }

      setError('')
    } catch (requestError) {
      if (isMounted) {
        setError(
          getErrorMessage(
            requestError,
            t('adminCategories.loadError', 'Failed to load categories.'),
          ),
        )
      }
    } finally {
      if (isMounted) {
        setIsLoading(false)
      }
    }
  }

  fetchCategories()

  return () => {
    isMounted = false
  }
}, [accessToken, page, t])

  const filteredCategories = categories.filter((category) => {
    const query = search.trim().toLowerCase()

    const matchesSearch =
      !query ||
      category.name_bn?.toLowerCase().includes(query) ||
      category.name_en?.toLowerCase().includes(query) ||
      category.slug?.toLowerCase().includes(query)

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && category.is_active) ||
      (statusFilter === 'inactive' && !category.is_active)

    return matchesSearch && matchesStatus
  })

  const resetForm = () => {
    setFormData(initialFormData)
    setSelectedImage(null)
    setImagePreview('')
    setEditingCategory(null)
    setFormError('')
    setShowForm(false)
  }

  const openCreateForm = () => {
    resetForm()
    setShowForm(true)
    setMessage('')
  }

  const openEditForm = (category) => {
    setEditingCategory(category)

    setFormData({
      name_bn: category.name_bn || '',
      name_en: category.name_en || '',
      slug: category.slug || '',
      description_bn: category.description_bn || '',
      description_en: category.description_en || '',
      is_active: category.is_active,
    })

    setSelectedImage(null)
    setImagePreview(getImageUrl(category.image))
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
          'adminCategories.invalidImage',
          'Please select a JPG, PNG or WebP image.',
        ),
      )
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError(
        t(
          'adminCategories.imageTooLarge',
          'Image size must be under 5 MB.',
        ),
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

    if (
      !formData.name_bn.trim() ||
      !formData.name_en.trim() ||
      !formData.slug.trim()
    ) {
      setFormError(
        t(
          'adminCategories.requiredNames',
          'Bengali name, English name and slug are required.',
        ),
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

      if (editingCategory) {
        await updateCategory(editingCategory.id, payload)
        setMessage(
          t(
            'adminCategories.updateSuccess',
            'Category updated successfully.',
          ),
        )
      } else {
        await createCategory(payload)
        setMessage(
          t(
            'adminCategories.createSuccess',
            'Category created successfully.',
          ),
        )
      }

      resetForm()
      await loadCategories(page)
    } catch (requestError) {
      setFormError(
        getErrorMessage(
          requestError,
          t('adminCategories.saveError', 'Failed to save category.'),
        ),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      t(
        'adminCategories.confirmDelete',
        'Are you sure you want to delete this category?',
      ),
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await deleteCategory(category.id)

      setMessage(
        t(
          'adminCategories.deleteSuccess',
          'Category deleted successfully.',
        ),
      )

      const nextPage =
        categories.length === 1 && page > 1 ? page - 1 : page

      if (nextPage !== page) {
        setPage(nextPage)
      } else {
        await loadCategories(page)
      }
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          t('adminCategories.deleteError', 'Failed to delete category.'),
        ),
      )
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-nexora-charcoal dark:text-white">
            <FolderTree className="h-7 w-7 text-nexora-green" />
            {t('adminCategories.title', 'Category Management')}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {t(
              'adminCategories.description',
              'Create and manage product categories.',
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-nexora-green px-4 py-2.5 font-semibold text-white hover:opacity-90"
        >
          <Plus size={18} />
          {t('adminCategories.addCategory', 'Add Category')}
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
              {editingCategory
                ? t('adminCategories.editCategory', 'Edit Category')
                : t('adminCategories.addCategory', 'Add Category')}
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
              {t('adminCategories.nameBn', 'Name (Bengali)')} *
              <input
                name="name_bn"
                value={formData.name_bn}
                onChange={handleFieldChange}
                required
                maxLength={150}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminCategories.nameEn', 'Name (English)')} *
              <input
                name="name_en"
                value={formData.name_en}
                onChange={handleFieldChange}
                required
                maxLength={150}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200 md:col-span-2">
              {t('adminCategories.slug', 'Slug')} *
              <input
                name="slug"
                value={formData.slug}
                onChange={handleFieldChange}
                required
                maxLength={180}
                placeholder="electronics"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminCategories.descriptionBn', 'Description (Bengali)')}
              <textarea
                name="description_bn"
                value={formData.description_bn}
                onChange={handleFieldChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-gray-600 dark:bg-gray-800"
              />
            </label>

            <label className="space-y-1 text-sm font-medium text-gray-700 dark:text-gray-200">
              {t('adminCategories.descriptionEn', 'Description (English)')}
              <textarea
                name="description_en"
                value={formData.description_en}
                onChange={handleFieldChange}
                rows={3}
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
              {t('adminCategories.active', 'Active')}
            </label>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
              <ImagePlus size={18} />
              {t('adminCategories.categoryImage', 'Category Image')}
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:font-medium dark:text-gray-300 dark:file:bg-gray-800"
            />

            <p className="text-xs text-gray-500">
              {t(
                'adminCategories.imageHint',
                'JPG, PNG or WebP. Maximum 5 MB.',
              )}
            </p>

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Category preview"
                className="mt-3 h-40 w-40 rounded-lg border border-gray-200 object-cover"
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
                : editingCategory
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 dark:border-gray-700 dark:bg-gray-900">
          <Search size={18} className="text-gray-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('adminCategories.search', 'Search categories...')}
            className="w-full bg-transparent py-3 text-sm outline-none dark:text-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="all">
            {t('adminCategories.allStatus', 'All Statuses')}
          </option>
          <option value="active">
            {t('adminCategories.active', 'Active')}
          </option>
          <option value="inactive">
            {t('adminCategories.inactive', 'Inactive')}
          </option>
        </select>
      </div>

      {isLoading ? (
        <div className="py-12 text-center text-gray-500">
          {t('common.loading', 'Loading...')}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-14 text-center dark:border-gray-700">
          <FolderTree className="mx-auto mb-3 h-10 w-10 text-gray-400" />
          <p className="font-medium text-gray-600 dark:text-gray-300">
            {search || statusFilter !== 'all'
              ? t(
                  'adminCategories.noSearchResults',
                  'No matching categories found.',
                )
              : t(
                  'adminCategories.empty',
                  'No categories have been added yet.',
                )}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCategories.map((category) => (
            <article
              key={category.id}
              className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900"
            >
              {getImageUrl(category.image) ? (
                <img
                  src={getImageUrl(category.image)}
                  alt={isEnglish ? category.name_en : category.name_bn}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 items-center justify-center bg-gray-100 dark:bg-gray-800">
                  <FolderTree className="h-10 w-10 text-gray-400" />
                </div>
              )}

              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">
                      {isEnglish ? category.name_en : category.name_bn}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {isEnglish ? category.name_bn : category.name_en}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      category.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {category.is_active
                      ? t('adminCategories.active', 'Active')
                      : t('adminCategories.inactive', 'Inactive')}
                  </span>
                </div>

                <p className="truncate text-xs text-gray-500">
                  Slug: {category.slug}
                </p>

                <div className="flex gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => openEditForm(category)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <Pencil size={15} />
                    {t('common.edit', 'Edit')}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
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
            {t('adminCategories.page', 'Page')} {page} / {totalPages}
            {' · '}
            {totalCount} {t('adminCategories.total', 'categories')}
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
