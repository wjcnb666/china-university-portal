'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { Comment } from '@/types'

interface Props {
  postId: string
  isLoggedIn: boolean
}

export default function CommentSection({ postId, isLoggedIn }: Props) {
  const [comments, setComments] = useState<Comment[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/posts/${postId}/comments`)
      .then(res => res.json())
      .then(data => setComments(data))
  }, [postId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || '评论失败')
        return
      }

      setContent('')
      // 重新获取评论
      const commentsRes = await fetch(`/api/posts/${postId}/comments`)
      const commentsData = await commentsRes.json()
      setComments(commentsData)
    } catch {
      setError('评论失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-8">
      <h2 className="text-xl font-bold text-gray-800 mb-6">评论</h2>

      {isLoggedIn ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="写下你的评论..."
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
          {error && <p className="text-red-600 mt-2">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="mt-3 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? '发布中...' : '发布评论'}
          </button>
        </form>
      ) : (
        <p className="text-gray-500 mb-6">
          请先 <Link href="/login" className="text-blue-600">登录</Link> 后发表评论
        </p>
      )}

      <div className="space-y-4">
        {comments.map(comment => (
          <div key={comment.id} className="border-b pb-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <span>👤 {comment.userNickname || '匿名用户'}</span>
              <span>{new Date(comment.created_at).toLocaleDateString('zh-CN')}</span>
            </div>
            <p className="text-gray-700">{comment.content}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-gray-500 text-center py-4">暂无评论</p>
        )}
      </div>
    </div>
  )
}