import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import {
  getUserProfile,
  loginUser,
  refreshAccessToken,
  registerUser,
} from '../../services/authService'

const REFRESH_TOKEN_KEY = 'nexora-refresh-token'

const getStoredRefreshToken = () => {
  try {
    return sessionStorage.getItem(REFRESH_TOKEN_KEY)
  } catch {
    return null
  }
}

const saveRefreshToken = (token) => {
  try {
    if (token) {
      sessionStorage.setItem(REFRESH_TOKEN_KEY, token)
    }
  } catch {
    // Ignore sessionStorage errors
  }
}

const removeStoredRefreshToken = () => {
  try {
    sessionStorage.removeItem(REFRESH_TOKEN_KEY)
  } catch {
    // Ignore sessionStorage errors
  }
}
    export const logout = createAsyncThunk(
    'auth/logout',
    async () => {
    removeStoredRefreshToken()
  },
)
export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      return await registerUser(userData)
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { detail: 'Registration failed.' },
      )
    }
  },
)

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const tokens = await loginUser(credentials)
      const user = await getUserProfile(tokens.access)

      saveRefreshToken(tokens.refresh)

      return {
        user,
        access: tokens.access,
        refresh: tokens.refresh,
      }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { detail: 'Login failed.' },
      )
    }
  },
)

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { rejectWithValue }) => {
    const storedRefreshToken = getStoredRefreshToken()

    if (!storedRefreshToken) {
      return null
    }

    try {
      const tokens = await refreshAccessToken(storedRefreshToken)
      const refresh = tokens.refresh || storedRefreshToken

      saveRefreshToken(refresh)

      const user = await getUserProfile(tokens.access)

      return {
        user,
        access: tokens.access,
        refresh,
      }
    } catch (error) {
      removeStoredRefreshToken()

      return rejectWithValue(
        error.response?.data || { detail: 'Session expired.' },
      )
    }
  },
)

const initialState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isInitializing: true,
  isLoading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, access, refresh } = action.payload

      state.user = user || null
      state.accessToken = access
      state.refreshToken = refresh
      state.isAuthenticated = Boolean(access)
      state.error = null
    },

    setUser: (state, action) => {
      state.user = action.payload
    },

    updateTokens: (state, action) => {
      state.accessToken = action.payload.access
      state.refreshToken = action.payload.refresh
      state.isAuthenticated = Boolean(action.payload.access)
    },

    sessionExpired: (state) => {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.isInitializing = false
      state.isLoading = false
      state.error = null
    },

    clearAuthError: (state) => {
        state.error = null
    },
  },


extraReducers: (builder) => {
  builder
    .addCase(register.pending, (state) => {
      state.isLoading = true
      state.error = null
    })
    .addCase(register.fulfilled, (state) => {
      state.isLoading = false
    })
    .addCase(register.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.payload
    })

    .addCase(login.pending, (state) => {
      state.isLoading = true
      state.error = null
    })
    .addCase(login.fulfilled, (state, action) => {
      state.isLoading = false
      state.user = action.payload.user
      state.accessToken = action.payload.access
      state.refreshToken = action.payload.refresh
      state.isAuthenticated = true
      state.error = null
    })
    .addCase(login.rejected, (state, action) => {
      state.isLoading = false
      state.error = action.payload
    })

    .addCase(initializeAuth.pending, (state) => {
      state.isInitializing = true
    })
    .addCase(initializeAuth.fulfilled, (state, action) => {
      state.isInitializing = false

      if (action.payload) {
        state.user = action.payload.user
        state.accessToken = action.payload.access
        state.refreshToken = action.payload.refresh
        state.isAuthenticated = true
      } else {
        state.user = null
        state.accessToken = null
        state.refreshToken = null
        state.isAuthenticated = false
      }
    })
    .addCase(initializeAuth.rejected, (state, action) => {
      state.isInitializing = false
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.error = action.payload
    })
    .addCase(logout.fulfilled, (state) => {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.isInitializing = false
      state.isLoading = false
      state.error = null
    })
},

})

export const {
  setCredentials,
  setUser,
  updateTokens,
  sessionExpired,
  clearAuthError,
} = authSlice.actions

export const selectCurrentUser = (state) => state.auth.user
export const selectAccessToken = (state) => state.auth.accessToken
export const selectIsAuthenticated = (state) =>
  state.auth.isAuthenticated
export const selectAuthLoading = (state) => state.auth.isLoading
export const selectAuthError = (state) => state.auth.error

export default authSlice.reducer
