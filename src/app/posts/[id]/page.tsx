import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, User, Heart, ShoppingBag, Calendar } from 'lucide-react'
import { getPostById } from '@/actions/posts'
import VideoPlayer from '@/components/feed/VideoPlayer'
import ProductCard from '@/components/shop/ProductCard'

interface PageProps {
  params: Promise<{ id: string }>
}

export const revalidate = 0

export default async function PostDetailPage({ params }: PageProps) {
  const resolvedParams = await params
  const post = await getPostById(resolvedParams.id)

  if (!post) {
    notFound()
  }

  const product = post.products
  const formattedDate = new Date(post.created_at).toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="w-full min-h-screen bg-[#010101] px-4 py-8 md:px-8 pb-20 md:pb-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </Link>

        {/* Post Detail Card (Split design) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 bg-zinc-900 border border-white/5 rounded-3xl overflow-hidden shadow-xl">
          
          {/* Media Player Column (Takes 7 cols on md+) */}
          <div className="md:col-span-7 relative aspect-[9/16] md:aspect-auto md:h-[650px] bg-black">
            <VideoPlayer src={post.media_url} caption={post.caption} />
          </div>

          {/* Metadata & Linked Product Column (Takes 5 cols on md+) */}
          <div className="md:col-span-5 p-6 md:p-8 flex flex-col justify-between h-full min-h-[400px]">
            {/* Header info */}
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-zinc-950 border border-white/10 text-white">
                  <User className="w-5 h-5 text-[#25F4EE]" />
                </div>
                <div>
                  <h2 className="text-white font-black text-base">@{post.author}</h2>
                  <div className="flex items-center gap-1.5 text-zinc-500 text-[10px] font-mono mt-0.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formattedDate}</span>
                  </div>
                </div>
              </div>

              {/* Caption */}
              <div className="mt-6 bg-zinc-950/60 border border-white/5 rounded-2xl p-4 leading-relaxed">
                <p className="text-zinc-200 text-sm whitespace-pre-wrap">{post.caption}</p>
              </div>

              {/* Like counter stat card */}
              <div className="mt-4 flex items-center gap-4 bg-zinc-950/40 px-4 py-3 rounded-2xl border border-white/5 w-fit">
                <Heart className="w-5 h-5 text-[#FE2C55] fill-[#FE2C55]" />
                <span className="text-white text-sm font-bold">{post.likes_count} likes</span>
              </div>
            </div>

            {/* Linked Product display section */}
            <div className="mt-8 border-t border-white/5 pt-6">
              <h3 className="text-white text-xs uppercase tracking-wider font-bold text-zinc-400 mb-4 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-[#25F4EE]" />
                <span>Linked Shop Product</span>
              </h3>
              {product ? (
                <div className="max-w-sm">
                  <ProductCard product={product} />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 border border-dashed border-white/10 rounded-2xl bg-zinc-950/40 text-center text-zinc-500">
                  <p className="text-xs">No product attached to this post.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
