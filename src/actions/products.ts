'use server'

import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/types'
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

export async function getProducts(searchQuery?: string): Promise<Product[]> {
  const supabase = await createClient()
  let query = supabase.from('products').select('*').order('created_at', { ascending: false })

  if (searchQuery) {
    query = query.ilike('name', `%${searchQuery}%`)
  }

  const { data, error } = await query
  if (error) {
    console.error('Error fetching products:', error)
    return []
  }

  return data as Product[]
}

export async function getProductById(id: string): Promise<Product | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching product by ID:', error)
    return null
  }

  return data as Product
}

export async function createProduct(data: {
  name: string
  description?: string
  price: number
  stock: number
  image_url: string
}) {
  await requireAuth()
  const supabase = await createClient()

  const { data: product, error } = await supabase
    .from('products')
    .insert([data])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/products')
  revalidatePath('/admin')
  return product as Product
}

export async function updateProduct(
  id: string,
  data: {
    name: string
    description?: string
    price: number
    stock: number
    image_url: string
  }
) {
  await requireAuth()
  const supabase = await createClient()

  const { data: product, error } = await supabase
    .from('products')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/products')
  revalidatePath(`/products/${id}`)
  revalidatePath('/admin')
  return product as Product
}

export async function deleteProduct(id: string) {
  await requireAuth()
  const supabase = await createClient()

  // First get the product details to find the image URL
  const product = await getProductById(id)
  if (product && product.image_url) {
    try {
      // Try to clean up storage image if it belongs to our bucket
      const urlParts = product.image_url.split('/product-images/')
      if (urlParts.length > 1) {
        const filePath = urlParts[1]
        await supabase.storage.from('product-images').remove([filePath])
      }
    } catch (err) {
      console.error('Failed to delete product image from storage:', err)
    }
  }

  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/products')
  revalidatePath('/admin')
  return { success: true }
}

export async function uploadProductImage(formData: FormData): Promise<string> {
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
    .from('product-images')
    .upload(filePath, buffer, {
      contentType: file.type,
      duplex: 'half'
    })

  if (error) {
    throw new Error(`Upload error: ${error.message}`)
  }

  const { data: { publicUrl } } = supabase.storage
    .from('product-images')
    .getPublicUrl(filePath)

  return publicUrl
}
