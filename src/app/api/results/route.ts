import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserFromRequest, requireAuth } from '@/lib/auth'

// POST /api/results - Submit quiz results
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    requireAuth(user)

    const body = await request.json()
    const { quizId, answers } = body

    if (!quizId || !answers) {
      return NextResponse.json(
        { error: 'Quiz ID and answers are required' },
        { status: 400 }
      )
    }

    // Verify user has purchased the quiz
    const purchase = await db.purchase.findUnique({
      where: {
        userId_quizId: {
          userId: user!.userId,
          quizId
        }
      }
    })

    if (!purchase) {
      return NextResponse.json(
        { error: 'Quiz not purchased' },
        { status: 403 }
      )
    }

    // Get quiz with questions and correct answers
    const quiz = await db.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          include: {
            answers: true
          }
        }
      }
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz not found' },
        { status: 404 }
      )
    }

    // Calculate score
    let score = 0
    const totalQuestions = quiz.questions.length

    quiz.questions.forEach((question) => {
      const userAnswer = answers[question.id]
      const correctAnswer = question.answers.find(a => a.isCorrect)
      
      if (userAnswer === correctAnswer?.id) {
        score++
      }
    })

    // Save result
    const result = await db.result.create({
      data: {
        userId: user!.userId,
        quizId,
        score,
        totalQuestions,
        answers: answers
      },
      include: {
        quiz: true
      }
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error submitting results:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET /api/results - Get user's quiz results
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    requireAuth(user)

    const results = await db.result.findMany({
      where: {
        userId: user!.userId
      },
      include: {
        quiz: true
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