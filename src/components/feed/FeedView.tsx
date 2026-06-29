'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Search, Compass, AlertCircle, RefreshCw } from 'lucide-react'
import type { Post } from '@/types'
import PostCard from './PostCard'
import { Input } from '@/components/ui/input'

interface FeedViewProps {
  initialPosts: Post[]
}

export default function FeedView({ initialPosts }: FeedViewProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [searchVal, setSearchVal] = useState(searchParams.get('q') || '')
  const [isPending, startTransition] = useTransition()

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (searchVal.trim()) {
        params.set('q', searchVal.trim())
      } else {
        params.delete('q')
      }
      router.push(`/?${params.toString()}`)
    })
  }

  return (
    <div className="relative w-full h-full flex flex-col bg-[#010101]">
      {/* Search Header */}
      <header className="absolute top-0 left-0 right-0 py-4 px-4 z-40 bg-gradient-to-b from-black/90 to-transparent flex justify-center">
        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-[400px]">
          <Input
            type="text"
            placeholder="Search captions..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="w-full bg-black/60 border-white/10 text-white rounded-full pl-10 pr-4 py-2 backdrop-blur-md focus:border-[#25F4EE] transition-all focus:ring-1 focus:ring-[#25F4EE] text-sm"
          />
          <button type="submit" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors">
            {isPending ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </button>
        </form>
      </header>

      {/* Snap-Scrolling Container */}
      {initialPosts.length > 0 ? (
        <div className="flex-1 w-full h-screen overflow-y-scroll snap-y snap-mandatory no-scrollbar flex flex-col items-center">
          {initialPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[70vh]">
          <div className="p-4 rounded-full bg-zinc-900 border border-white/5 text-[#FE2C55]/60 mb-4 animate-pulse">
            <Compass className="w-12 h-12" />
          </div>
          <h2 className="text-white text-xl font-bold">No Content Found</h2>
          <p className="text-zinc-500 text-sm mt-2 max-w-sm leading-relaxed">
            {searchParams.get('q')
              ? `We couldn't find any posts matching "${searchParams.get('q')}". Try searching for something else.`
              : "No posts have been uploaded yet. Check back later or visit the admin panel to add posts!"}
          </p>
          {searchParams.get('q') && (
            <button
              onClick={() => {
                setSearchVal('')
                router.push('/')
              }}
              className="mt-6 px-5 py-2 bg-zinc-800 text-white text-xs font-bold rounded-xl hover:bg-zinc-700 transition-colors"
            >
              Clear Search
            </button>
          )}
        </div>
      )}
    </div>
  )
}
