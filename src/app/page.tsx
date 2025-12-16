'use client'

import Link from 'next/link'
import { useAuth } from '@/components/AuthProvider'

export default function Home() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">
        Welcome to Mini Learning Platform
      </h1>
      
      <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
        Enhance your knowledge with our interactive quizzes. Purchase quizzes, 
        take them at your own pace, and track your progress.
      </p>

      {user ? (
        <div className="space-y-4">
          <p className="text-lg text-gray-700">
            Welcome back, <span className="font-semibold">{user.name}</span>!
          </p>
          
          <div className="flex justify-center space-x-4">
            <Link
              href="/dashboard"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Go to Dashboard
            </Link>
            
            <Link
              href="/quiz"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Browse Quizzes
            </Link>
          </div>
          
          {user.role === 'ADMIN' && (
            <div className="mt-6">
              <Link
                href="/admin"
                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Admin Dashboard
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-lg text-gray-700 mb-6">
            Get started by creating an account or logging in.
          </p>
          
          <div className="flex justify-center space-x-4">
            <Link
              href="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Get Started
            </Link>
            
            <Link
              href="/login"
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      )}

      <div className="mt-12 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-3">Interactive Quizzes</h3>
          <p className="text-gray-600">
            Take engaging quizzes with multiple choice questions and instant feedback.
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-3">Track Progress</h3>
          <p className="text-gray-600">
            Monitor your learning progress and see detailed results for each quiz.
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-3">Affordable Learning</h3>
          <p className="text-gray-600">
            Purchase individual quizzes at affordable prices and learn at your own pace.
          </p>
        </div>
      </div>
    </div>
  )
}
