import { getDb } from '@/lib/db'
import Link from 'next/link'
import PostCard from '@/components/PostCard'
import type { Post } from '@/types'

export default async function UniversityDetailPage({
  params
}: {
  params: { id: string }
}) {
  const db = getDb()

  const university = db.prepare('SELECT * FROM universities WHERE id = ?').get(params.id) as any

  if (!university) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold">大学不存在</h1>
      </div>
    )
  }

  const posts = db.prepare(`
    SELECT p.*, u.nickname as userNickname,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    WHERE p.university_id = ?
    ORDER BY p.created_at DESC
  `).all(params.id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* University Info */}
      <div className="bg-white rounded-xl shadow-md p-8 mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{university.name}</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-600">
          <div>
            <span className="font-medium">所在地：</span>
            {university.province} · {university.city}
          </div>
          <div>
            <span className="font-medium">院校类型：</span>
            {university.type}
          </div>
          <div>
            <span className="font-medium">办学层次：</span>
            {university.level}
          </div>
        </div>
        {university.description && (
          <p className="mt-6 text-gray-700">{university.description}</p>
        )}
      </div>

      {/* Related Posts */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">相关帖子</h2>
          <Link
            href="/forum"
            className="text-blue-600 hover:text-blue-800"
          >
            发帖讨论 →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post: any) => (
            <PostCard key={post.id} post={post as Post} />
          ))}
        </div>

        {posts.length === 0 && (
          <p className="text-center text-gray-500 py-8">
            暂无相关帖子，<Link href="/forum" className="text-blue-600">去论坛发帖</Link>
          </p>
        )}
      </div>
    </div>
  )
}
