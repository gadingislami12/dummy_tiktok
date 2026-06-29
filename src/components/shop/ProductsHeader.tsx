'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, ShoppingBag, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface ProductsHeaderProps {
  initialSearch: string
}

export default function ProductsHeader({ initialSearch }: ProductsHeaderProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchVal, setSearchVal] = useState(initialSearch)
  const [isPending, startTransition] = useTransition()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (searchVal.trim()) {
        params.set('q', searchVal.trim())
      } else {
        params.delete('q')
      }
      router.push(`/products?${params.toString()}`)
    })
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
          <ShoppingBag className="w-8 h-8 text-[#FE2C55]" />
          <span>Shop Catalog</span>
        </h1>
        <p className="text-zinc-400 text-xs mt-1 leading-normal font-mono uppercase tracking-wider">
          Explore products attached to posts or search categories
        </p>
      </div>

      <form onSubmit={handleSearch} className="relative w-full sm:max-w-xs">
        <Input
          type="text"
          placeholder="Search products..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          className="w-full bg-zinc-900 border-white/10 text-white rounded-xl pl-10 pr-4 py-2 focus:border-[#25F4EE] transition-all focus:ring-1 focus:ring-[#25F4EE] text-sm"
        />
        <button type="submit" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors">
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#25F4EE]" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </button>
      </form>
    </div>
  )
}
