'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import type { CartItem, Product } from '@/types'
import { toast } from 'sonner'

interface CartContextType {
  cart: CartItem[]
  addToCart: (product: Product, quantity?: number) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  cartCount: number
  cartTotal: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isInitialized, setIsInitialized] = useState(false)

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('mini_tiktok_cart')
      if (stored) {
        setCart(JSON.parse(stored))
      }
    } catch (e) {
      console.error('Error loading cart from localStorage', e)
    } finally {
      setIsInitialized(true)
    }
  }, [])

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('mini_tiktok_cart', JSON.stringify(cart))
    }
  }, [cart, isInitialized])

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        const newQty = existing.quantity + quantity
        if (newQty > product.stock) {
          toast.error(`Cannot add more. Only ${product.stock} items left in stock.`)
          return prev
        }
        toast.success(`Updated ${product.name} quantity to ${newQty}`)
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        )
      }

      if (quantity > product.stock) {
        toast.error(`Cannot add. Only ${product.stock} items left in stock.`)
        return prev
      }

      toast.success(`Added ${product.name} to cart`)
      return [...prev, { product, quantity }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const item = prev.find((i) => i.product.id === productId)
      if (item) {
        toast.info(`Removed ${item.product.name} from cart`)
      }
      return prev.filter((i) => i.product.id !== productId)
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
    setCart((prev) => {
      const item = prev.find((i) => i.product.id === productId)
      if (!item) return prev

      if (quantity <= 0) {
        return prev.filter((i) => i.product.id !== productId)
      }

      if (quantity > item.product.stock) {
        toast.error(`Only ${item.product.stock} items left in stock.`)
        return prev
      }

      return prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    })
  }

  const clearCart = () => {
    setCart([])
  }

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
