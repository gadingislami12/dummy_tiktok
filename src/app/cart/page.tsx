'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart, ShoppingBag, Plus, Minus, Trash2, ArrowRight, CheckCircle, RefreshCw } from 'lucide-react'
import { useCart } from '@/hooks/use-cart'

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart, cartCount, cartTotal } = useCart()
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  const handleCheckout = () => {
    setIsCheckingOut(true)
    // Simulate payment transaction checkout processing
    setTimeout(() => {
      setIsCheckingOut(false)
      setShowSuccessModal(true)
      clearCart()
    }, 2000)
  }

  return (
    <div className="w-full min-h-screen bg-[#010101] px-4 py-8 md:px-8 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        {/* Title Header */}
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
            <ShoppingCart className="w-8 h-8 text-[#FE2C55]" />
            <span>Shopping Cart</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1 leading-normal font-mono uppercase tracking-wider">
            Review items, select quantities, and finalize order
          </p>
        </div>

        {cart.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Side: Items List */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-4 bg-zinc-900 border border-white/5 p-4 rounded-2xl"
                >
                  {/* Thumbnail */}
                  <Link href={`/products/${item.product.id}`} className="relative w-16 h-16 md:w-20 md:h-20 aspect-square rounded-xl overflow-hidden bg-zinc-950 flex-shrink-0 border border-white/5">
                    <Image
                      src={item.product.image_url}
                      alt={item.product.name}
                      fill
                      sizes="(max-width: 768px) 80px, 80px"
                      className="object-cover"
                    />
                  </Link>

                  {/* Name and Price */}
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.product.id}`} className="hover:text-[#25F4EE] transition-colors">
                      <h3 className="text-white text-sm font-bold truncate">{item.product.name}</h3>
                    </Link>
                    <p className="text-[#25F4EE] text-xs font-mono font-bold mt-1">${item.product.price}</p>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Stock limit: {item.product.stock}</p>
                  </div>

                  {/* Qty Modifiers */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="p-1 rounded-lg border border-white/10 hover:bg-white/5 active:scale-95 disabled:opacity-40 transition-all text-white cursor-pointer"
                      aria-label={`Decrease quantity of ${item.product.name}`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-white font-bold font-mono text-sm w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="p-1 rounded-lg border border-white/10 hover:bg-white/5 active:scale-95 disabled:opacity-40 transition-all text-white cursor-pointer"
                      aria-label={`Increase quantity of ${item.product.name}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-2.5 rounded-xl border border-white/5 text-zinc-400 hover:text-[#FE2C55] hover:bg-[#FE2C55]/10 hover:border-[#FE2C55]/30 active:scale-95 transition-all cursor-pointer"
                    title="Remove item"
                    aria-label={`Remove ${item.product.name} from cart`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Right Side: Order Summary */}
            <div className="lg:col-span-4 bg-zinc-900 border border-white/5 rounded-2xl p-6 shadow-lg flex flex-col gap-6">
              <h2 className="text-white text-base font-bold pb-3 border-b border-white/5">Order Summary</h2>

              <div className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Total Items</span>
                  <span className="text-white font-mono">{cartCount} items</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Shipping</span>
                  <span className="text-green-400 font-mono uppercase font-bold text-xs">Free</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-white/5 mt-2">
                  <span className="text-white font-bold">Total Price</span>
                  <span className="text-[#25F4EE] text-xl font-black">${cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#FE2C55] hover:bg-[#e12246] active:scale-98 text-white font-bold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
              >
                {isCheckingOut ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Empty Cart State */
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded-2xl bg-zinc-900/40">
            <div className="p-4 rounded-full bg-zinc-950 border border-white/5 text-zinc-600 mb-4">
              <ShoppingBag className="w-12 h-12" />
            </div>
            <h2 className="text-white text-xl font-bold">Your Cart is Empty</h2>
            <p className="text-zinc-500 text-sm mt-2 max-w-sm">
              It looks like you haven't added any products to your cart yet. Head over to our catalog to discover amazing products!
            </p>
            <Link
              href="/products"
              className="mt-6 px-6 py-3 bg-[#FE2C55] hover:bg-[#e12246] active:scale-95 text-white text-xs font-bold rounded-xl transition-all shadow-md"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </div>

      {/* Success Modal Overlay */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-zinc-900 border border-white/10 rounded-3xl p-6 md:p-8 max-w-sm w-full text-center shadow-2xl relative overflow-hidden">
            {/* Decorative background glow */}
            <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-[#25F4EE]/10 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-[#FE2C55]/10 blur-2xl pointer-events-none" />

            <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-full w-fit mx-auto mb-4 animate-bounce">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h3 className="text-white font-black text-xl">Order Completed!</h3>
            <p className="text-zinc-400 text-xs mt-3 leading-relaxed">
              Thank you for shopping with us! Your mock transaction was successful. An email confirmation has been sent to your inbox.
            </p>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="mt-6 w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              aria-label="Close successful checkout confirmation dialog"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
