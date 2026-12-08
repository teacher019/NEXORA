import apiClient from './apiClient'

// Fetch products with optional search, filter and ordering.
export const getProducts = async (params = {}) => {
  const response = await apiClient.get('/products/', { params })
  return response.data
}

// Fetch a single product.
export const getProductById = async (productId) => {
  const response = await apiClient.get(`/products/${productId}/`)
  return response.data
}

// Create a new product.
export const createProduct = async (productData) => {
  const response = await apiClient.post('/products/', productData)
  return response.data
}

// Update an existing product.
export const updateProduct = async (productId, productData) => {
  const response = await apiClient.patch(
    `/products/${productId}/`,
    productData,
  )
  return response.data
}

// Delete a product.
export const deleteProduct = async (productId) => {
  const response = await apiClient.delete(`/products/${productId}/`)
  return response.data
}

// Fetch categories for the product form.
export const getCategories = async () => {
  const response = await apiClient.get('/categories/')
  return response.data
}
