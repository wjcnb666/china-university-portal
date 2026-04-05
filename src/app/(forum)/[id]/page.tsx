import { getDb } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import CommentSection from '@/components/CommentSection'

export default async function PostDetailPage({
  params
}: {
  params: { id: string }
}) {
  const db = getDb()
  const session = await getServerSession(authOptions)

  const post = db.prepare(`
    SELECT p.*, u.nickname as userNickname, uni.name as universityName
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN universities uni ON p.university_id = uni.id
    WHERE p.id = ?
  `).get(params.id) as any

  if (!post) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold">帖子不存在</h1>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Post Content */}
      <article className="bg-white rounded-xl shadow-md p-8 mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{post.title}</h1>

        <div className="flex items-center gap-4 text-gray-500 text-sm mb-6 pb-6 border-b">
          <span>👤 {post.userNickname || '匿名用户'}</span>
          {post.universityName && (
            <span>🏫 {post.universityName}</span>
          )}
          <span>{new Date(post.created_at).toLocaleDateString('zh-CN')}</span>
        </div>

        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      {/* Comments */}
      <CommentSection postId={params.id} isLoggedIn={!!session} />
    </div>
  )
}