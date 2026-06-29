import Link from 'next/link'
import { LayoutDashboard, Film, ShoppingBag } from 'lucide-react'

export const revalidate = 0

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full min-h-screen bg-[#010101] text-white">
      {/* Admin Top Header Navigation */}
      <header className="border-b border-white/5 bg-zinc-950/40 backdrop-blur-md sticky top-0 z-30 px-4 py-4 md:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
              <span className="px-2 py-0.5 bg-[#FE2C55] text-white text-[10px] rounded font-black tracking-widest uppercase">Admin</span>
              <span>Dashboard Portal</span>
            </h1>
            <p className="text-[10px] text-zinc-500 font-mono mt-0.5 uppercase tracking-wider">
              Manage video posts, edit retail products, and attach links
            </p>
          </div>

          <nav className="flex gap-2">
            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-white/5 bg-zinc-900 text-zinc-300 hover:text-white transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Summary</span>
            </Link>
            <Link
              href="/admin/posts"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-white/5 bg-zinc-900 text-zinc-300 hover:text-white transition-colors"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Manage Posts</span>
            </Link>
            <Link
              href="/admin/products"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-white/5 bg-zinc-900 text-zinc-300 hover:text-white transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Manage Products</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Admin Area */}
      <main className="px-4 py-8 md:px-8 max-w-6xl mx-auto">
        {children}
      </main>
    </div>
  )
}
