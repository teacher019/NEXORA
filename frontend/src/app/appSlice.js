
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  language: 'bn',
  isLoading: false,
}

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setLanguage: (state, action) => {
      state.language = action.payload
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload
    },
  },
})

export const { setLanguage, setLoading } = appSlice.actions

export default appSlice.reducer
