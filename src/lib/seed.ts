import { getDb, saveDb } from './db'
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

export async function seedUniversities(): Promise<void> {
  const db = await getDb()

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO universities (id, name, province, city, type, level)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  for (const uni of universities) {
    const id = uuidv4()
    insertStmt.run([id, uni.name, uni.province, uni.city, uni.type, uni.level])
  }

  saveDb()
  console.log(`Seeded ${universities.length} universities`)
}
