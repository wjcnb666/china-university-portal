import { getDb, getAll } from '@/lib/db'
import UniversityCard from '@/components/UniversityCard'
import type { University } from '@/types'

export const dynamic = 'force-dynamic'

export default async function UniversitiesPage() {
  const db = await getDb()
  const universities = getAll(db, 'SELECT * FROM universities ORDER BY name')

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
