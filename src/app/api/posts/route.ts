import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const universityId = searchParams.get('universityId')

    const db = getDb()
    let query = `
      SELECT p.*, u.nickname as userNickname, uni.name as universityName,
             (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN universities uni ON p.university_id = uni.id
      WHERE 1=1
    `
    const params: any[] = []

    if (universityId) {
      query += ' AND p.university_id = ?'
      params.push(universityId)
    }

    query += ' ORDER BY p.created_at DESC'

    const posts = db.prepare(query).all(...params)

    return NextResponse.json(posts)
  } catch (error) {
    return NextResponse.json({ error: '获取帖子列表失败' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { title, content, universityId } = await request.json()

    if (!title || !content) {
      return NextResponse.json({ error: '标题和内容不能为空' }, { status: 400 })
    }

    // 从session获取用户ID (简化处理，实际应从token获取)
    const session = await import('next-auth').then(m => m.getServerSession(m.authOptions))
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 })
    }

    const db = getDb()
    const { v4: uuidv4 } = await import('uuid')
    const id = uuidv4()
    const userId = (session.user as any).id

    db.prepare(`
      INSERT INTO posts (id, user_id, university_id, title, content)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, userId, universityId || null, title, content)

    return NextResponse.json({ success: true, id })
  } catch (error) {
    return NextResponse.json({ error: '创建帖子失败' }, { status: 500 })
  }
}
