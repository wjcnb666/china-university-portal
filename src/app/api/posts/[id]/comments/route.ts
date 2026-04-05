import { NextResponse } from 'next/server'
import { getDb, saveDb, getAll } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { content } = await request.json()

    if (!content) {
      return NextResponse.json({ error: '评论内容不能为空' }, { status: 400 })
    }

    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 })
    }

    const db = await getDb()
    const id = uuidv4()
    const userId = (session.user as any).id

    const stmt = db.prepare('INSERT INTO comments (id, post_id, user_id, content) VALUES (?, ?, ?, ?)')
    stmt.run([id, params.id, userId, content])
    stmt.free()

    saveDb()

    return NextResponse.json({ success: true, id })
  } catch (error) {
    return NextResponse.json({ error: '评论失败' }, { status: 500 })
  }
}

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDb()
    const comments = getAll(db, `
      SELECT c.*, u.nickname as userNickname
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `, [params.id])

    return NextResponse.json(comments)
  } catch (error) {
    return NextResponse.json({ error: '获取评论失败' }, { status: 500 })
  }
}
