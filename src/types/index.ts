export interface User {
  id: string
  email: string
  nickname: string
  avatar?: string
  role: 'user' | 'admin'
  created_at: string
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
  created_at: string
}

export interface Post {
  id: string
  user_id: string
  userNickname?: string
  university_id?: string
  universityName?: string
  title: string
  content: string
  created_at: string
  commentCount?: number
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  userNickname?: string
  content: string
  created_at: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
