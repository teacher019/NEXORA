import apiClient from './apiClient'

const getAuthConfig = (accessToken) => ({
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
})

export const getOrders = async (accessToken) => {
  const response = await apiClient.get(
    '/orders/',
    getAuthConfig(accessToken),
  )

  return response.data
}

export const getOrderById = async (orderId, accessToken) => {
  const response = await apiClient.get(
    `/orders/${orderId}/`,
    getAuthConfig(accessToken),
  )

  return response.data
}

export const updateOrderStatus = async (
  orderId,
  status,
  accessToken,
) => {
  const response = await apiClient.patch(
    `/orders/${orderId}/`,
    { status },
    getAuthConfig(accessToken),
  )

  return response.data
}

// Create a new customer order through the backend API.
export const createOrder = async (orderData) => {
  const response = await apiClient.post('/orders/', orderData)

  return response.data
}
// Fetch a customer's order using its unique order number.
export const getOrderByNumber = async (orderNumber) => {
  const response = await apiClient.get(
    `/orders/by-number/${encodeURIComponent(orderNumber)}/`,
  )

  return response.data
}