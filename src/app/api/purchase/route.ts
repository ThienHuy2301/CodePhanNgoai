import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserFromRequest, requireAuth } from '@/lib/auth'

// POST /api/purchase - Purchase a quiz
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    requireAuth(user)

    const body = await request.json()
    const { quizId } = body

    if (!quizId) {
      return NextResponse.json(
        { error: 'Quiz ID is required' },
        { status: 400 }
      )
    }

    // Check if quiz exists and is published
    const quiz = await db.quiz.findFirst({
      where: {
        id: quizId,
        isPublished: true
      }
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz not found or not available' },
        { status: 404 }
      )
    }

    // Check if user already purchased this quiz
    const existingPurchase = await db.purchase.findUnique({
      where: {
        userId_quizId: {
          userId: user!.userId,
          quizId
        }
      }
    })

    if (existingPurchase) {
      return NextResponse.json(
        { error: 'Quiz already purchased' },
        { status: 400 }
      )
    }

    // Create purchase record
    const purchase = await db.purchase.create({
      data: {
        userId: user!.userId,
        quizId,
        amount: quiz.price
      },
      include: {
        quiz: true
      }
    })

    return NextResponse.json(purchase)
  } catch (error) {
    console.error('Error processing purchase:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET /api/purchase - Get user's purchases
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    requireAuth(user)

    const purchases = await db.purchase.findMany({
      where: {
        userId: user!.userId
      },
      include: {
        quiz: {
          include: {
            _count: {
              select: { questions: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(purchases)
  } catch (error) {
    console.error('Error fetching purchases:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}