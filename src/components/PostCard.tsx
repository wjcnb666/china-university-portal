import Link from 'next/link'
import type { Post } from '@/types'

interface Props {
  post: Post
}

export default function PostCard({ post }: Props) {
  return (
    <Link href={`/forum/${post.id}`}>
      <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {post.title}
        </h3>
        <div className="flex items-center justify-between text-gray-500 text-sm">
          <span>👤 {post.userNickname || '匿名用户'}</span>
          {post.universityName && (
            <span>🏫 {post.universityName}</span>
          )}
          <span>💬 {post.commentCount || 0}</span>
        </div>
        <p className="text-gray-400 text-xs mt-2">
          {new Date(post.created_at).toLocaleDateString('zh-CN')}
        </p>
      </div>
    </Link>
  )
}
