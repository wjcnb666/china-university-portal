import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { getDb, saveDb, getOne } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const { email, password, nickname } = await request.json()

    if (!email || !password || !nickname) {
      return NextResponse.json({ error: '请填写所有字段' }, { status: 400 })
    }

    const db = await getDb()

    // 检查邮箱是否已存在
    const existing = getOne(db, 'SELECT id FROM users WHERE email = ?', [email])
    if (existing) {
      return NextResponse.json({ error: '该邮箱已注册' }, { status: 400 })
    }

    const id = uuidv4()
    const passwordHash = bcrypt.hashSync(password, 10)

    const stmt = db.prepare('INSERT INTO users (id, email, password_hash, nickname) VALUES (?, ?, ?, ?)')
    stmt.run([id, email, passwordHash, nickname])
    stmt.free()

    saveDb()

    return NextResponse.json({ success: true, id })
  } catch (error) {
    return NextResponse.json({ error: '注册失败' }, { status: 500 })
  }
}
