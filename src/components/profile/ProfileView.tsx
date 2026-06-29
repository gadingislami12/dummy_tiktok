'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { User, Heart, Lock, LogOut, Grid } from 'lucide-react'
import type { Post } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface ProfileViewProps {
  allPosts: Post[]
}

export default function ProfileView({ allPosts }: ProfileViewProps) {
  const router = useRouter()
  const [likedPosts, setLikedPosts] = useState<Post[]>([])
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const supabase = createClient()

  // Fetch session user and retrieve liked posts list
  useEffect(() => {
    async function loadProfile() {
      try {
        // Check active session user
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUserEmail(user.email || 'Admin')
        }

        // Fetch liked posts IDs from localStorage
        const likedIds = JSON.parse(localStorage.getItem('mini_tiktok_liked_posts') || '[]')
        const filtered = allPosts.filter((post) => likedIds.includes(post.id))
        setLikedPosts(filtered)
      } catch (err) {
        console.error('Failed to load profile', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadProfile()
  }, [allPosts])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    toast.success('Successfully logged out')
    router.push('/login')
    router.refresh()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] text-zinc-500 font-mono text-xs">
        Loading profile...
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-[#010101] px-4 py-8 md:px-8 pb-20 md:pb-8">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        
        {/* User Card */}
        <div className="relative bg-zinc-900 border border-white/5 rounded-3xl p-6 md:p-8 overflow-hidden flex flex-col sm:flex-row items-center gap-6 shadow-xl">
          {/* Glowing backdrop decorator */}
          <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-[#FE2C55]/10 blur-2xl pointer-events-none" />

          {/* Avatar */}
          <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full border-2 border-[#FE2C55] bg-zinc-950 flex items-center justify-center flex-shrink-0 shadow-lg">
            <User className="w-10 h-10 text-[#FE2C55]" />
          </div>

          {/* User description */}
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl md:text-2xl font-black text-white">
              {userEmail ? `@${userEmail.split('@')[0]}` : '@guest_user'}
            </h2>
            <p className="text-zinc-400 text-xs mt-1 font-mono uppercase tracking-wider">
              {userEmail ? 'Authenticated Admin Session' : 'Guest Account Mode'}
            </p>
            <p className="text-zinc-500 text-sm mt-3 leading-relaxed max-w-md">
              {userEmail
                ? 'Welcome back! You have full database write/upload capabilities inside the administrator dashboard portal.'
                : 'Welcome! Like posts on the vertical feed to save them here for offline catalog viewing.'}
            </p>
          </div>

          {/* Authenticated operations shortcut */}
          <div>
            {userEmail ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-5 py-2.5 bg-zinc-800 border border-white/5 text-white hover:bg-[#FE2C55]/10 hover:text-[#FE2C55] hover:border-[#FE2C55]/30 active:scale-95 text-xs font-bold rounded-xl transition-all cursor-pointer"
                aria-label="Log out of administrator session"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#FE2C55] to-[#FE2C55]/80 text-white hover:opacity-90 active:scale-95 text-xs font-bold rounded-xl transition-all shadow-md shadow-[#FE2C55]/20"
                aria-label="Navigate to administrator authentication portal"
              >
                <Lock className="w-4 h-4" />
                <span>Admin Login</span>
              </Link>
            )}
          </div>
        </div>

        {/* Tab section */}
        <div>
          <div className="flex items-center gap-2 border-b border-white/5 pb-4">
            <Grid className="w-4 h-4 text-[#25F4EE]" />
            <h3 className="text-white font-bold text-sm tracking-wide">Liked Posts</h3>
            <span className="px-2 py-0.5 bg-[#25F4EE]/10 border border-[#25F4EE]/20 text-[#25F4EE] text-[10px] font-bold rounded-full">
              {likedPosts.length}
            </span>
          </div>

          {likedPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 md:gap-4 mt-6">
              {likedPosts.map((post) => {
                const isVideo = post.media_url.match(/\.(mp4|webm|ogg|mov|avi)$/i) || post.media_url.includes('video')
                return (
                  <Link
                    key={post.id}
                    href={`/posts/${post.id}`}
                    className="group relative aspect-[9/16] rounded-xl overflow-hidden bg-zinc-950 border border-white/5 block hover:border-[#FE2C55]/40 transition-all duration-300"
                    aria-label={`View details of liked post by @${post.author}`}
                  >
                    {isVideo ? (
                      <video
                        src={post.media_url}
                        className="w-full h-full object-cover pointer-events-none"
                        muted
                        playsInline
                      />
                    ) : (
                      <Image
                        src={post.media_url}
                        alt={post.caption}
                        fill
                        sizes="(max-width: 640px) 33vw, 250px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-2 md:p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <p className="text-white text-[10px] font-bold truncate">@{post.author}</p>
                      <div className="flex items-center gap-1 mt-1 text-[#FE2C55] text-[10px] font-bold">
                        <Heart className="w-3.5 h-3.5 fill-current" />
                        <span>{post.likes_count}</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-white/10 rounded-2xl bg-zinc-900/40 mt-6">
              <div className="p-3 bg-zinc-950 border border-white/5 text-zinc-700 rounded-full mb-3">
                <Heart className="w-8 h-8" />
              </div>
              <h4 className="text-white font-bold text-sm">No Liked Posts Yet</h4>
              <p className="text-zinc-500 text-xs mt-1.5 max-w-xs">
                Go to the main feed, browse dynamic videos/photos, and double click or hit the heart button to populate your list!
              </p>
              <Link
                href="/"
                className="mt-6 px-4 py-2 border border-white/10 text-white hover:bg-white/5 text-xs font-bold rounded-xl transition-all"
              >
                Go to Feed
              </Link>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
