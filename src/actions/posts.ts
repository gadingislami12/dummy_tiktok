'use server'

import { createClient } from '@/lib/supabase/server'
import type { Post } from '@/types'
import { revalidatePath } from 'next/cache'

// Helper to check authentication
async function requireAuth() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function getPosts(searchQuery?: string): Promise<Post[]> {
  const supabase = await createClient()
  // Select all columns from posts and resolve product details via foreign key linked_product_id
  let query = supabase
    .from('posts')
    .select('*, products:linked_product_id(*)')
    .order('created_at', { ascending: false })

  if (searchQuery) {
    query = query.ilike('caption', `%${searchQuery}%`)
  }

  const { data, error } = await query
  if (error) {
    console.error('Error fetching posts:', error)
    return []
  }

  return data as Post[]
}

export async function getPostById(id: string): Promise<Post | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('posts')
    .select('*, products:linked_product_id(*)')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching post by ID:', error)
    return null
  }

  return data as Post
}

export async function createPost(data: {
  caption: string
  media_url: string
  author: string
  linked_product_id?: string | null
}) {
  await requireAuth()
  const supabase = await createClient()

  const { data: post, error } = await supabase
    .from('posts')
    .insert([data])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/')
  revalidatePath('/admin')
  return post as Post
}

export async function updatePost(
  id: string,
  data: {
    caption: string
    media_url: string
    author: string
    linked_product_id?: string | null
  }
) {
  await requireAuth()
  const supabase = await createClient()

  const { data: post, error } = await supabase
    .from('posts')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/')
  revalidatePath(`/posts/${id}`)
  revalidatePath('/admin')
  return post as Post
}

export async function deletePost(id: string) {
  await requireAuth()
  const supabase = await createClient()

  // Find post details to delete media url file from storage bucket
  const post = await getPostById(id)
  if (post && post.media_url) {
    try {
      const urlParts = post.media_url.split('/post-media/')
      if (urlParts.length > 1) {
        const filePath = urlParts[1]
        await supabase.storage.from('post-media').remove([filePath])
      }
    } catch (err) {
      console.error('Failed to delete post media from storage:', err)
    }
  }

  const { error } = await supabase.from('posts').delete().eq('id', id)
  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/')
  revalidatePath('/admin')
  return { success: true }
}

export async function uploadPostMedia(formData: FormData): Promise<string> {
  await requireAuth()
  const file = formData.get('file') as File
  if (!file) {
    throw new Error('No file provided')
  }

  const supabase = await createClient()
  const fileExt = file.name.split('.').pop()
  const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
  const filePath = fileName

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  const { error } = await supabase.storage
    .from('post-media')
    .upload(filePath, buffer, {
      contentType: file.type,
      duplex: 'half'
    })

  if (error) {
    throw new Error(`Upload error: ${error.message}`)
  }

  const { data: { publicUrl } } = supabase.storage
    .from('post-media')
    .getPublicUrl(filePath)

  return publicUrl
}

// Increment likes count safely via RPC bypass
export async function incrementLikesAction(postId: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('increment_likes', { post_id: postId })
  if (error) {
    console.error('Error incrementing likes:', error)
    throw new Error(error.message)
  }
}

// Decrement likes count safely via RPC bypass
export async function decrementLikesAction(postId: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.rpc('decrement_likes', { post_id: postId })
  if (error) {
    console.error('Error decrementing likes:', error)
    throw new Error(error.message)
  }
}
