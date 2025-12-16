'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Purchase {
  id: string
  createdAt: string
  quiz: {
    id: string
    title: string
    description: string
    _count: {
      questions: number
    }
  }
}

interface Result {
  id: string
  score: number
  totalQuestions: number
  completedAt: string
  quiz: {
    id: string
    title: string
  }
}

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
      return
    }

    if (user) {
      fetchDashboardData()
    }
  }, [user, loading, router])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      const [purchasesRes, resultsRes] = await Promise.all([
        fetch('/api/purchase', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        fetch('/api/results', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      ])

      if (purchasesRes.ok) {
        const purchasesData = await purchasesRes.json()
        setPurchases(purchasesData)
      }

      if (resultsRes.ok) {
        const resultsData = await resultsRes.json()
        setResults(resultsData)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setDataLoading(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Purchased Quizzes */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">My Quizzes</h2>
          
          {dataLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : purchases.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">You haven't purchased any quizzes yet.</p>
              <Link
                href="/quiz"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
              >
                Browse Quizzes
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {purchases.map((purchase) => (
                <div key={purchase.id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold">{purchase.quiz.title}</h3>
                  <p className="text-gray-600 text-sm mb-2">{purchase.quiz.description}</p>
                  <p className="text-sm text-gray-500 mb-3">
                    {purchase.quiz._count.questions} questions
                  </p>
                  
                  <div className="flex space-x-2">
                    <Link
                      href={`/quiz/${purchase.quiz.id}`}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                    >
                      Take Quiz
                    </Link>
                    
                    {results.find(r => r.quiz.id === purchase.quiz.id) && (
                      <Link
                        href={`/result/${results.find(r => r.quiz.id === purchase.quiz.id)?.id}`}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                      >
                        View Results
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quiz Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Results</h2>
          
          {dataLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : results.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No quiz results yet.</p>
              <p className="text-gray-500 text-sm">Complete a quiz to see your results here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.slice(0, 5).map((result) => (
                <div key={result.id} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold">{result.quiz.title}</h3>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-lg font-bold text-blue-600">
                      {result.score}/{result.totalQuestions}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(result.completedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(result.score / result.totalQuestions) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <Link
                    href={`/result/${result.id}`}
                    className="inline-block mt-2 text-blue-600 hover:underline text-sm"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}