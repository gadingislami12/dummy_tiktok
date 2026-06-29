'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingCart, ShoppingBag, Plus, Minus } from 'lucide-react'
import type { Product } from '@/types'
import { useCart } from '@/hooks/use-cart'

interface ProductDetailClientProps {
  product: Product
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter()
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)

  const isOutOfStock = product.stock <= 0

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity((q) => q + 1)
    }
  }

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1)
    }
  }

  const handleAddToCart = () => {
    addToCart(product, quantity)
  }

  const handleBuyNow = () => {
    addToCart(product, quantity)
    router.push('/cart')
  }

  return (
    <div className="mt-8 flex flex-col gap-4 border-t border-white/5 pt-6">
      {/* Quantity Selector */}
      {!isOutOfStock && (
        <div className="flex items-center justify-between bg-zinc-950 border border-white/5 px-4 py-3 rounded-2xl">
          <span className="text-zinc-400 text-sm font-semibold">Quantity</span>
          <div className="flex items-center gap-4">
            <button
              onClick={handleDecrement}
              disabled={quantity <= 1}
              className="p-1 rounded-lg border border-white/10 hover:bg-white/5 active:scale-95 disabled:opacity-40 transition-all text-white cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-white font-bold font-mono text-sm w-6 text-center">
              {quantity}
            </span>
            <button
              onClick={handleIncrement}
              disabled={quantity >= product.stock}
              className="p-1 rounded-lg border border-white/10 hover:bg-white/5 active:scale-95 disabled:opacity-40 transition-all text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-sm border transition-all duration-300 ${
            isOutOfStock
              ? 'bg-zinc-800 border-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-zinc-900 border-white/10 text-white hover:bg-zinc-800 active:scale-95 cursor-pointer hover:border-white/20'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>

        <button
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-sm transition-all duration-300 ${
            isOutOfStock
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : 'bg-[#FE2C55] hover:bg-[#e12246] active:scale-95 text-white shadow-lg shadow-[#FE2C55]/20 cursor-pointer'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Buy Now</span>
        </button>
      </div>
    </div>
  )
}
