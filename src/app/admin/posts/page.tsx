import { getPosts } from '@/actions/posts'
import { getProducts } from '@/actions/products'
import PostManager from '@/components/admin/PostManager'

export const revalidate = 0

export default async function AdminPostsPage() {
  const posts = await getPosts()
  const products = await getProducts()

  return <PostManager initialPosts={posts} products={products} />
}
