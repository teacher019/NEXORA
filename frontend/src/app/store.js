import { configureStore } from '@reduxjs/toolkit'
import appReducer from './appSlice'
import cartReducer from '../features/cart/cartSlice'

export const store = configureStore({
  reducer: {
    app: appReducer,
    cart: cartReducer,
  },
})

// Persist cart data in localStorage
if (typeof window !== 'undefined') {
  store.subscribe(() => {
    try {
      const cartItems = store.getState().cart.items
      localStorage.setItem('nexora-cart', JSON.stringify(cartItems))
    } catch {
      // Ignore localStorage errors
    }
  })
}