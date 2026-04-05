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
