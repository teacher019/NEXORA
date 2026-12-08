import apiClient from './apiClient'

export const registerUser = async (userData) => {
  const response = await apiClient.post(
    '/accounts/register/',
    userData,
  )

  return response.data
}

export const loginUser = async (credentials) => {
  const response = await apiClient.post(
    '/accounts/login/',
    credentials,
  )

  return response.data
}

export const getUserProfile = async (accessToken) => {
  const response = await apiClient.get(
    '/accounts/profile/',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )

  return response.data
}

export const refreshAccessToken = async (refreshToken) => {
  const response = await apiClient.post(
    '/accounts/token/refresh/',
    {
      refresh: refreshToken,
    },
  )

  return response.data
}
