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
