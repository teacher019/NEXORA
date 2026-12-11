import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { selectAccessToken } from '../features/auth/authSlice'
import { useTranslation } from 'react-i18next'

import {
  Search,
  Filter,
  ClipboardList,
  Clock,
  Package,
  Truck,
  CheckCircle,
  ShoppingBag,
  XCircle,
} from 'lucide-react'

import {
  getOrders,
  updateOrderStatus,
} from '../services/orderService'

const statusOptions = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-purple-100 text-purple-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

function AdminPage() {
  const { t, i18n } = useTranslation()
  const accessToken = useSelector(selectAccessToken)
  const currentLanguage = i18n.language.startsWith('en') ? 'en' : 'bn'

  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(Boolean(accessToken))
  const [error, setError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)

  // Fetch orders from backend
  useEffect(() => {
    let isMounted = true

    async function fetchOrders() {
      try {
        setIsLoading(true)
        setError('')

        const data = await getOrders(accessToken)

        if (isMounted) {
          setOrders(
            Array.isArray(data) ? data : data.results || [],
          )
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              t('adminOrders.loadFailed'),
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    if (accessToken) {
      fetchOrders()
    }

    return () => {
      isMounted = false
    }
  }, [accessToken, t])

  // Dashboard summary statistics
  
  const stats = useMemo(
    () => [
      {
        title: t('adminOrders.totalOrders'),
        value: orders.length,
        icon: ClipboardList,
        color: 'bg-blue-100 text-blue-600',
      },
      {
        title: t('adminOrders.pending'),
        value: orders.filter((order) => order.status === 'pending').length,
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-600',
      },
      {
        title: t('adminOrders.processing'),
        value: orders.filter((order) => order.status === 'processing').length,
        icon: Package,
        color: 'bg-purple-100 text-purple-600',
      },
      {
        title: t('adminOrders.shipped'),
        value: orders.filter((order) => order.status === 'shipped').length,
        icon: Truck,
        color: 'bg-indigo-100 text-indigo-600',
      },
      {
        title: t('adminOrders.delivered'),
        value: orders.filter((order) => order.status === 'delivered').length,
        icon: CheckCircle,
        color: 'bg-green-100 text-green-600',
      },
      {
        title: t('adminOrders.cancelled'),
        value: orders.filter((order) => order.status === 'cancelled').length,
        icon: XCircle,
        color: 'bg-red-100 text-red-600',
      },
    ],
    [orders, t],
  )

  // Update order status through backend API
  async function handleStatusChange(orderId, newStatus) {
    try {
      setUpdatingOrderId(orderId)
      setMessage('')
      setError('')

      await updateOrderStatus(orderId, newStatus, accessToken)

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order,
        ),
      )

      setMessage(t('adminOrders.updateSuccess'))
    } catch (err) {
      setMessage(
        err.response?.data?.detail ||
          t('adminOrders.updateFailed'),
      )
    } finally {
      setUpdatingOrderId(null)
    }
  }

  function handleClearFilters() {
    setSearchTerm('')
    setStatusFilter('all')
  }

  // Search and filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const search = searchTerm.trim().toLowerCase()

      const orderId = String(
        order.order_number || order.id || '',
      ).toLowerCase()

      const customerName = String(
        order.full_name || '',
      ).toLowerCase()

      const matchesSearch =
        !search ||
        orderId.includes(search) ||
        customerName.includes(search)

      const matchesStatus =
        statusFilter === 'all' || order.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [orders, searchTerm, statusFilter])

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-nexora-green p-3 text-white">
              <ShoppingBag size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-nexora-charcoal sm:text-3xl">
                {t('adminDashboard.title')}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t('adminOrders.description')}
              </p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.title}
                className="group rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-nexora-green/30 hover:shadow-lg sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold tracking-wide text-gray-600">
                      {stat.title}
                    </p>

                    <p className="mt-2 text-3xl font-extrabold tracking-tight text-nexora-charcoal sm:text-4xl">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${stat.color}`}
                  >
                    <Icon size={23} strokeWidth={2.2} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Orders Section */}
        <section className="mt-8 rounded-2xl border border-gray-200 bg-white shadow-sm">

          {/* Search & Filter */}
          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

              {/* Search Input */}
              <div className="relative w-full sm:max-w-md">
                <Search
                  size={20}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={t('adminOrders.searchPlaceholder')}
                  className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/20"
                />
              </div>

              {/* Status Filter */}
              <div className="flex w-full items-center gap-3 sm:w-auto">
                <Filter size={20} className="shrink-0 text-gray-500" />

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/20 sm:min-w-48"
                >
                
                  <option value="all">{t('adminOrders.allStatuses')}</option>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {t(`adminOrders.${status}`)}
                    </option>
                  ))}

                </select>
              </div>
            </div>

            {/* Clear Filters */}
            {(searchTerm || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-nexora-green hover:text-nexora-green"
              >
                {t('adminOrders.clearFilters')}
              </button>
            )}
          </div>

          {/* Order Management Header */}
          <div className="border-b border-gray-200 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-nexora-charcoal">
              <h2 className="text-xl font-bold text-nexora-charcoal">
                {t('adminOrders.title')}
              </h2>
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review and manage customer orders.
            </p>
          </div>

          {/* Status Message */}
          {message && (
            <div
              role="status"
              className="mx-5 mt-5 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-700 sm:mx-6"
            >
              {message}
            </div>
          )}

          {/* Loading, Error, Empty and Orders States */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-nexora-green" />

              <p className="mt-4 text-sm text-gray-500">
                {t('adminOrders.loading')}
              </p>
            </div>
          ) : !accessToken ? (
            <div className="m-5 rounded-lg bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
              {t('adminOrders.authRequired')}
            </div>
          ) : error ? (
            <div className="m-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : orders.length === 0 ? (
            /* No Orders At All */
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="rounded-full bg-gray-100 p-4">
                <ClipboardList size={32} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                {t('adminOrders.noOrders')}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {t('adminOrders.noOrdersDescription')}
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            /* No Search or Filter Results */
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="rounded-full bg-gray-100 p-4">
                <Search size={32} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-700">
               {t('adminOrders.noMatchingOrders')}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
               {t('adminOrders.noMatchingDescription')}
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 rounded-xl bg-nexora-green px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            /* Orders Table */
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-100/80">
                  <tr>
                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.orderId')}
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                     {t('adminOrders.customer')}
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.date')}
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.items')}
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.total')}
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.status')}
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.viewDetails')}
                    </th>
                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      {t('adminOrders.updateStatus')}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((order) => {
                    const currentStatus = statusOptions.includes(order.status)
                      ? order.status
                      : 'pending'

                    return (
                      <tr
                        key={order.id}
                        className="transition-colors duration-200 hover:bg-green-50/60"
                      >
                        <td className="px-5 py-4 text-sm font-medium text-nexora-green">
                          {order.order_number || order.id}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {order.full_name || t('adminOrders.notAvailable')}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {order.created_at
                            ? new Date(order.created_at).toLocaleDateString(
                            currentLanguage === 'bn' ? 'bn-BD' : 'en-BD',
                          )
                            : t('adminOrders.notAvailable')}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {order.items?.length || 0}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          ৳{Number(order.total || 0).toLocaleString('en-BD')}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border border-current/10 px-3 py-1.5 text-xs font-bold capitalize tracking-wide ${statusStyles[currentStatus]}`}
                          >
                            {currentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="rounded-lg bg-nexora-green px-3 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
                          >
                            {t('adminOrders.viewDetails')}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={currentStatus}
                            onChange={(event) =>
                              handleStatusChange(order.id, event.target.value)
                            }
                            disabled={updatingOrderId === order.id}
                            aria-label={`${t('adminOrders.updateStatus')} ${order.order_number || order.id}`}
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {t(`adminOrders.${status}`)}
                              </option>
                            ))}

                          </select>

                          {updatingOrderId === order.id && (
                            <span className="ml-2 text-xs text-gray-500">
                              {t('adminOrders.updating')}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      
        {selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
          >
            <div className="invoice-print-area max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
                <div>
                  <h2
                    id="order-details-title"
                    className="text-xl font-bold text-nexora-charcoal"
                  >
                    {t('adminOrders.viewDetails')}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {selectedOrder.order_number || selectedOrder.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const previousTitle = document.title

                    document.title = `NEXORA-Invoice-${selectedOrder.order_number || selectedOrder.id}`

                    window.addEventListener(
                      'afterprint',
                      () => {
                        document.title = previousTitle
                      },
                      { once: true },
                    )

                    window.print()
                  }}
                  className="no-print rounded-lg bg-nexora-green px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                >
                  {t('adminOrders.printInvoice')}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                 className="no-print rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                >
                  {t('adminOrders.close')}
                </button>
              </div>

              <div className="space-y-6 p-5">
                                  <div className="invoice-only mb-6 border-b border-gray-300 pb-5">
                    <h1 className="text-3xl font-extrabold tracking-wide text-nexora-green">
                      NEXORA
                    </h1>

                    <h2 className="mt-3 text-xl font-bold text-gray-800">
                      {t('adminOrders.invoiceTitle')}
                    </h2>

                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <p>
                        <span className="font-semibold">
                          {t('adminOrders.invoiceNumber')}:
                        </span>{' '}
                        {selectedOrder.order_number || selectedOrder.id}
                      </p>

                      <p>
                        <span className="font-semibold">
                          {t('adminOrders.orderDate')}:
                        </span>{' '}
                        {selectedOrder.created_at
                          ? new Date(selectedOrder.created_at).toLocaleDateString(
                              currentLanguage === 'bn' ? 'bn-BD' : 'en-BD',
                            )
                          : t('adminOrders.notAvailable')}
                      </p>
                    </div>
                  </div>
                <section>
                  <h3 className="mb-3 text-lg font-bold text-nexora-charcoal">
                    {t('adminOrders.customerInformation')}
                  </h3>

                  <div className="grid gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
                    <p>
                      <span className="font-semibold">
                        {t('adminOrders.fullName')}:
                      </span>{' '}
                      {selectedOrder.full_name || t('adminOrders.notAvailable')}
                    </p>
                    <p>
                      <span className="font-semibold">
                        {t('adminOrders.phone')}:
                      </span>{' '}
                      {selectedOrder.phone || t('adminOrders.notAvailable')}
                    </p>
                    <p>
                      <span className="font-semibold">
                        {t('adminOrders.email')}:
                      </span>{' '}
                      {selectedOrder.email || t('adminOrders.notAvailable')}
                    </p>
                    <p>
                      <span className="font-semibold">
                        {t('adminOrders.paymentMethod')}:
                      </span>{' '}
                      {selectedOrder.payment_method === 'cod'
                        ? t('adminOrders.cod')
                        : selectedOrder.payment_method || t('adminOrders.notAvailable')}
                    </p>
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-lg font-bold text-nexora-charcoal">
                    {t('adminOrders.shippingAddress')}
                  </h3>

                  <div className="rounded-xl bg-gray-50 p-4">
                    <p>{selectedOrder.address || t('adminOrders.notAvailable')}</p>
                    <p>
                      {selectedOrder.city || ''}
                      {selectedOrder.postal_code
                        ? ` - ${selectedOrder.postal_code}`
                        : ''}
                    </p>
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-lg font-bold text-nexora-charcoal">
                    {t('adminOrders.orderItems')}
                  </h3>

                  <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full min-w-[600px] text-left">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-3 text-sm">{t('adminOrders.product')}</th>
                          <th className="p-3 text-sm">{t('adminOrders.sku')}</th>
                          <th className="p-3 text-sm">{t('adminOrders.unitPrice')}</th>
                          <th className="p-3 text-sm">{t('adminOrders.quantity')}</th>
                          <th className="p-3 text-sm">{t('adminOrders.lineTotal')}</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y">
                        {(selectedOrder.items || []).map((item) => (
                          <tr key={item.id}>
                            <td className="p-3 text-sm">
                              {item.product_name}
                            </td>
                            <td className="p-3 text-sm">
                              {item.sku || '-'}
                            </td>
                            <td className="p-3 text-sm">
                              ৳{Number(item.unit_price || 0).toLocaleString('en-BD')}
                            </td>
                            <td className="p-3 text-sm">
                              {item.quantity}
                            </td>
                            <td className="p-3 text-sm font-semibold">
                              ৳{Number(item.line_total || 0).toLocaleString('en-BD')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <div className="space-y-2 border-t pt-4 text-right">
                  <p className="text-gray-600">
                    {t('adminOrders.subtotal')}:{' '}
                    <span className="font-semibold text-gray-900">
                      ৳{Number(selectedOrder.subtotal || 0).toLocaleString('en-BD')}
                    </span>
                  </p>
                  <p className="text-lg font-bold text-nexora-green">
                    {t('adminOrders.total')}:{' '}
                    ৳{Number(selectedOrder.total || 0).toLocaleString('en-BD')}
                  </p>
                  <div className="invoice-only mt-8 border-t pt-5 text-center text-sm text-gray-600">
                    {t('adminOrders.thankYou')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminPage
