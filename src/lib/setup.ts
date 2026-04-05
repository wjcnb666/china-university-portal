import { initDb } from './initDb'
import { seedUniversities } from './seed'

async function setup() {
  console.log('Initializing database...')
  await initDb()
  console.log('Seeding universities...')
  await seedUniversities()
  console.log('Setup complete!')
}

setup().catch(console.error)
