import Link from 'next/link'
import { Film, ShoppingBag, Plus, Sparkles, Heart, User, Calendar } from 'lucide-react'
import { getPosts } from '@/actions/posts'
import { getProducts } from '@/actions/products'

export const revalidate = 0

export default async function AdminPage() {
  const posts = await getPosts()
  const products = await getProducts()

  const totalLikes = posts.reduce((sum, p) => sum + p.likes_count, 0)
  const lowStockProducts = products.filter((p) => p.stock < 5).length

  const stats = [
    { name: 'Total Posts', value: posts.length, icon: Film, color: 'text-[#FE2C55]', bg: 'bg-[#FE2C55]/10' },
    { name: 'Total Products', value: products.length, icon: ShoppingBag, color: 'text-[#25F4EE]', bg: 'bg-[#25F4EE]/10' },
    { name: 'Accumulated Likes', value: totalLikes, icon: Heart, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { name: 'Low Stock Alerts', value: lowStockProducts, icon: Sparkles, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  ]

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-[#FE2C55]/5 border border-white/5 p-6 rounded-3xl relative overflow-hidden">
        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[#FE2C55]/10 scale-150 pointer-events-none hidden md:block">
          <Sparkles className="w-32 h-32" />
        </div>
        <h2 className="text-xl md:text-2xl font-black text-white">System Diagnostics Summary</h2>
        <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed max-w-xl">
          Use the sub-navigation tabs to manage active database records. You can insert new video uploads, update product pricing metadata, and link posts to specific items.
        </p>
      </div>

      {/* Grid of stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.name} className="bg-zinc-900 border border-white/5 p-5 rounded-2xl flex items-center gap-4 shadow-md">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} flex-shrink-0`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">{stat.name}</p>
                <p className="text-white text-2xl font-black mt-1 font-mono">{stat.value}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
        {/* Recent Posts */}
        <div className="bg-zinc-900 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <Film className="w-4 h-4 text-[#FE2C55]" />
                <span>Recent Posts</span>
              </h3>
              <Link href="/admin/posts" className="text-xs text-[#25F4EE] hover:underline font-bold">
                View All
              </Link>
            </div>

            {posts.length > 0 ? (
              <div className="flex flex-col gap-3">
                {posts.slice(0, 4).map((post) => (
                  <div key={post.id} className="flex items-center gap-3 bg-zinc-950/60 p-2.5 rounded-xl border border-white/5 text-xs">
                    <div className="w-10 h-10 bg-zinc-900 rounded overflow-hidden flex-shrink-0 border border-white/10">
                      {post.media_url.match(/\.(mp4|webm|ogg|mov|avi)$/i) || post.media_url.includes('video') ? (
                        <video src={post.media_url} className="w-full h-full object-cover" muted playsInline />
                      ) : (
                        <img src={post.media_url} alt={post.caption} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold truncate">@{post.author}</p>
                      <p className="text-zinc-400 truncate mt-0.5">{post.caption}</p>
                    </div>
                    <div className="text-zinc-500 font-mono text-[9px] text-right">
                      {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-zinc-500 text-xs">No posts uploaded yet.</div>
            )}
          </div>

          <Link
            href="/admin/posts"
            className="mt-6 w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#FE2C55] hover:bg-[#e12246] text-white text-xs font-bold rounded-xl transition-colors shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Post</span>
          </Link>
        </div>

        {/* Recent Products */}
        <div className="bg-zinc-900 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
              <h3 className="text-white font-bold text-sm flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#25F4EE]" />
                <span>Recent Products</span>
              </h3>
              <Link href="/admin/products" className="text-xs text-[#25F4EE] hover:underline font-bold">
                View All
              </Link>
            </div>

            {products.length > 0 ? (
              <div className="flex flex-col gap-3">
                {products.slice(0, 4).map((product) => (
                  <div key={product.id} className="flex items-center gap-3 bg-zinc-950/60 p-2.5 rounded-xl border border-white/5 text-xs">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded bg-zinc-900 flex-shrink-0 border border-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold truncate">{product.name}</p>
                      <p className="text-[#25F4EE] font-mono mt-0.5 font-bold">${product.price}</p>
                    </div>
                    <div className="text-zinc-500 font-mono text-[10px]">
                      Stock: <span className="font-bold text-white">{product.stock}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-zinc-500 text-xs">No products added yet.</div>
            )}
          </div>

          <Link
            href="/admin/products"
            className="mt-6 w-full flex items-center justify-center gap-1.5 py-2.5 bg-zinc-800 border border-white/5 hover:bg-zinc-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
