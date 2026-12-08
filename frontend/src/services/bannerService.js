import apiClient from './apiClient'

export const getBanners = async (params = {}) => {
  const response = await apiClient.get('/banners/', { params })
  return response.data
}

export const getBannerById = async (bannerId) => {
  const response = await apiClient.get(`/banners/${bannerId}/`)
  return response.data
}

export const createBanner = async (bannerData) => {
  const response = await apiClient.post('/banners/', bannerData)
  return response.data
}

export const updateBanner = async (bannerId, bannerData) => {
  const response = await apiClient.patch(
    `/banners/${bannerId}/`,
    bannerData,
  )
  return response.data
}

export const deleteBanner = async (bannerId) => {
  const response = await apiClient.delete(`/banners/${bannerId}/`)
  return response.data
}