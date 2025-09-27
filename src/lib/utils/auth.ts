import { createClient } from '../supabase/server'
import { NextRequest } from 'next/server'
import type { User } from '../types/auth'

export async function getUser(): Promise<User | null> {
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error || !user) return null
    
    // Get profile information
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    if (!profile) return null
    
    return {
      id: user.id,
      email: user.email!,
      role: profile.role,
      username: profile.username,
      created_at: profile.created_at,
      is_active: profile.is_active,
    }
  } catch (error) {
    console.error('Error getting user:', error)
    return null
  }
}

export async function requireAuth(): Promise<User> {
  const user = await getUser()
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

export async function requireAdmin(): Promise<User> {
  const user = await requireAuth()
  if (user.role !== 'admin') {
    throw new Error('Admin access required')
  }
  return user
}

export async function getUserFromRequest(request: NextRequest): Promise<User | null> {
  try {
    const supabase = await createClient()
    
    // Extract token from Authorization header
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')
    
    if (!token) return null
    
    const { data: { user }, error } = await supabase.auth.getUser(token)
    
    if (error || !user) return null
    
    // Get profile information
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    if (!profile) return null
    
    return {
      id: user.id,
      email: user.email!,
      role: profile.role,
      username: profile.username,
      created_at: profile.created_at,
      is_active: profile.is_active,
    }
  } catch (error) {
    console.error('Error getting user from request:', error)
    return null
  }
}

export function isAdmin(user: User | null): boolean {
  return user?.role === 'admin'
}

export function isStudent(user: User | null): boolean {
  return user?.role === 'student'
}

export function canAccessAdminPanel(user: User | null): boolean {
  return isAdmin(user) && user?.is_active === true
}

export function canCreatePolls(user: User | null): boolean {
  return isAdmin(user) && user?.is_active === true
}

export function canVote(user: User | null): boolean {
  return user?.is_active === true
}