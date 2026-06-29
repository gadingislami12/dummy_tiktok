'use client'

import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Image from 'next/image'
import { Film, Edit, Trash2, Upload, Loader2, RefreshCw, X, Link as LinkIcon, Heart } from 'lucide-react'
import type { Post, Product } from '@/types'
import { createPost, updatePost, deletePost } from '@/actions/posts'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const postFormSchema = z.object({
  caption: z.string().min(3, 'Caption must be at least 3 characters'),
  author: z.string().min(2, 'Author username must be at least 2 characters'),
  media_url: z.string().min(1, 'Please upload a video or photo file'),
  linked_product_id: z.string().nullable().optional(),
})

type PostFormValues = z.infer<typeof postFormSchema>

interface PostManagerProps {
  initialPosts: Post[]
  products: Product[]
}

export default function PostManager({ initialPosts, products }: PostManagerProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [editingPost, setEditingPost] = useState<Post | null>(null)
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = useState<string | null>(null)
  const [isPreviewVideo, setIsPreviewVideo] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      caption: '',
      author: '',
      media_url: '',
      linked_product_id: '',
    },
  })

  // Mime type detection for preview element rendering (video vs image)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setMediaFile(file)
      setMediaPreview(URL.createObjectURL(file))
      setIsPreviewVideo(file.type.startsWith('video/'))
      // Temporary string to bypass required url validation until upload
      setValue('media_url', 'pending-upload')
    }
  }

  const cancelEdit = () => {
    setEditingPost(null)
    setMediaFile(null)
    setMediaPreview(null)
    setIsPreviewVideo(false)
    reset({
      caption: '',
      author: '',
      media_url: '',
      linked_product_id: '',
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const startEdit = (post: Post) => {
    setEditingPost(post)
    setMediaPreview(post.media_url)
    setImageTypeByUrl(post.media_url)
    setMediaFile(null)
    reset({
      caption: post.caption,
      author: post.author,
      media_url: post.media_url,
      linked_product_id: post.linked_product_id || '',
    })
  }

  const setImageTypeByUrl = (url: string) => {
    const isVideo = url.match(/\.(mp4|webm|ogg|mov|avi)$/i) || url.includes('video')
    setIsPreviewVideo(!!isVideo)
  }

  const onSubmit = async (values: PostFormValues) => {
    setIsSubmitting(true)
    let finalMediaUrl = values.media_url

    try {
      // 1. Upload new media file if selected
      if (mediaFile) {
        setIsUploading(true)
        const supabase = createClient()
        const fileExt = mediaFile.name.split('.').pop()
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('post-media')
          .upload(fileName, mediaFile, {
            cacheControl: '3600',
            upsert: false
          })
          
        if (uploadError) {
          throw new Error(`Upload error: ${uploadError.message}`)
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('post-media')
          .getPublicUrl(fileName)
          
        finalMediaUrl = publicUrl
        setIsUploading(false)
      }

      const payload = {
        caption: values.caption,
        author: values.author,
        media_url: finalMediaUrl,
        linked_product_id: values.linked_product_id || null,
      }

      if (editingPost) {
        // 2. Perform Update Action
        const updated = await updatePost(editingPost.id, payload)
        // Locally join updated post products details mapping for rendering consistency
        const productDetails = products.find((p) => p.id === updated.linked_product_id) || null
        const localUpdated: Post = { ...updated, products: productDetails }

        setPosts((prev) => prev.map((p) => (p.id === updated.id ? localUpdated : p)))
        toast.success('Successfully updated post')
      } else {
        // 3. Perform Create Action
        const created = await createPost(payload)
        const productDetails = products.find((p) => p.id === created.linked_product_id) || null
        const localCreated: Post = { ...created, products: productDetails }

        setPosts((prev) => [localCreated, ...prev])
        toast.success('Successfully added post to feed')
      }

      cancelEdit()
    } catch (err: any) {
      toast.error(err.message || 'Operation failed')
      console.error(err)
    } finally {
      setIsSubmitting(false)
      setIsUploading(false)
    }
  }

  const handleDelete = async (id: string, author: string) => {
    if (!confirm(`Are you sure you want to delete @${author}'s post?`)) return

    try {
      await deletePost(id)
      setPosts((prev) => prev.filter((p) => p.id !== id))
      toast.success('Post deleted successfully')
      if (editingPost?.id === id) cancelEdit()
    } catch (err: any) {
      toast.error(err.message || 'Deletion failed')
      console.error(err)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Post Form Panel (5 cols) */}
      <div className="lg:col-span-5 bg-zinc-900 border border-white/5 p-6 rounded-3xl shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            <Film className="w-4 h-4 text-[#FE2C55]" />
            <span>{editingPost ? 'Edit Feed Post' : 'Create New Post'}</span>
          </h3>
          {editingPost && (
            <button
              onClick={cancelEdit}
              className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
              aria-label="Cancel editing post"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Author */}
          <div className="space-y-1.5">
            <Label htmlFor="author" className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Author Username</Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-xs">@</span>
              <Input
                id="author"
                placeholder="gadingislami"
                {...register('author')}
                className="bg-zinc-950 border-white/5 text-white pl-8 focus:border-[#25F4EE] transition-all text-xs py-2 rounded-xl"
              />
            </div>
            {errors.author && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.author.message}</p>}
          </div>

          {/* Caption */}
          <div className="space-y-1.5">
            <Label htmlFor="caption" className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Caption</Label>
            <Textarea
              id="caption"
              placeholder="Describe your content #tags..."
              {...register('caption')}
              rows={3}
              className="bg-zinc-950 border-white/5 text-white rounded-xl focus:border-[#25F4EE] transition-all text-xs py-2"
            />
            {errors.caption && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.caption.message}</p>}
          </div>

          {/* Linked Product Dropdown (Product linking) */}
          <div className="space-y-1.5">
            <Label htmlFor="linked_product_id" className="text-zinc-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <LinkIcon className="w-3.5 h-3.5 text-[#25F4EE]" />
              <span>Link Shop Product (Optional)</span>
            </Label>
            <select
              id="linked_product_id"
              {...register('linked_product_id')}
              className="w-full bg-zinc-950 border border-white/5 text-zinc-300 text-xs rounded-xl p-2.5 focus:border-[#25F4EE] focus:ring-1 focus:ring-[#25F4EE] outline-none transition-all cursor-pointer font-sans"
            >
              <option value="">-- None / Unlinked --</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} (${product.price})
                </option>
              ))}
            </select>
          </div>

          {/* Media Upload and Preview Panel */}
          <div className="space-y-2">
            <Label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Upload Video / Photo File</Label>
            <input
              type="file"
              accept="video/*,image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            {mediaPreview ? (
              <div className="relative aspect-[9/16] max-h-[300px] w-full rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 flex items-center justify-center">
                {isPreviewVideo ? (
                  <video src={mediaPreview} className="w-full h-full object-cover" muted controls playsInline />
                ) : (
                  <img src={mediaPreview} alt="Local Preview" className="w-full h-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMediaPreview(null)
                    setMediaFile(null)
                    setValue('media_url', '')
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/75 border border-white/10 text-white hover:bg-black/90 active:scale-95 transition-all cursor-pointer"
                  aria-label="Remove uploaded file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-[9/16] max-h-[180px] border border-dashed border-white/10 rounded-2xl bg-zinc-950 hover:bg-zinc-900/50 hover:border-[#FE2C55]/40 transition-all flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-300 gap-2 cursor-pointer"
                aria-label="Select video or image post file"
              >
                <div className="p-3 rounded-full bg-zinc-900 border border-white/5">
                  <Upload className="w-5 h-5 text-zinc-400" />
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider">Upload MP4 Video or Image</span>
              </button>
            )}
            {errors.media_url && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.media_url.message}</p>}
          </div>

          {/* Form action buttons */}
          <div className="flex gap-2 mt-4">
            {editingPost && (
              <button
                type="button"
                onClick={cancelEdit}
                className="px-4 py-2.5 rounded-xl border border-white/5 bg-zinc-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FE2C55] hover:bg-[#e12246] active:scale-95 text-white font-bold text-xs transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-[#FE2C55]/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isUploading ? 'Uploading Media...' : 'Saving Post...'}</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>{editingPost ? 'Update Post' : 'Publish Post'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Posts Table List (7 cols) */}
      <div className="lg:col-span-7 bg-zinc-900 border border-white/5 rounded-3xl p-6 shadow-lg overflow-hidden">
        <h3 className="text-white font-bold text-sm pb-4 border-b border-white/5 mb-4">
          Published Feed Posts ({posts.length})
        </h3>

        {posts.length > 0 ? (
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto scrollbar-thin">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-zinc-500 font-mono uppercase text-[9px]">
                  <th className="py-3 px-2">Media</th>
                  <th className="py-3 px-2">Author</th>
                  <th className="py-3 px-2">Linked Product</th>
                  <th className="py-3 px-2 text-center">Likes</th>
                  <th className="py-3 px-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {posts.map((post) => {
                  const isVideo = post.media_url.match(/\.(mp4|webm|ogg|mov|avi)$/i) || post.media_url.includes('video')
                  return (
                    <tr key={post.id} className="hover:bg-white/2 transition-colors">
                      <td className="py-3 px-2">
                        <div className="w-10 h-14 bg-zinc-950 border border-white/10 rounded-md overflow-hidden relative flex items-center justify-center flex-shrink-0">
                          {isVideo ? (
                            <video src={post.media_url} className="w-full h-full object-cover" muted playsInline />
                          ) : (
                            <Image
                              src={post.media_url}
                              alt={post.caption}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2 font-bold text-white">@{post.author}</td>
                      <td className="py-3 px-2">
                        {post.products ? (
                          <div className="flex items-center gap-1.5 text-[#25F4EE]">
                            <LinkIcon className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate max-w-[120px] font-medium" title={post.products.name}>
                              {post.products.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-zinc-600 font-mono text-[10px]">Unlinked</span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-center font-mono text-zinc-300">
                        <div className="flex items-center justify-center gap-1">
                          <Heart className="w-3 h-3 text-[#FE2C55] fill-[#FE2C55]" />
                          <span>{post.likes_count}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => startEdit(post)}
                            className="p-1.5 rounded-lg border border-white/5 text-zinc-400 hover:text-[#25F4EE] hover:bg-[#25F4EE]/10 active:scale-95 transition-all cursor-pointer"
                            title="Edit post info"
                            aria-label={`Edit post details published by @${post.author}`}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(post.id, post.author)}
                            className="p-1.5 rounded-lg border border-white/5 text-zinc-400 hover:text-[#FE2C55] hover:bg-[#FE2C55]/10 active:scale-95 transition-all cursor-pointer"
                            title="Delete post"
                            aria-label={`Delete post published by @${post.author}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-zinc-500 text-xs">
            No posts found in the feed database. Publish one using the form!
          </div>
        )}
      </div>
    </div>
  )
}
