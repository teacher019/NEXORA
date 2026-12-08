import axios from 'axios'
import { updateTokens, sessionExpired } from '../features/auth/authSlice'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

let authStore = null
let refreshPromise = null

export const configureApiAuth = (store) => {
  authStore = store
}

const getStoredRefreshToken = () => {
  try {
    return sessionStorage.getItem('nexora-refresh-token')
  } catch {
    return null
  }
}

const saveRefreshToken = (token) => {
  try {
    if (token) {
      sessionStorage.setItem('nexora-refresh-token', token)
    }
  } catch {
    // Ignore storage errors
  }
}

const removeRefreshToken = () => {
  try {
    sessionStorage.removeItem('nexora-refresh-token')
  } catch {
    // Ignore storage errors
  }
}

const refreshTokens = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = getStoredRefreshToken()

      if (!refresh) {
        throw new Error('No refresh token available.')
      }

      // Use plain axios to avoid interceptor recursion.
      const response = await axios.post(
        `${API_BASE_URL}/accounts/token/refresh/`,
        { refresh },
        {
          timeout: 15000,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        },
      )

      const access = response.data.access
      const newRefresh = response.data.refresh || refresh

      saveRefreshToken(newRefresh)

      authStore?.dispatch(
        updateTokens({
          access,
          refresh: newRefresh,
        }),
      )

      return access
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}


apiClient.interceptors.request.use(
  (config) => {
    const accessToken = authStore?.getState().auth.accessToken

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }

    return config
  },

  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/accounts/token/refresh/')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const newAccessToken = await refreshTokens()

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return apiClient(originalRequest)
    } catch (refreshError) {
      removeRefreshToken()
      authStore?.dispatch(sessionExpired())

      return Promise.reject(refreshError)
    }
  },
)

export default apiClient