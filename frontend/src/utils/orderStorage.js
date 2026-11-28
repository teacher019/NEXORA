
const ORDERS_STORAGE_KEY = 'nexora-orders'

export function getOrders() {
  try {
    const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY)

    if (!savedOrders) return []

    const orders = JSON.parse(savedOrders)

    return Array.isArray(orders) ? orders : []
  } catch {
    return []
  }
}

export function saveOrder(order) {
  try {
    const orders = getOrders()
    const updatedOrders = [order, ...orders]

    localStorage.setItem(
      ORDERS_STORAGE_KEY,
      JSON.stringify(updatedOrders),
    )

    return true
  } catch {
    return false
  }
}

export function getOrderById(orderId) {
  const orders = getOrders()

  return orders.find((order) => order.id === orderId) || null
}

export function updateOrderStatus(orderId, status) {
  try {
    const allowedStatuses = [
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ]

    if (!allowedStatuses.includes(status)) return false

    const orders = getOrders()
    const orderIndex = orders.findIndex((order) => order.id === orderId)

    if (orderIndex === -1) return false

    orders[orderIndex] = {
      ...orders[orderIndex],
      status,
      updatedAt: new Date().toISOString(),
    }

    localStorage.setItem(
      ORDERS_STORAGE_KEY,
      JSON.stringify(orders),
    )

    return true
  } catch {
    return false
  }
}

export function clearOrders() {
  try {
    localStorage.removeItem(ORDERS_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
