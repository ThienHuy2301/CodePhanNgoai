'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import Link from 'next/link'

interface Result {
  id: string
  score: number
  totalQuestions: number
  completedAt: string
  answers: Record<string, string>
  quiz: {
    id: string
    title: string
    description: string
    questions: Array<{
      id: string
      question: string
      answers: Array<{
        id: string
        answer: string
        isCorrect: boolean
      }>
    }>
  }
}

export default function ResultPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const resultId = params.id as string
  
  const [result, setResult] = useState<Result | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }

    fetchResult()
  }, [user, resultId, router])

  const fetchResult = async () => {
    try {
      const token = localStorage.getItem('token')
      
      // First get the result
      const resultResponse = await fetch('/api/results', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (resultResponse.ok) {
        const results = await resultResponse.json()
        const targetResult = results.find((r: any) => r.id === resultId)
        
        if (!targetResult) {
          setError('Result not found')
          return
        }

        // Get quiz details with correct answers (admin only, so we'll use a different approach)
        const quizResponse = await fetch(`/api/quiz/${targetResult.quizId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (quizResponse.ok) {
          const quizData = await quizResponse.json()
          setResult({
            ...targetResult,
            quiz: quizData
          })
        } else {
          setResult(targetResult)
        }
      } else {
        setError('Failed to load result')
      }
    } catch (error) {
      setError('Error loading result')
    } finally {
      setLoading(false)
    }
  }

  const getScorePercentage = () => {
    if (!result) return 0
    return Math.round((result.score / result.totalQuestions) * 100)
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600'
    if (percentage >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreMessage = (percentage: number) => {
    if (percentage >= 90) return 'Excellent! Outstanding performance!'
    if (percentage >= 80) return 'Great job! You did very well!'
    if (percentage >= 70) return 'Good work! Room for improvement.'
    if (percentage >= 60) return 'Not bad, but you can do better.'
    return 'Keep studying and try again!'
  }

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
        <p className="text-gray-600 mb-4">{error}</p>
        <Link
          href="/dashboard"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Result Not Found</h1>
        <Link
          href="/dashboard"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const percentage = getScorePercentage()

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Quiz Results</h1>
      
      {/* Score Summary */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-8 text-center">
        <h2 className="text-2xl font-semibold mb-4">{result.quiz.title}</h2>
        
        <div className="mb-6">
          <div className={`text-6xl font-bold ${getScoreColor(percentage)} mb-2`}>
            {percentage}%
          </div>
          <div className="text-xl text-gray-600 mb-2">
            {result.score} out of {result.totalQuestions} correct
          </div>
          <div className={`text-lg font-medium ${getScoreColor(percentage)}`}>
            {getScoreMessage(percentage)}
          </div>
        </div>

        <div className="flex justify-center mb-6">
          <div className="w-32 h-32 relative">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-gray-200"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - percentage / 100)}`}
                className={getScoreColor(percentage)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-2xl font-bold ${getScoreColor(percentage)}`}>
                {percentage}%
              </span>
            </div>
          </div>
        </div>

        <div className="text-gray-500 text-sm">
          Completed on {new Date(result.completedAt).toLocaleDateString()} at{' '}
          {new Date(result.completedAt).toLocaleTimeString()}
        </div>
      </div>

      {/* Question Review */}
      {result.quiz.questions && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-6">Question Review</h3>
          
          <div className="space-y-6">
            {result.quiz.questions.map((question, index) => {
              const userAnswerId = result.answers[question.id]
              const correctAnswer = question.answers.find(a => a.isCorrect)
              const userAnswer = question.answers.find(a => a.id === userAnswerId)
              const isCorrect = userAnswerId === correctAnswer?.id

              return (
                <div key={question.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="text-lg font-medium text-gray-900 flex-1">
                      {index + 1}. {question.question}
                    </h4>
                    <span className={`ml-4 px-3 py-1 rounded-full text-sm font-medium ${
                      isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-700 w-20">Your answer:</span>
                      <span className={`${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                        {userAnswer?.answer || 'No answer selected'}
                      </span>
                    </div>
                    
                    {!isCorrect && correctAnswer && (
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-700 w-20">Correct answer:</span>
                        <span className="text-green-600">{correctAnswer.answer}</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-8 flex justify-center space-x-4">
        <Link
          href="/dashboard"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition-colors"
        >
          Back to Dashboard
        </Link>
        <Link
          href={`/quiz/${result.quiz.id}`}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md font-medium transition-colors"
        >
          Retake Quiz
        </Link>
      </div>
    </div>
  )
}