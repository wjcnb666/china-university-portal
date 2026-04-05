import initSqlJs, { Database as SqlJsDatabase, Statement } from 'sql.js'
import path from 'path'
import fs from 'fs'

const dbPath = path.join(process.cwd(), 'university.db')

let db: SqlJsDatabase | null = null
let initPromise: Promise<SqlJsDatabase> | null = null

async function getDatabase(): Promise<SqlJsDatabase> {
  if (db) return db
  if (initPromise) return initPromise

  initPromise = (async () => {
    const SQL = await initSqlJs()

    // Try to load existing database
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath)
      db = new SQL.Database(fileBuffer)
    } else {
      db = new SQL.Database()
    }

    // Auto-save on exit
    process.on('exit', () => saveDb())
    process.on('SIGINT', () => {
      saveDb()
      process.exit()
    })

    return db
  })()

  return initPromise
}

export function saveDb(): void {
  if (db) {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  }
}

export async function getDb(): Promise<SqlJsDatabase> {
  return getDatabase()
}

export function closeDb(): void {
  if (db) {
    saveDb()
    db.close()
    db = null
  }
}

// Helper function to get a single row
export function getOne(db: SqlJsDatabase, sql: string, params: any[] = []): Record<string, any> | null {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  if (stmt.step()) {
    const result = stmt.getAsObject()
    stmt.free()
    return result
  }
  stmt.free()
  return null
}

// Helper function to get all rows
export function getAll(db: SqlJsDatabase, sql: string, params: any[] = []): Record<string, any>[] {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const results: Record<string, any>[] = []
  while (stmt.step()) {
    results.push(stmt.getAsObject())
  }
  stmt.free()
  return results
}

// Helper function to run a statement
export function run(db: SqlJsDatabase, sql: string, params: any[] = []): void {
  const stmt = db.prepare(sql)
  stmt.run(params)
  stmt.free()
}
