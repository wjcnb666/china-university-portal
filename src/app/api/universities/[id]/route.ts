import { NextResponse } from 'next/server'
import { getDb, getOne } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = await getDb()
    const university = getOne(db, 'SELECT * FROM universities WHERE id = ?', [params.id])

    if (!university) {
      return NextResponse.json({ error: '大学不存在' }, { status: 404 })
    }

    return NextResponse.json(university)
  } catch (error) {
    return NextResponse.json({ error: '获取大学详情失败' }, { status: 500 })
  }
}
