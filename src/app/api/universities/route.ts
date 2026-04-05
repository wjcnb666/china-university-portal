import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const province = searchParams.get('province')
    const type = searchParams.get('type')

    const db = getDb()
    let query = 'SELECT * FROM universities WHERE 1=1'
    const params: any[] = []

    if (province) {
      query += ' AND province = ?'
      params.push(province)
    }
    if (type) {
      query += ' AND type = ?'
      params.push(type)
    }

    query += ' ORDER BY name'

    const universities = db.prepare(query).all(...params)

    return NextResponse.json(universities)
  } catch (error) {
    return NextResponse.json({ error: '获取大学列表失败' }, { status: 500 })
  }
}
