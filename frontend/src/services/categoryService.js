import apiClient from './apiClient'

export const getCategories = async (params = {}) => {
  const response = await apiClient.get('/categories/', { params })
  return response.data
}

export const getCategoryById = async (categoryId) => {
  const response = await apiClient.get(`/categories/${categoryId}/`)
  return response.data
}

export const createCategory = async (categoryData) => {
  const response = await apiClient.post('/categories/', categoryData)
  return response.data
}

export const updateCategory = async (categoryId, categoryData) => {
  const response = await apiClient.patch(
    `/categories/${categoryId}/`,
    categoryData,
  )
  return response.data
}

export const deleteCategory = async (categoryId) => {
  const response = await apiClient.delete(`/categories/${categoryId}/`)
  return response.data
}
