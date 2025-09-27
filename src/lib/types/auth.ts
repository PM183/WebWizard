import { Database } from './database'

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Poll = Database['public']['Tables']['polls']['Row']
export type PollOption = Database['public']['Tables']['poll_options']['Row']
export type Vote = Database['public']['Tables']['votes']['Row']
export type VoteSession = Database['public']['Tables']['vote_sessions']['Row']

export interface User {
  id: string
  email: string
  role: 'admin' | 'student'
  username?: string
  created_at: string
  is_active: boolean
}

export interface AuthUser {
  id: string
  email: string
  role: 'admin' | 'student'
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  email: string
  password: string
  username: string
  role: 'admin' | 'student'
}