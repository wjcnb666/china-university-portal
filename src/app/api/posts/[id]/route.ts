import { NextResponse } from 'next/server'
import { getDb, getOne } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDb()
    const post = getOne(db, `
      SELECT p.*, u.nickname as userNickname, uni.name as universityName
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN universities uni ON p.university_id = uni.id
      WHERE p.id = ?
    `, [params.id])

    if (!post) {
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 })
    }

    return NextResponse.json(post)
  } catch (error) {
    return NextResponse.json({ error: '获取帖子详情失败' }, { status: 500 })
  }
}
