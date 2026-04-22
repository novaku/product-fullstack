import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { cartApi } from '../api/client'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) { setCart(null); return }
    try {
      setLoading(true)
      const res = await cartApi.get()
      setCart(res.data)
    } catch {
      setCart(null)
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  const addItem = useCallback(async (productId, quantity = 1) => {
    const res = await cartApi.addItem({ product_id: productId, quantity })
    setCart(res.data)
    return res.data
  }, [])

  const updateQuantity = useCallback(async (itemId, quantity) => {
    const res = await cartApi.updateItem(itemId, { quantity })
    setCart(res.data)
    return res.data
  }, [])

  const removeItem = useCallback(async (itemId) => {
    const res = await cartApi.deleteItem(itemId)
    setCart(res.data)
    return res.data
  }, [])

  const clearCart = useCallback(async () => {
    await cartApi.clear()
    setCart(null)
  }, [])

  const cartCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0
  const cartTotal = cart?.items?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) ?? 0

  return (
    <CartContext.Provider value={{
      cart, loading, cartCount, cartTotal,
      fetchCart, addItem, updateQuantity, removeItem, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
