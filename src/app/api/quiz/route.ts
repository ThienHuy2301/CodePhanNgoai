import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserFromRequest, requireAdmin } from '@/lib/auth'

// GET /api/quiz - List all published quizzes for users, all quizzes for admins
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    
    const quizzes = await db.quiz.findMany({
      where: user?.role === 'ADMIN' ? {} : { isPublished: true },
      include: {
        _count: {
          select: { questions: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(quizzes)
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/quiz - Create new quiz (admin only)
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    requireAdmin(user)

    const body = await request.json()
    const { title, description, price, duration, questions } = body

    if (!title || !description || price === undefined || !duration) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const quiz = await db.quiz.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        duration: parseInt(duration),
        questions: {
          create: questions?.map((q: any) => ({
            question: q.question,
            answers: {
              create: q.answers.map((a: any) => ({
                answer: a.answer,
                isCorrect: a.isCorrect
              }))
            }
          })) || []
        }
      },
      include: {
        questions: {
          include: {
            answers: true
          }
        }
      }
    })

    return NextResponse.json(quiz)
  } catch (error) {
    console.error('Error creating quiz:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}