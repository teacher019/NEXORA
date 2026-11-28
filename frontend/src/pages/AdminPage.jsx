
import { useMemo, useState } from 'react'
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
} from '../utils/orderStorage'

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
  const [orders, setOrders] = useState(() => getOrders())
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const stats = useMemo(
    () => [
      {
        title: 'Total Orders',
        value: orders.length,
        icon: ClipboardList,
        color: 'bg-blue-100 text-blue-600',
      },
      {
        title: 'Pending',
        value: orders.filter((order) => order.status === 'pending').length,
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-600',
      },
      {
        title: 'Processing',
        value: orders.filter((order) => order.status === 'processing').length,
        icon: Package,
        color: 'bg-purple-100 text-purple-600',
      },
      {
        title: 'Shipped',
        value: orders.filter((order) => order.status === 'shipped').length,
        icon: Truck,
        color: 'bg-indigo-100 text-indigo-600',
      },
      {
        title: 'Delivered',
        value: orders.filter((order) => order.status === 'delivered').length,
        icon: CheckCircle,
        color: 'bg-green-100 text-green-600',
      },
      {
        title: 'Cancelled',
        value: orders.filter((order) => order.status === 'cancelled').length,
        icon: XCircle,
        color: 'bg-red-100 text-red-600',
      },
    ],
    [orders],
  )

  function handleStatusChange(orderId, newStatus) {
    const success = updateOrderStatus(orderId, newStatus)

    if (success) {
      setOrders(getOrders())
      setMessage('Order status updated successfully.')
    } else {
      setMessage('Unable to update order status. Please try again.')
    }
  }

  function handleClearFilters() {
    setSearchTerm('')
    setStatusFilter('all')
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const search = searchTerm.trim().toLowerCase()

      const orderId = String(order.id || '').toLowerCase()
      const customerName = String(
        order.customer?.fullName || '',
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
                Admin Dashboard
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Manage NEXORA orders and monitor order progress.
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
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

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
                  placeholder="Search by order ID or customer name..."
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
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            {(searchTerm || statusFilter !== 'all') && (
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-nexora-green hover:text-nexora-green"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>

          {/* Order Management Header */}
          <div className="border-b border-gray-200 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-nexora-charcoal">
              Order Management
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

          {/* No Orders At All */}
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="rounded-full bg-gray-100 p-4">
                <ClipboardList size={32} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                No Orders Found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Customer orders will appear here when available.
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (

            /* No Search or Filter Results */
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="rounded-full bg-gray-100 p-4">
                <Search size={32} className="text-gray-400" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-700">
                No Matching Orders
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                No orders match your search or selected status. Try changing your search or filter.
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
                      Order ID
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      Customer
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      Date
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      Items
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      Total
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      Status
                    </th>

                    <th className="px-5 py-4 text-sm font-semibold text-gray-600">
                      Update Status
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
                          {order.id}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {order.customer?.fullName || 'N/A'}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : 'N/A'}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {order.items?.length || 0}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          ৳{Number(
                            order.total ?? order.subtotal ?? 0,
                          ).toLocaleString('en-BD')}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border border-current/10 px-3 py-1.5 text-xs font-bold capitalize tracking-wide ${statusStyles[currentStatus]}`}
                          >
                            {currentStatus}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <select
                            value={currentStatus}
                            onChange={(event) =>
                              handleStatusChange(order.id, event.target.value)
                            }
                            aria-label={`Update status for order ${order.id}`}
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-nexora-green focus:ring-2 focus:ring-nexora-green/20"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminPage
