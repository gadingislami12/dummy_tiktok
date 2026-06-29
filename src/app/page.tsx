import { getPosts } from '@/actions/posts'
import FeedView from '@/components/feed/FeedView'

interface PageProps {
  searchParams: Promise<{ q?: string }>
}

export const revalidate = 0 // Disable cache to ensure fresh real-time posts are displayed

export default async function Home({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams
  const query = resolvedSearchParams.q || ''
  const posts = await getPosts(query)

  return <FeedView initialPosts={posts} />
}
