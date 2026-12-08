import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  Boxes,
  Package,
  Search,
  RefreshCw,
  Pencil,
  Save,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

import { selectAccessToken } from '../../features/auth/authSlice'
import {
  getProducts,
  updateProduct,
} from '../../services/productService'

const PAGE_SIZE = 12
const LOW_STOCK_THRESHOLD = 5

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

function AdminInventoryPage() {
  const { t, i18n } = useTranslation()
  const accessToken = useSelector(selectAccessToken)
  const language = i18n.language.startsWith('en') ? 'en' : 'bn'

  const [products, setProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [stockFilter, setStockFilter] = useState('all')

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [editingProductId, setEditingProductId] = useState(null)
  const [stockInput, setStockInput] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const loadInventory = useCallback(async () => {
    try {
        if (!accessToken) return

      const firstPage = await getProducts({ page: 1 })

      if (Array.isArray(firstPage)) {
        setProducts(firstPage)
        return
      }

      const allProducts = [...(firstPage.results || [])]
      const totalCount = firstPage.count ?? allProducts.length
      const totalPages = Math.ceil(totalCount / PAGE_SIZE)

      for (let page = 2; page <= totalPages; page += 1) {
        const pageData = await getProducts({ page })
        const pageResults = Array.isArray(pageData)
          ? pageData
          : pageData.results || []

        allProducts.push(...pageResults)
      }

      setProducts(allProducts)
    } catch (err) {
      setError(
        getErrorMessage(err, t('inventory.loadFailed', {
          defaultValue: 'Unable to load inventory.',
        })),
      )
    } finally {
      setIsLoading(false)
    }
  }, [accessToken, t])
  const handleRefresh = () => {
    setIsLoading(true)
    setError('')
    setMessage('')
    loadInventory()
  }
    useEffect(() => {
    Promise.resolve().then(() => loadInventory())
  }, [loadInventory])

  const getStockStatus = (quantity) => {
    const stock = Number(quantity) || 0

    if (stock === 0) return 'outOfStock'
    if (stock <= LOW_STOCK_THRESHOLD) return 'lowStock'
    return 'inStock'
  }

  const stockCounts = useMemo(() => {
    return products.reduce(
      (counts, product) => {
        const status = getStockStatus(product.stock_quantity)

        counts[status] += 1
        return counts
      },
      {
        total: products.length,
        inStock: 0,
        lowStock: 0,
        outOfStock: 0,
      },
    )
  }, [products])

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        [
          product.name_bn,
          product.name_en,
          product.sku,
        ].some((value) => String(value || '').toLowerCase().includes(query))

      const matchesStock =
        stockFilter === 'all' ||
        getStockStatus(product.stock_quantity) === stockFilter

      return matchesSearch && matchesStock
    })
  }, [products, searchTerm, stockFilter])

  const startEditing = (product) => {
    setEditingProductId(product.id)
    setStockInput(String(product.stock_quantity ?? 0))
    setMessage('')
    setError('')
  }

  const cancelEditing = () => {
    setEditingProductId(null)
    setStockInput('')
  }

  const handleStockUpdate = async (productId) => {
    const quantity = Number(stockInput)

    if (
      stockInput.trim() === '' ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      setError(
        t('inventory.invalidStock', {
          defaultValue: 'Enter a valid whole number greater than or equal to zero.',
        }),
      )
      return
    }

    try {
      setIsSaving(true)
      setError('')
      setMessage('')

      await updateProduct(productId, {
        stock_quantity: quantity,
      })

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId
            ? { ...product, stock_quantity: quantity }
            : product,
        ),
      )

      setEditingProductId(null)
      setStockInput('')

      setMessage(
        t('inventory.updateSuccess', {
          defaultValue: 'Stock updated successfully.',
        }),
      )
    } catch (err) {
      setError(
        getErrorMessage(err, t('inventory.updateFailed', {
          defaultValue: 'Unable to update stock.',
        })),
      )
    } finally {
      setIsSaving(false)
    }
  }

  const getProductName = (product) =>
    language === 'bn'
      ? product.name_bn || product.name_en
      : product.name_en || product.name_bn

  const getCategoryName = (product) => {
    const category = product.category

    if (typeof category === 'object' && category !== null) {
      return language === 'bn'
        ? category.name_bn || category.name_en || '-'
        : category.name_en || category.name_bn || '-'
    }

    return product.category_name_en ||
      product.category_name_bn ||
      category ||
      '-'
  }

  const getStatusLabel = (status) => {
    const labels = {
      inStock: t('inventory.inStock', { defaultValue: 'In Stock' }),
      lowStock: t('inventory.lowStock', { defaultValue: 'Low Stock' }),
      outOfStock: t('inventory.outOfStock', { defaultValue: 'Out of Stock' }),
    }

    return labels[status]
  }

  const getStatusClass = (status) => {
    const classes = {
      inStock: 'bg-green-100 text-green-700',
      lowStock: 'bg-amber-100 text-amber-700',
      outOfStock: 'bg-red-100 text-red-700',
    }

    return classes[status]
  }

  const summaryCards = [
    {
      key: 'total',
      label: t('inventory.totalProducts', { defaultValue: 'Total Products' }),
      value: stockCounts.total,
      icon: Package,
      color: 'text-blue-600',
      background: 'bg-blue-50',
    },
    {
      key: 'inStock',
      label: t('inventory.inStock', { defaultValue: 'In Stock' }),
      value: stockCounts.inStock,
      icon: CheckCircle2,
      color: 'text-green-600',
      background: 'bg-green-50',
    },
    {
      key: 'lowStock',
      label: t('inventory.lowStock', { defaultValue: 'Low Stock' }),
      value: stockCounts.lowStock,
      icon: AlertTriangle,
      color: 'text-amber-600',
      background: 'bg-amber-50',
    },
    {
      key: 'outOfStock',
      label: t('inventory.outOfStock', { defaultValue: 'Out of Stock' }),
      value: stockCounts.outOfStock,
      icon: Boxes,
      color: 'text-red-600',
      background: 'bg-red-50',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-100 p-3 text-nexora-green">
                <Boxes size={25} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-nexora-charcoal sm:text-3xl">
                  {t('inventory.title', { defaultValue: 'Inventory Management' })}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  {t('inventory.subtitle', {
                    defaultValue: 'Monitor and manage product stock.',
                  })}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={isLoading ? 'animate-spin' : ''} />
            {t('inventory.refresh', { defaultValue: 'Refresh' })}
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon

            return (
              <div
                key={card.key}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    {card.label}
                  </p>
                  <div className={`rounded-xl p-3 ${card.background} ${card.color}`}>
                    <Icon size={21} />
                  </div>
                </div>
                <p className={`mt-3 text-3xl font-bold ${card.color}`}>
                  {card.value}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {t('inventory.thresholdInfo', {
            defaultValue: 'Low stock alert: 1–5 units. Out of stock: 0 units. In stock: 6 or more units.',
          })}
        </div>

        {message && (
          <div role="status" className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t('inventory.searchPlaceholder', {
                defaultValue: 'Search by product name or SKU...',
              })}
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-nexora-green"
            />
          </div>

          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-nexora-green"
          >
            <option value="all">
              {t('inventory.allStock', { defaultValue: 'All Stock Statuses' })}
            </option>
            <option value="inStock">
              {t('inventory.inStock', { defaultValue: 'In Stock' })}
            </option>
            <option value="lowStock">
              {t('inventory.lowStock', { defaultValue: 'Low Stock' })}
            </option>
            <option value="outOfStock">
              {t('inventory.outOfStock', { defaultValue: 'Out of Stock' })}
            </option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          {isLoading ? (
            <div className="flex min-h-64 items-center justify-center text-sm text-gray-500">
              {t('inventory.loading', { defaultValue: 'Loading inventory...' })}
            </div>
          ) : error && products.length === 0 ? (
            <div className="flex min-h-64 items-center justify-center px-5 text-center text-sm text-gray-500">
              {t('inventory.noData', { defaultValue: 'Inventory data is unavailable.' })}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Package size={38} className="mb-3 text-gray-300" />
              <p className="font-semibold text-gray-700">
                {t('inventory.noProducts', { defaultValue: 'No products found.' })}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-100/80">
                  <tr>
                    {[
                      'product',
                      'sku',
                      'category',
                      'stockQuantity',
                      'stockStatus',
                      'actions',
                    ].map((key) => (
                      <th
                        key={key}
                        className="px-5 py-4 text-sm font-semibold text-gray-600"
                      >
                        {t(`inventory.${key}`, {
                          defaultValue: key,
                        })}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => {
                    const status = getStockStatus(product.stock_quantity)
                    const isEditing = editingProductId === product.id

                    return (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-green-50/60"
                      >
                        <td className="px-5 py-4 text-sm font-medium text-gray-800">
                          {getProductName(product)}
                          <p className="mt-1 text-xs text-gray-500">
                            {language === 'bn' ? product.name_en : product.name_bn}
                          </p>
                          {!product.is_active && (
                            <span className="mt-1 inline-block rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                              {t('inventory.inactive', { defaultValue: 'Inactive' })}
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {product.sku || '-'}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {getCategoryName(product)}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={stockInput}
                              onChange={(event) => setStockInput(event.target.value)}
                              className="w-24 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-nexora-green"
                              aria-label={t('inventory.stockQuantity', {
                                defaultValue: 'Stock Quantity',
                              })}
                            />
                          ) : (
                            product.stock_quantity
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusClass(status)}`}>
                            {getStatusLabel(status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleStockUpdate(product.id)}
                                disabled={isSaving}
                                title={t('inventory.save', { defaultValue: 'Save' })}
                                className="rounded-lg border border-green-200 p-2 text-green-700 hover:bg-green-50 disabled:opacity-50"
                              >
                                <Save size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={isSaving}
                                title={t('inventory.cancel', { defaultValue: 'Cancel' })}
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditing(product)}
                              title={t('inventory.updateStock', {
                                defaultValue: 'Update Stock',
                              })}
                              className="rounded-lg border border-gray-200 p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-4 text-sm text-gray-500">
          {t('inventory.showing', { defaultValue: 'Showing' })}{' '}
          {filteredProducts.length}{' '}
          {t('inventory.of', { defaultValue: 'of' })}{' '}
          {products.length}{' '}
          {t('inventory.products', { defaultValue: 'products' })}
        </p>
      </div>
    </div>
  )
}

export default AdminInventoryPage
