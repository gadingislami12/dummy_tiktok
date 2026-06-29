import { getProducts } from '@/actions/products'
import ProductCard from '@/components/shop/ProductCard'
import ProductsHeader from '@/components/shop/ProductsHeader'

interface PageProps {
  searchParams: Promise<{ q?: string }>
}

export const revalidate = 0

export default async function ProductsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams
  const query = resolvedSearchParams.q || ''
  const products = await getProducts(query)

  return (
    <div className="w-full min-h-screen bg-[#010101] px-4 py-8 md:px-8 pb-20 md:pb-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        
        {/* Title and Search bar client-side controller */}
        <ProductsHeader initialSearch={query} />

        {/* Product Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded-2xl bg-zinc-900/40">
            <h3 className="text-white font-bold text-lg">No Products Found</h3>
            <p className="text-zinc-500 text-sm mt-2 max-w-sm">
              We couldn't find any products in our shop. Try adjusting your search query or check back later!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
