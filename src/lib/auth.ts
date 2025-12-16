import { NextRequest } from 'next/server'
import { JWTPayload, verifyToken } from './jwt'

export function getTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }
  
  // Also check cookies
  const token = request.cookies.get('token')?.value
  return token || null
}

export function getUserFromRequest(request: NextRequest): JWTPayload | null {
  const token = getTokenFromRequest(request)
  if (!token) return null
  
  return verifyToken(token)
}

export function requireAuth(user: JWTPayload | null): JWTPayload {
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

export function requireAdmin(user: JWTPayload | null): JWTPayload {
  const authUser = requireAuth(user)
  if (authUser.role !== 'ADMIN') {
    throw new Error('Admin access required')
  }
  return authUser
}

//Thêm
enum Role {
  USER
  ADMIN
  INSTRUCTOR
}