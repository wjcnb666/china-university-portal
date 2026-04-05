# 中国大学信息门户 - 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建完整的大学信息门户，包含用户登录认证、大学信息展示、论坛发帖讨论功能

**Architecture:** Next.js 14 App Router + SQLite数据库 + NextAuth.js认证 + TailwindCSS样式 + React-Quill富文本

**Tech Stack:** Next.js, SQLite(better-sqlite3), NextAuth.js, TailwindCSS, React-Quill

---

## Phase 1: 项目初始化

### Task 1: 创建项目基础配置文件

**Files:**
- Create: `package.json`
- Create: `next.config.js`
- Create: `tailwind.config.ts`
- Create: `tsconfig.json`
- Create: `.env.local`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "china-university-portal",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "better-sqlite3": "^11.0.0",
    "next-auth": "^4.24.0",
    "bcryptjs": "^2.4.3",
    "react-quill": "^2.0.0",
    "uuid": "^10.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/better-sqlite3": "^7.6.0",
    "@types/bcryptjs": "^2.4.6",
    "@types/uuid": "^10.0.0",
    "typescript": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

- [ ] **Step 2: 创建 next.config.js**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['better-sqlite3']
  },
  images: {
    domains: ['localhost'],
    unoptimized: true
  }
}

module.exports = nextConfig
```

- [ ] **Step 3: 创建 tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e40af',
        secondary: '#3b82f6',
      },
    },
  },
  plugins: [],
}
export default config
```

- [ ] **Step 4: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 5: 创建 .env.local**

```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production
```

- [ ] **Step 6: 创建 postcss.config.js**

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 7: Commit**

```bash
git add package.json next.config.js tailwind.config.ts tsconfig.json .env.local postcss.config.js
git commit -m "chore: add project base config files"
```

---

### Task 2: 创建类型定义

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: 创建类型定义**

```typescript
export interface User {
  id: string
  email: string
  nickname: string
  avatar?: string
  role: 'user' | 'admin'
  createdAt: string
}

export interface University {
  id: string
  name: string
  province: string
  city: string
  type: string
  level: string
  logo?: string
  description?: string
  createdAt: string
}

export interface Post {
  id: string
  userId: string
  userNickname?: string
  universityId?: string
  universityName?: string
  title: string
  content: string
  createdAt: string
  commentCount?: number
}

export interface Comment {
  id: string
  postId: string
  userId: string
  userNickname?: string
  content: string
  createdAt: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript type definitions"
```

---

## Phase 2: 数据库层

### Task 3: 创建数据库模块和初始化脚本

**Files:**
- Create: `src/lib/db.ts`
- Create: `src/lib/seed.ts`
- Create: `src/lib/initDb.ts`

- [ ] **Step 1: 创建 src/lib/db.ts**

```typescript
import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'university.db')

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
  }
  return db
}

export function closeDb(): void {
  if (db) {
    db.close()
    db = null
  }
}
```

- [ ] **Step 2: 创建 src/lib/initDb.ts**

```typescript
import { getDb } from './db'

export function initDb(): void {
  const db = getDb()

  // 创建用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      avatar TEXT,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // 创建大学表
  db.exec(`
    CREATE TABLE IF NOT EXISTS universities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      province TEXT,
      city TEXT,
      type TEXT,
      level TEXT,
      logo TEXT,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // 创建帖子表
  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      university_id TEXT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (university_id) REFERENCES universities(id)
    )
  `)

  // 创建评论表
  db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES posts(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `)

  console.log('Database initialized successfully')
}

// 自动初始化
initDb()
```

- [ ] **Step 3: 创建 src/lib/seed.ts 预置20所大学**

```typescript
import { getDb } from './db'
import { v4 as uuidv4 } from 'uuid'

const universities = [
  { name: '北京大学', province: '北京', city: '北京', type: '综合', level: '985/211' },
  { name: '清华大学', province: '北京', city: '北京', type: '理工', level: '985/211' },
  { name: '复旦大学', province: '上海', city: '上海', type: '综合', level: '985/211' },
  { name: '上海交通大学', province: '上海', city: '上海', type: '综合', level: '985/211' },
  { name: '浙江大学', province: '浙江', city: '杭州', type: '综合', level: '985/211' },
  { name: '南京大学', province: '江苏', city: '南京', type: '综合', level: '985/211' },
  { name: '中国科学技术大学', province: '安徽', city: '合肥', type: '理工', level: '985/211' },
  { name: '哈尔滨工业大学', province: '黑龙江', city: '哈尔滨', type: '理工', level: '985/211' },
  { name: '西安交通大学', province: '陕西', city: '西安', type: '综合', level: '985/211' },
  { name: '北京航空航天大学', province: '北京', city: '北京', type: '理工', level: '985/211' },
  { name: '同济大学', province: '上海', city: '上海', type: '理工', level: '985/211' },
  { name: '北京师范大学', province: '北京', city: '北京', type: '师范', level: '985/211' },
  { name: '武汉大学', province: '湖北', city: '武汉', type: '综合', level: '985/211' },
  { name: '华中科技大学', province: '湖北', city: '武汉', type: '理工', level: '985/211' },
  { name: '中山大学', province: '广东', city: '广州', type: '综合', level: '985/211' },
  { name: '四川大学', province: '四川', city: '成都', type: '综合', level: '985/211' },
  { name: '东南大学', province: '江苏', city: '南京', type: '理工', level: '985/211' },
  { name: '中国人民大学', province: '北京', city: '北京', type: '综合', level: '985/211' },
  { name: '南开大学', province: '天津', city: '天津', type: '综合', level: '985/211' },
  { name: '天津大学', province: '天津', city: '天津', type: '理工', level: '985/211' },
]

export function seedUniversities(): void {
  const db = getDb()

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO universities (id, name, province, city, type, level)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  for (const uni of universities) {
    const id = uuidv4()
    insertStmt.run(id, uni.name, uni.province, uni.city, uni.type, uni.level)
  }

  console.log(`Seeded ${universities.length} universities`)
}
```

- [ ] **Step 4: 创建运行初始化的脚本命令添加到 package.json scripts**

```bash
# 在 package.json 中添加
"db:init": "npx tsx src/lib/initDb.ts"
"db:seed": "npx tsx src/lib/seed.ts"
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/db.ts src/lib/initDb.ts src/lib/seed.ts
git commit -m "feat: add database layer with SQLite"
```

---

## Phase 3: 认证系统

### Task 4: 创建 NextAuth 配置

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`

- [ ] **Step 1: 创建 src/lib/auth.ts**

```typescript
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { getDb } from './db'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: '邮箱', type: 'email' },
        password: { label: '密码', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('请输入邮箱和密码')
        }

        const db = getDb()
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(credentials.email) as any

        if (!user) {
          throw new Error('用户不存在')
        }

        const isValid = bcrypt.compareSync(credentials.password, user.password_hash)
        if (!isValid) {
          throw new Error('密码错误')
        }

        return {
          id: user.id,
          email: user.email,
          name: user.nickname,
          image: user.avatar
        }
      }
    })
  ],
  session: {
    strategy: 'jwt'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id
      }
      return session
    }
  },
  pages: {
    signIn: '/login',
    error: '/login'
  }
}
```

- [ ] **Step 2: 创建 API route**

```typescript
import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth'

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/auth.ts src/app/api/auth/\[...nextauth\]/route.ts
git commit -m "feat: add NextAuth configuration"
```

---

### Task 5: 创建注册和会话API

**Files:**
- Create: `src/app/api/auth/register/route.ts`
- Create: `src/app/api/auth/session/route.ts`

- [ ] **Step 1: 创建注册API**

```typescript
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { getDb } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const { email, password, nickname } = await request.json()

    if (!email || !password || !nickname) {
      return NextResponse.json({ error: '请填写所有字段' }, { status: 400 })
    }

    const db = getDb()

    // 检查邮箱是否已存在
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existing) {
      return NextResponse.json({ error: '该邮箱已注册' }, { status: 400 })
    }

    const id = uuidv4()
    const passwordHash = bcrypt.hashSync(password, 10)

    db.prepare(`
      INSERT INTO users (id, email, password_hash, nickname)
      VALUES (?, ?, ?, ?)
    `).run(id, email, passwordHash, nickname)

    return NextResponse.json({ success: true, id })
  } catch (error) {
    return NextResponse.json({ error: '注册失败' }, { status: 500 })
  }
}
```

- [ ] **Step 2: 创建获取会话API**

```typescript
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  return NextResponse.json(session)
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/auth/register/route.ts src/app/api/auth/session/route.ts
git commit -m "feat: add register and session API routes"
```

---

## Phase 4: 通用组件

### Task 6: 创建 Header 和 Footer 组件

**Files:**
- Create: `src/components/Header.tsx`
- Create: `src/components/Footer.tsx`

- [ ] **Step 1: 创建 src/components/Header.tsx**

```typescript
'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'

export default function Header() {
  const { data: session } = useSession()

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-blue-800">
            大学门户
          </Link>

          <nav className="flex items-center gap-6">
            <Link href="/universities" className="text-gray-600 hover:text-blue-600">
              院校库
            </Link>
            <Link href="/forum" className="text-gray-600 hover:text-blue-600">
              论坛
            </Link>

            {session ? (
              <div className="flex items-center gap-4">
                <span className="text-gray-600">{session.user?.name}</span>
                <button
                  onClick={() => signOut()}
                  className="text-gray-600 hover:text-red-600"
                >
                  退出
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-blue-600 hover:text-blue-800">
                  登录
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  注册
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 2: 创建 src/components/Footer.tsx**

```typescript
export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <p className="text-gray-400">
          中国大学信息门户 - 2026
        </p>
      </div>
    </footer>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Header.tsx src/components/Footer.tsx
git commit -m "feat: add Header and Footer components"
```

---

### Task 7: 创建卡片组件

**Files:**
- Create: `src/components/UniversityCard.tsx`
- Create: `src/components/PostCard.tsx`

- [ ] **Step 1: 创建 UniversityCard.tsx**

```typescript
import Link from 'next/link'
import type { University } from '@/types'

interface Props {
  university: University
}

export default function UniversityCard({ university }: Props) {
  return (
    <Link href={`/universities/${university.id}`}>
      <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">{university.name}</h3>
        <div className="space-y-1 text-gray-500 text-sm">
          <p>📍 {university.province} · {university.city}</p>
          <p>🏷️ {university.type} · {university.level}</p>
        </div>
      </div>
    </Link>
  )
}
```

- [ ] **Step 2: 创建 PostCard.tsx**

```typescript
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
          {new Date(post.createdAt).toLocaleDateString('zh-CN')}
        </p>
      </div>
    </Link>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/UniversityCard.tsx src/components/PostCard.tsx
git commit -m "feat: add UniversityCard and PostCard components"
```

---

## Phase 5: API Routes

### Task 8: 创建大学相关API

**Files:**
- Create: `src/app/api/universities/route.ts`
- Create: `src/app/api/universities/[id]/route.ts`

- [ ] **Step 1: 创建获取大学列表API**

```typescript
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
```

- [ ] **Step 2: 创建获取单个大学详情API**

```typescript
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = getDb()
    const university = db.prepare('SELECT * FROM universities WHERE id = ?').get(params.id)

    if (!university) {
      return NextResponse.json({ error: '大学不存在' }, { status: 404 })
    }

    return NextResponse.json(university)
  } catch (error) {
    return NextResponse.json({ error: '获取大学详情失败' }, { status: 500 })
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/universities/route.ts src/app/api/universities/[id]/route.ts
git commit -m "feat: add universities API routes"
```

---

### Task 9: 创建帖子相关API

**Files:**
- Create: `src/app/api/posts/route.ts`
- Create: `src/app/api/posts/[id]/route.ts`
- Create: `src/app/api/posts/[id]/comments/route.ts`

- [ ] **Step 1: 创建帖子列表API**

```typescript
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
```

- [ ] **Step 2: 创建单个帖子详情API**

```typescript
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const db = getDb()
    const post = db.prepare(`
      SELECT p.*, u.nickname as userNickname, uni.name as universityName
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN universities uni ON p.university_id = uni.id
      WHERE p.id = ?
    `).get(params.id)

    if (!post) {
      return NextResponse.json({ error: '帖子不存在' }, { status: 404 })
    }

    return NextResponse.json(post)
  } catch (error) {
    return NextResponse.json({ error: '获取帖子详情失败' }, { status: 500 })
  }
}
```

- [ ] **Step 3: 创建评论API**

```typescript
import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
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

    const db = getDb()
    const id = uuidv4()
    const userId = (session.user as any).id

    db.prepare(`
      INSERT INTO comments (id, post_id, user_id, content)
      VALUES (?, ?, ?, ?)
    `).run(id, params.id, userId, content)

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
    const db = getDb()
    const comments = db.prepare(`
      SELECT c.*, u.nickname as userNickname
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `).all(params.id)

    return NextResponse.json(comments)
  } catch (error) {
    return NextResponse.json({ error: '获取评论失败' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/api/posts/route.ts src/app/api/posts/[id]/route.ts src/app/api/posts/[id]/comments/route.ts
git commit -m "feat: add posts and comments API routes"
```

---

### Task 10: 创建图片上传API

**Files:**
- Create: `src/app/api/upload/route.ts`

- [ ] **Step 1: 创建图片上传API**

```typescript
import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: '没有上传文件' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = path.extname(file.name)
    const filename = `${uuidv4()}${ext}`
    const filepath = path.join(process.cwd(), 'public', 'uploads', filename)

    await writeFile(filepath, buffer)

    const url = `/uploads/${filename}`

    return NextResponse.json({ success: true, url })
  } catch (error) {
    return NextResponse.json({ error: '上传失败' }, { status: 500 })
  }
}
```

- [ ] **Step 2: 创建 uploads 目录**

```bash
mkdir -p public/uploads
```

- [ ] **Step 3: Commit**

```bash
git add src/app/api/upload/route.ts
mkdir -p public/uploads && touch public/uploads/.gitkeep
git add public/uploads/.gitkeep
git commit -m "feat: add image upload API"
```

---

## Phase 6: 页面

### Task 11: 创建根布局和全局样式

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`

- [ ] **Step 1: 创建 src/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  @apply bg-gray-50;
}
```

- [ ] **Step 2: 创建 src/app/layout.tsx**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Providers from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '中国大学信息门户',
  description: '了解中国大学，分享校园生活',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: 创建 src/app/providers.tsx**

```typescript
'use client'

import { SessionProvider } from 'next-auth/react'

export default function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css src/app/providers.tsx
git commit -m "feat: add root layout and global styles"
```

---

### Task 12: 创建首页

**Files:**
- Create: `src/app/page.tsx`

- [ ] **Step 1: 创建首页**

```typescript
import Link from 'next/link'
import { getDb } from '@/lib/db'
import UniversityCard from '@/components/UniversityCard'
import PostCard from '@/components/PostCard'

export default function Home() {
  const db = getDb()

  // 获取前6所大学
  const universities = db.prepare('SELECT * FROM universities LIMIT 6').all()

  // 获取最新5篇帖子
  const posts = db.prepare(`
    SELECT p.*, u.nickname as userNickname, uni.name as universityName,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN universities uni ON p.university_id = uni.id
    ORDER BY p.created_at DESC
    LIMIT 5
  `).all()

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
```

- [ ] **Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add homepage"
```

---

### Task 13: 创建登录和注册页面

**Files:**
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/register/page.tsx`

- [ ] **Step 1: 创建登录页面**

```typescript
'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false
    })

    setLoading(false)

    if (result?.error) {
      setError(result.error)
    } else {
      router.push('/')
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">登录</h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        <p className="text-center mt-4 text-gray-600">
          还没有账号？{' '}
          <Link href="/register" className="text-blue-600 hover:text-blue-800">
            注册
          </Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建注册页面**

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, nickname })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '注册失败')
        setLoading(false)
        return
      }

      router.push('/login?registered=true')
    } catch {
      setError('注册失败')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">注册</h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">昵称</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        <p className="text-center mt-4 text-gray-600">
          已有账号？{' '}
          <Link href="/login" className="text-blue-600 hover:text-blue-800">
            登录
          </Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/\(auth\)/login/page.tsx src/app/\(auth\)/register/page.tsx
git commit -m "feat: add login and register pages"
```

---

### Task 14: 创建大学列表和详情页

**Files:**
- Create: `src/app/(university)/page.tsx`
- Create: `src/app/(university)/[id]/page.tsx`

- [ ] **Step 1: 创建大学列表页**

```typescript
import { getDb } from '@/lib/db'
import UniversityCard from '@/components/UniversityCard'
import type { University } from '@/types'

export default async function UniversitiesPage() {
  const db = getDb()
  const universities = db.prepare('SELECT * FROM universities ORDER BY name').all()

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">院校库</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {universities.map((uni: any) => (
          <UniversityCard key={uni.id} university={uni as University} />
        ))}
      </div>

      {universities.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          暂无院校数据
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 创建大学详情页**

```typescript
import { getDb } from '@/lib/db'
import Link from 'next/link'
import PostCard from '@/components/PostCard'
import type { Post } from '@/types'

export default async function UniversityDetailPage({
  params
}: {
  params: { id: string }
}) {
  const db = getDb()

  const university = db.prepare('SELECT * FROM universities WHERE id = ?').get(params.id) as any

  if (!university) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold">大学不存在</h1>
      </div>
    )
  }

  const posts = db.prepare(`
    SELECT p.*, u.nickname as userNickname,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    WHERE p.university_id = ?
    ORDER BY p.created_at DESC
  `).all(params.id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* University Info */}
      <div className="bg-white rounded-xl shadow-md p-8 mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{university.name}</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-600">
          <div>
            <span className="font-medium">所在地：</span>
            {university.province} · {university.city}
          </div>
          <div>
            <span className="font-medium">院校类型：</span>
            {university.type}
          </div>
          <div>
            <span className="font-medium">办学层次：</span>
            {university.level}
          </div>
        </div>
        {university.description && (
          <p className="mt-6 text-gray-700">{university.description}</p>
        )}
      </div>

      {/* Related Posts */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">相关帖子</h2>
          <Link
            href="/forum"
            className="text-blue-600 hover:text-blue-800"
          >
            发帖讨论 →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post: any) => (
            <PostCard key={post.id} post={post as Post} />
          ))}
        </div>

        {posts.length === 0 && (
          <p className="text-center text-gray-500 py-8">
            暂无相关帖子，<Link href="/forum" className="text-blue-600">去论坛发帖</Link>
          </p>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/\(university\)/page.tsx src/app/\(university\)/[id]/page.tsx
git commit -m "feat: add university list and detail pages"
```

---

### Task 15: 创建论坛页面

**Files:**
- Create: `src/app/(forum)/page.tsx`
- Create: `src/app/(forum)/[id]/page.tsx`

- [ ] **Step 1: 创建论坛列表页**

```typescript
import { getDb } from '@/lib/db'
import Link from 'next/link'
import PostCard from '@/components/PostCard'
import type { Post } from '@/types'

export default async function ForumPage() {
  const db = getDb()

  const posts = db.prepare(`
    SELECT p.*, u.nickname as userNickname, uni.name as universityName,
           (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as commentCount
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN universities uni ON p.university_id = uni.id
    ORDER BY p.created_at DESC
  `).all()

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">论坛</h1>
        <Link
          href="/forum/new"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          发布帖子
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post: any) => (
          <PostCard key={post.id} post={post as Post} />
        ))}
      </div>

      {posts.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          暂无帖子，<Link href="/forum/new" className="text-blue-600">成为第一个发帖的人</Link>
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 创建帖子详情页**

```typescript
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
```

- [ ] **Step 3: 创建评论组件 src/components/CommentSection.tsx**

```typescript
'use client'

import { useState, useEffect } from 'react'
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
          请先 <a href="/login" className="text-blue-600">登录</a> 后发表评论
        </p>
      )}

      <div className="space-y-4">
        {comments.map(comment => (
          <div key={comment.id} className="border-b pb-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
              <span>👤 {comment.userNickname || '匿名用户'}</span>
              <span>{new Date(comment.createdAt).toLocaleDateString('zh-CN')}</span>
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
```

- [ ] **Step 4: 创建发帖子页面 src/app/(forum)/new/page.tsx**

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import dynamic from 'next/dynamic'

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css'

export default function NewPostPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [universityId, setUniversityId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (status === 'loading') {
    return <div className="text-center py-12">加载中...</div>
  }

  if (!session) {
    router.push('/login')
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !content) {
      setError('标题和内容不能为空')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, universityId: universityId || null })
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || '发布失败')
        return
      }

      router.push('/forum')
    } catch {
      setError('发布失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">发布帖子</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-8">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">标题</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入帖子标题"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">关联大学（可选）</label>
          <input
            type="text"
            value={universityId}
            onChange={(e) => setUniversityId(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="留空表示不关联特定大学"
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">内容</label>
          <div className="h-64 mb-12">
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              className="h-full"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? '发布中...' : '发布帖子'}
        </button>
      </form>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/app/\(forum\)/page.tsx src/app/\(forum\)/[id]/page.tsx src/app/\(forum\)/new/page.tsx src/components/CommentSection.tsx
git commit -m "feat: add forum pages and comment section"
```

---

## 实施检查清单

完成以上所有任务后：

- [ ] 运行 `npm install` 安装依赖
- [ ] 运行 `npm run db:init` 初始化数据库
- [ ] 运行 `npm run db:seed` 预置大学数据
- [ ] 运行 `npm run dev` 启动开发服务器
- [ ] 访问 http://localhost:3000 验证首页
- [ ] 测试用户注册功能
- [ ] 测试用户登录功能
- [ ] 浏览院校库页面
- [ ] 发布帖子功能
- [ ] 评论功能
