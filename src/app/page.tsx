import Link from 'next/link'
import { getDb, getAll } from '@/lib/db'
import UniversityCard from '@/components/UniversityCard'
import PostCard from '@/components/PostCard'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const db = await getDb()

  // 获取前6所大学
  const universities = getAll(db, 'SELECT * FROM universities LIMIT 6')

  // 获取最新5篇帖子
  const posts = getAll(db, `
    SELECT p.*, u.nickname as userNickname, uni.name as universityName,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN universities uni ON p.university_id = uni.id
    ORDER BY p.created_at DESC
    LIMIT 5
  `)

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-800 to-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">中国大学信息门户</h1>
          <p className="text-xl mb-8 text-blue-100">
            了解中国高校，分享校园生活
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/universities"
              className="bg-white text-blue-800 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50"
            >
              浏览院校库
            </Link>
            <Link
              href="/forum"
              className="bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-800"
            >
              进入论坛
            </Link>
          </div>
        </div>
      </section>

      {/* Universities Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">推荐院校</h2>
          <Link href="/universities" className="text-blue-600 hover:text-blue-800">
            查看全部 →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {universities.map((uni: any) => (
            <UniversityCard key={uni.id} university={uni} />
          ))}
        </div>
      </section>

      {/* Forum Section */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800">最新帖子</h2>
            <Link href="/forum" className="text-blue-600 hover:text-blue-800">
              查看全部 →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((post: any) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
