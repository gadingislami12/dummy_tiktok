import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ShoppingBag, Truck, ShieldCheck, RefreshCw } from 'lucide-react'
import { getProductById } from '@/actions/products'
import ProductDetailClient from '@/components/shop/ProductDetailClient'

interface PageProps {
  params: Promise<{ id: string }>
}

export const revalidate = 0

export default async function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = await params
  const product = await getProductById(resolvedParams.id)

  if (!product) {
    notFound()
  }

  return (
    <div className="w-full min-h-screen bg-[#010101] px-4 py-8 md:px-8 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        {/* Back Link */}
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </Link>

        {/* Product Info Block (Split layout) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-zinc-900 border border-white/5 rounded-3xl p-6 md:p-8 shadow-xl">
          {/* Left Column: Image */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-zinc-950 border border-white/5">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right Column: Information & Actions */}
          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white leading-tight">
                {product.name}
              </h1>

              {/* Price & Stock Badge */}
              <div className="flex items-baseline gap-4 mt-3">
                <span className="text-[#25F4EE] text-2xl font-black">${product.price}</span>
                {product.stock > 0 ? (
                  <span className="px-2 py-0.5 bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-bold rounded-md font-mono">
                    IN STOCK
                  </span>
                ) : (
                  <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-[#FE2C55] text-[10px] font-bold rounded-md font-mono">
                    OUT OF STOCK
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="mt-6 border-t border-white/5 pt-4">
                <h3 className="text-white text-xs uppercase tracking-wider font-bold text-zinc-400">
                  Description
                </h3>
                <p className="text-zinc-300 text-sm mt-2 leading-relaxed whitespace-pre-line">
                  {product.description || 'This product does not have a description.'}
                </p>
              </div>
            </div>

            {/* Client-side actions: Quantity Selector & Add to Cart */}
            <ProductDetailClient product={product} />

            {/* Reassurance Badges */}
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/5 pt-4 text-[10px] text-zinc-500 font-mono">
              <div className="flex flex-col items-center text-center p-2 rounded-xl bg-zinc-950/40">
                <Truck className="w-4 h-4 text-[#25F4EE] mb-1" />
                <span>Fast Shipping</span>
              </div>
              <div className="flex flex-col items-center text-center p-2 rounded-xl bg-zinc-950/40">
                <ShieldCheck className="w-4 h-4 text-[#25F4EE] mb-1" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex flex-col items-center text-center p-2 rounded-xl bg-zinc-950/40">
                <RefreshCw className="w-4 h-4 text-[#25F4EE] mb-1 animate-spin-slow" />
                <span>Easy Returns</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
