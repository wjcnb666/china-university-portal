import { getDb, getAll } from '@/lib/db'
import Link from 'next/link'
import PostCard from '@/components/PostCard'
import type { Post } from '@/types'

export const dynamic = 'force-dynamic'

export default async function ForumPage() {
  const db = await getDb()

  const posts = getAll(db, `
    SELECT p.*, u.nickname as userNickname, uni.name as universityName,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN universities uni ON p.university_id = uni.id
    ORDER BY p.created_at DESC
  `)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">论坛</h1>
        <Link
          href="/forum/new"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          发布帖子
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post: any) => (
          <PostCard key={post.id} post={post as Post} />
        ))}
      </div>

      {posts.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          暂无帖子，<Link href="/forum/new" className="text-blue-600">成为第一个发帖的人</Link>
        </p>
      )}
    </div>
  )
}
