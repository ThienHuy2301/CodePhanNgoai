import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserFromRequest, requireAdmin } from '@/lib/auth'

// GET /api/quiz/[id] - Get quiz details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request)
    const { id } = params

    const quiz = await db.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            answers: user?.role === 'ADMIN' ? true : {
              select: {
                id: true,
                answer: true,
                isCorrect: false // Hide correct answers for regular users
              }
            }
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

    // For regular users, check if quiz is published and if they have purchased it
    if (user?.role !== 'ADMIN') {
      if (!quiz.isPublished) {
        return NextResponse.json(
          { error: 'Quiz not found' },
          { status: 404 }
        )
      }

      // Check if user has purchased the quiz
      if (user) {
        const purchase = await db.purchase.findUnique({
          where: {
            userId_quizId: {
              userId: user.userId,
              quizId: id
            }
          }
        })

        if (!purchase) {
          // Return quiz without questions if not purchased
          return NextResponse.json({
            ...quiz,
            questions: []
          })
        }
      } else {
        // Return quiz without questions if not logged in
        return NextResponse.json({
          ...quiz,
          questions: []
        })
      }
    }

    return NextResponse.json(quiz)
  } catch (error) {
    console.error('Error fetching quiz:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/quiz/[id] - Update quiz (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request)
    requireAdmin(user)

    const { id } = params
    const body = await request.json()
    const { title, description, price, duration, isPublished, questions } = body

    // Update quiz
    const quiz = await db.quiz.update({
      where: { id },
      data: {
        title,
        description,
        price: price ? parseFloat(price) : undefined,
        duration: duration ? parseInt(duration) : undefined,
        isPublished
      }
    })

    // If questions are provided, update them
    if (questions) {
      // Delete existing questions and answers
      await db.question.deleteMany({
        where: { quizId: id }
      })

      // Create new questions
      await db.question.createMany({
        data: questions.map((q: any) => ({
          quizId: id,
          question: q.question,
          answers: {
            create: q.answers.map((a: any) => ({
              answer: a.answer,
              isCorrect: a.isCorrect
            }))
          }
        }))
      })
    }

    const updatedQuiz = await db.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            answers: true
          }
        }
      }
    })

    return NextResponse.json(updatedQuiz)
  } catch (error) {
    console.error('Error updating quiz:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/quiz/[id] - Delete quiz (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request)
    requireAdmin(user)

    const { id } = params

    await db.quiz.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Quiz deleted successfully' })
  } catch (error) {
    console.error('Error deleting quiz:', error)
    if (error instanceof Error && error.message.includes('required')) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}