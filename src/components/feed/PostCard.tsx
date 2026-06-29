'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingBag, Eye, Calendar } from 'lucide-react'
import type { Post } from '@/types'
import VideoPlayer from './VideoPlayer'
import { useCart } from '@/hooks/use-cart'
import { incrementLikesAction, decrementLikesAction } from '@/actions/posts'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface PostCardProps {
  post: Post
}

export default function PostCard({ post }: PostCardProps) {
  const { addToCart } = useCart()
  const [likes, setLikes] = useState(post.likes_count)
  const [hasLiked, setHasLiked] = useState(false)
  const [isUpdatingLike, setIsUpdatingLike] = useState(false)

  const product = post.products

  // Load liked state from localStorage (simulate a per-device liked registry)
  useEffect(() => {
    const likedPosts = JSON.parse(localStorage.getItem('mini_tiktok_liked_posts') || '[]')
    setHasLiked(likedPosts.includes(post.id))
  }, [post.id])

  // Supabase Realtime subscription to keep like count synced across browser tabs
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`post-likes-realtime-${post.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'posts',
          filter: `id=eq.${post.id}`,
        },
        (payload: any) => {
          if (payload.new && typeof payload.new.likes_count === 'number') {
            setLikes(payload.new.likes_count)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [post.id])

  const toggleLike = async () => {
    if (isUpdatingLike) return
    setIsUpdatingLike(true)

    const prevHasLiked = hasLiked
    const prevLikes = likes

    // Optimistic UI updates
    const nextHasLiked = !hasLiked
    const nextLikes = nextHasLiked ? likes + 1 : Math.max(0, likes - 1)

    setHasLiked(nextHasLiked)
    setLikes(nextLikes)

    // Store in localStorage
    const likedPosts = JSON.parse(localStorage.getItem('mini_tiktok_liked_posts') || '[]')
    if (nextHasLiked) {
      localStorage.setItem('mini_tiktok_liked_posts', JSON.stringify([...likedPosts, post.id]))
    } else {
      localStorage.setItem('mini_tiktok_liked_posts', JSON.stringify(likedPosts.filter((id: string) => id !== post.id)))
    }

    try {
      if (nextHasLiked) {
        await incrementLikesAction(post.id)
      } else {
        await decrementLikesAction(post.id)
      }
    } catch (err) {
      // Revert optimistic updates on error
      setHasLiked(prevHasLiked)
      setLikes(prevLikes)
      toast.error('Failed to update likes count')
      console.error(err)
    } finally {
      setIsUpdatingLike(false)
    }
  }

  const handleDoubleLike = () => {
    if (!hasLiked) {
      toggleLike()
    }
  }

  const formattedDate = new Date(post.created_at).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className="feed-item w-full h-[calc(100vh-4rem)] md:h-screen flex items-center justify-center relative p-2 md:p-4">
      {/* Aspect-ratio container resembling TikTok viewport */}
      <div className="relative w-full max-w-[450px] h-full bg-zinc-950 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col justify-end">
        {/* Media (Video/Image) with Double-Tap to Like logic */}
        <div className="absolute inset-0 z-0">
          <VideoPlayer
            src={post.media_url}
            caption={post.caption}
            onDoubleLike={handleDoubleLike}
          />
        </div>

        {/* Top-Right details overlay */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 border border-white/10 text-white backdrop-blur-md text-xs font-mono z-10 pointer-events-none">
          <Calendar className="w-3.5 h-3.5 text-[#25F4EE]" />
          <span>{formattedDate}</span>
        </div>

        {/* Right Side Interaction Panel (Likes, Details, Shop Link) */}
        <div className="absolute right-3 bottom-28 flex flex-col items-center gap-4 z-10">
          {/* Like Button */}
          <div className="flex flex-col items-center">
            <button
              onClick={toggleLike}
              className={`p-3 rounded-full border backdrop-blur-md transition-all duration-300 active:scale-90 cursor-pointer ${
                hasLiked
                  ? 'bg-[#FE2C55] border-[#FE2C55] text-white shadow-[0_0_15px_rgba(254,44,85,0.6)]'
                  : 'bg-black/60 border-white/10 text-white hover:bg-black/80'
              }`}
              aria-label={hasLiked ? 'Unlike post' : 'Like post'}
            >
              <Heart className={`w-6 h-6 ${hasLiked ? 'fill-current' : ''}`} />
            </button>
            <span className="text-white text-xs font-semibold mt-1.5 drop-shadow-md">
              {likes}
            </span>
          </div>

          {/* View Details Page Link */}
          <div className="flex flex-col items-center">
            <Link
              href={`/posts/${post.id}`}
              className="p-3 rounded-full bg-black/60 border border-white/10 text-white hover:bg-black/80 transition-all duration-200 backdrop-blur-md"
              aria-label="View post details page"
            >
              <Eye className="w-6 h-6" />
            </Link>
            <span className="text-white text-xs font-semibold mt-1.5 drop-shadow-md">
              View
            </span>
          </div>

          {/* Product bag shortcut */}
          {product && (
            <div className="flex flex-col items-center">
              <Link
                href={`/products/${product.id}`}
                className="p-3 rounded-full bg-black/60 border border-[#25F4EE]/40 text-[#25F4EE] hover:bg-black/80 transition-all duration-200 backdrop-blur-md animate-bounce"
                aria-label={`View detailed page for linked product ${product.name}`}
              >
                <ShoppingBag className="w-6 h-6" />
              </Link>
              <span className="text-[#25F4EE] text-xs font-bold mt-1.5 drop-shadow-md">
                Shop
              </span>
            </div>
          )}
        </div>

        {/* Floating Product Card Overlay on Post */}
        {product && (
          <div className="absolute bottom-24 left-4 right-16 bg-black/65 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex items-center gap-3 hover:bg-black/75 transition-all duration-300 z-10">
            <Link href={`/products/${product.id}`} className="flex items-center gap-3 flex-1 min-w-0" aria-label={`View linked product ${product.name}`}>
              <div className="relative w-11 h-11 rounded-lg border border-white/10 overflow-hidden flex-shrink-0">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-white text-xs font-bold truncate pr-1">{product.name}</h4>
                <p className="text-[#25F4EE] text-xs font-bold mt-0.5">${product.price}</p>
              </div>
            </Link>
            <button
              onClick={(e) => {
                e.stopPropagation()
                addToCart(product, 1)
              }}
              className="px-3 py-1.5 bg-[#FE2C55] hover:bg-[#e12246] active:scale-95 text-white text-[11px] font-bold rounded-lg transition-all flex-shrink-0 cursor-pointer shadow-md"
              aria-label={`Buy ${product.name} now`}
            >
              Buy
            </button>
          </div>
        )}

        {/* Bottom Description Panel */}
        <div className="absolute bottom-4 left-4 right-16 p-3 rounded-xl bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10 pointer-events-none">
          <div className="pointer-events-auto">
            <p className="text-white font-bold text-sm tracking-wide">
              @{post.author}
            </p>
            <p className="text-zinc-200 text-xs mt-1.5 leading-relaxed truncate-2-lines">
              {post.caption}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
