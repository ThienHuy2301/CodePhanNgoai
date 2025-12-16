'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import Link from 'next/link'

interface Quiz {
  id: string
  title: string
  description: string
  price: number
  duration: number
  isPublished: boolean
  _count: {
    questions: number
  }
}

export default function QuizListPage() {
  const { user } = useAuth()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)
  const [purchasedQuizIds, setPurchasedQuizIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchQuizzes()
    if (user) {
      fetchPurchases()
    }
  }, [user])

  const fetchQuizzes = async () => {
    try {
      const response = await fetch('/api/quiz')
      if (response.ok) {
        const data = await response.json()
        setQuizzes(data)
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPurchases = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/purchase', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const purchases = await response.json()
        const purchasedIds = new Set(purchases.map((p: any) => p.quiz.id))
        setPurchasedQuizIds(purchasedIds)
      }
    } catch (error) {
      console.error('Error fetching purchases:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Browse Quizzes</h1>
      
      {quizzes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No quizzes available at the moment.</p>
          <p className="text-gray-500">Check back later for new content!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => {
            const isPurchased = purchasedQuizIds.has(quiz.id)
            
            return (
              <div key={quiz.id} className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-2">{quiz.title}</h2>
                <p className="text-gray-600 mb-4">{quiz.description}</p>
                
                <div className="flex justify-between items-center mb-4 text-sm text-gray-500">
                  <span>{quiz._count.questions} questions</span>
                  <span>{quiz.duration} minutes</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-green-600">
                    ${quiz.price.toFixed(2)}
                  </span>
                  
                  {!user ? (
                    <Link
                      href="/login"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                    >
                      Login to Purchase
                    </Link>
                  ) : isPurchased ? (
                    <Link
                      href={`/quiz/${quiz.id}`}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                    >
                      Take Quiz
                    </Link>
                  ) : (
                    <Link
                      href={`/checkout?quizId=${quiz.id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                    >
                      Purchase
                    </Link>
                  )}
                </div>
                
                {isPurchased && (
                  <div className="mt-2">
                    <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      Purchased
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}