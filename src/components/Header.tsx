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