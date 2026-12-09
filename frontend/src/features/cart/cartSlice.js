
import { createSlice } from '@reduxjs/toolkit'

const CART_STORAGE_KEY = 'nexora-cart'


function isValidCartItem(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    (typeof item.id === 'string' || typeof item.id === 'number') &&
    typeof item.name === 'string' &&
    typeof item.category === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    typeof item.image === 'string' &&
    (
      item.stockQuantity === undefined ||
      (
        Number.isSafeInteger(item.stockQuantity) &&
        item.stockQuantity >= 0
      )
    )
  )
}


function loadCart() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)

    if (!savedCart) {
      return []
    }

    const parsedCart = JSON.parse(savedCart)

    if (!Array.isArray(parsedCart)) {
      return []
    }

    return parsedCart.filter(isValidCartItem)
  } catch {
    return []
  }
}

const initialState = {
  items: loadCart(),
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {

addToCart: (state, action) => {
  const product = action.payload

  if (!product || typeof product !== 'object') {
    return
  }

  const requestedQuantity = Number(product.quantity)
  const quantity =
    Number.isSafeInteger(requestedQuantity) && requestedQuantity > 0
      ? requestedQuantity
      : 1

  const stockQuantity = Number(product.stockQuantity)

  if (
    !Number.isSafeInteger(stockQuantity) ||
    stockQuantity <= 0
  ) {
    return
  }

  const newItem = {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    originalPrice: product.originalPrice,
    image: product.image,
    stockQuantity,
    quantity,
  }

  if (!isValidCartItem(newItem)) {
    return
  }

  const existingItem = state.items.find(
    (item) => item.id === product.id,
  )

  if (existingItem) {
    existingItem.stockQuantity = stockQuantity
    existingItem.quantity = Math.min(
      existingItem.quantity + quantity,
      stockQuantity,
    )
  } else {
    state.items.push({
      ...newItem,
      quantity: Math.min(quantity, stockQuantity),
    })
  }
},

removeFromCart: (state, action) => {
  state.items = state.items.filter(
    (item) => item.id !== action.payload,
  )
},


updateQuantity: (state, action) => {
  const payload = action.payload

  if (!payload || typeof payload !== 'object') {
    return
  }

  const { id, quantity } = payload

  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    return
  }

  const item = state.items.find((product) => product.id === id)

  if (item) {
    if (Number.isSafeInteger(item.stockQuantity)) {
      item.quantity = Math.min(quantity, item.stockQuantity)
    } else {
      item.quantity = quantity
    }
  }
},


clearCart: (state) => {
  state.items = []
  },
  },
})

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} = cartSlice.actions

export const selectCartItems = (state) => state.cart.items

export const selectCartItemCount = (state) =>
  state.cart.items.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  )

export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((total, item) => {
    const price = Number(item.price) || 0
    const quantity = Number(item.quantity) || 0

    return total + price * quantity
  }, 0)

export default cartSlice.reducer
