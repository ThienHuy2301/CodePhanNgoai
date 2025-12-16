'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'

interface Quiz {
  id: string
  title: string
  description: string
  price: number
  duration: number
  _count: {
    questions: number
  }
}

export default function CheckoutPage() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const quizId = searchParams.get('quizId')
  
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }

    if (!quizId) {
      router.push('/quiz')
      return
    }

    fetchQuiz()
  }, [user, quizId, router])

  const fetchQuiz = async () => {
    try {
      const response = await fetch(`/api/quiz/${quizId}`)
      if (response.ok) {
        const data = await response.json()
        setQuiz(data)
      } else {
        setError('Quiz not found')
      }
    } catch (error) {
      setError('Error loading quiz')
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async () => {
    if (!quiz || !user) return

    setPurchasing(true)
    setError('')

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quizId: quiz.id })
      })

      if (response.ok) {
        router.push('/dashboard')
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Purchase failed')
      }
    } catch (error) {
      setError('Purchase failed. Please try again.')
    } finally {
      setPurchasing(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error && !quiz) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
        <p className="text-gray-600">{error}</p>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Quiz Not Found</h1>
        <p className="text-gray-600">The quiz you're looking for doesn't exist.</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-semibold mb-4">{quiz.title}</h2>
        <p className="text-gray-600 mb-6">{quiz.description}</p>
        
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Quiz Details</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>{quiz._count.questions} questions</li>
              <li>{quiz.duration} minutes duration</li>
              <li>Unlimited attempts</li>
              <li>Instant results</li>
            </ul>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">What's included</h3>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>✓ Access to all questions</li>
              <li>✓ Detailed explanations</li>
              <li>✓ Progress tracking</li>
              <li>✓ Certificate of completion</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Order Summary</h3>
        
        <div className="flex justify-between items-center py-3 border-b">
          <span>{quiz.title}</span>
          <span className="font-semibold">${quiz.price.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between items-center py-3 text-lg font-bold">
          <span>Total</span>
          <span className="text-green-600">${quiz.price.toFixed(2)}</span>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <button
          onClick={handlePurchase}
          disabled={purchasing}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white py-3 px-4 rounded-md font-medium text-lg transition-colors"
        >
          {purchasing ? 'Processing...' : `Purchase for $${quiz.price.toFixed(2)}`}
        </button>

        <p className="text-xs text-gray-500 mt-4 text-center">
          By purchasing, you agree to our terms of service. This is a mock purchase - no real payment will be processed.
        </p>
      </div>
    </div>
  )
}