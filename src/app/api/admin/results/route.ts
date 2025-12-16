import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserFromRequest, requireAdmin } from '@/lib/auth'

// GET /api/admin/results - Get all quiz results (admin only)
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    requireAdmin(user)

    const results = await db.result.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        quiz: {
          select: {
            id: true,
            title: true
          }
        }
      },
      orderBy: { completedAt: 'desc' }
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error('Error fetching results:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}