import { getPosts } from '@/actions/posts'
import ProfileView from '@/components/profile/ProfileView'

export const revalidate = 0

export default async function ProfilePage() {
  const posts = await getPosts()

  return <ProfileView allPosts={posts} />
}
