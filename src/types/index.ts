export interface Product {
  id: string
  name: string
  description?: string
  price: number
  stock: number
  image_url: string
  created_at: string
}

export interface Post {
  id: string
  caption: string
  media_url: string
  author: string
  likes_count: number
  linked_product_id?: string | null
  created_at: string
  products?: Product | null // Nested product join payload returned by Supabase
}

export interface CartItem {
  product: Product
  quantity: number
}
