'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ShoppingCart } from 'lucide-react'
import type { Product } from '@/types'
import { useCart } from '@/hooks/use-cart'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart()
  const isOutOfStock = product.stock <= 0

  return (
    <div className="group relative flex flex-col bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-[#25F4EE]/30 hover:shadow-[0_0_20px_rgba(37,244,238,0.08)]">
      {/* Product Image */}
      <Link href={`/products/${product.id}`} className="relative aspect-square overflow-hidden bg-zinc-950 block">
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-10">
            <span className="px-3 py-1.5 bg-[#FE2C55]/20 border border-[#FE2C55]/40 text-[#FE2C55] rounded-full text-xs font-bold uppercase tracking-wider">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex-1">
          <Link href={`/products/${product.id}`}>
            <h3 className="text-white font-bold text-sm leading-tight hover:text-[#25F4EE] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-zinc-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {product.description || 'No description available.'}
          </p>
        </div>

        {/* Price, Stock and Actions Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
          <div>
            <p className="text-[#25F4EE] font-black text-base">${product.price}</p>
            <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
              Stock: <span className={product.stock < 5 ? 'text-[#FE2C55] font-bold animate-pulse' : ''}>{product.stock}</span>
            </p>
          </div>

          <button
            onClick={() => addToCart(product, 1)}
            disabled={isOutOfStock}
            className={`p-2.5 rounded-xl border transition-all duration-300 ${
              isOutOfStock
                ? 'bg-zinc-800 border-zinc-800 text-zinc-600 cursor-not-allowed'
                : 'bg-[#FE2C55] border-[#FE2C55] text-white hover:bg-[#e12246] hover:scale-105 active:scale-95 shadow-md shadow-[#FE2C55]/20 cursor-pointer'
            }`}
            title="Add to Cart"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
