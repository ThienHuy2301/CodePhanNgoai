import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN'
    }
  })

  // Create regular users
  const userPassword = await bcrypt.hash('user123', 12)
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      email: 'john@example.com',
      password: userPassword,
      name: 'John Doe',
      role: 'USER'
    }
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      email: 'jane@example.com',
      password: userPassword,
      name: 'Jane Smith',
      role: 'USER'
    }
  })

  // Create quizzes with questions and answers
  const javascriptQuiz = await prisma.quiz.create({
    data: {
      title: 'JavaScript Fundamentals',
      description: 'Test your knowledge of JavaScript basics including variables, functions, and control structures.',
      price: 9.99,
      duration: 15,
      isPublished: true,
      questions: {
        create: [
          {
            question: 'What is the correct way to declare a variable in JavaScript?',
            answers: {
              create: [
                { answer: 'var myVar = 5;', isCorrect: true },
                { answer: 'variable myVar = 5;', isCorrect: false },
                { answer: 'declare myVar = 5;', isCorrect: false },
                { answer: 'v myVar = 5;', isCorrect: false }
              ]
            }
          },
          {
            question: 'Which of the following is NOT a JavaScript data type?',
            answers: {
              create: [
                { answer: 'string', isCorrect: false },
                { answer: 'boolean', isCorrect: false },
                { answer: 'integer', isCorrect: true },
                { answer: 'undefined', isCorrect: false }
              ]
            }
          },
          {
            question: 'What does the === operator do in JavaScript?',
            answers: {
              create: [
                { answer: 'Compares values only', isCorrect: false },
                { answer: 'Compares values and types', isCorrect: true },
                { answer: 'Assigns a value', isCorrect: false },
                { answer: 'Creates a new variable', isCorrect: false }
              ]
            }
          },
          {
            question: 'How do you create a function in JavaScript?',
            answers: {
              create: [
                { answer: 'function myFunction() {}', isCorrect: true },
                { answer: 'create myFunction() {}', isCorrect: false },
                { answer: 'def myFunction() {}', isCorrect: false },
                { answer: 'func myFunction() {}', isCorrect: false }
              ]
            }
          },
          {
            question: 'What is the result of 3 + "3" in JavaScript?',
            answers: {
              create: [
                { answer: '6', isCorrect: false },
                { answer: '"33"', isCorrect: true },
                { answer: 'Error', isCorrect: false },
                { answer: 'undefined', isCorrect: false }
              ]
            }
          }
        ]
      }
    }
  })

  const reactQuiz = await prisma.quiz.create({
    data: {
      title: 'React Basics',
      description: 'Learn the fundamentals of React including components, props, and state management.',
      price: 14.99,
      duration: 20,
      isPublished: true,
      questions: {
        create: [
          {
            question: 'What is JSX in React?',
            answers: {
              create: [
                { answer: 'A JavaScript extension that allows HTML-like syntax', isCorrect: true },
                { answer: 'A CSS preprocessor', isCorrect: false },
                { answer: 'A database query language', isCorrect: false },
                { answer: 'A testing framework', isCorrect: false }
              ]
            }
          },
          {
            question: 'How do you pass data to a child component in React?',
            answers: {
              create: [
                { answer: 'Using props', isCorrect: true },
                { answer: 'Using state', isCorrect: false },
                { answer: 'Using context only', isCorrect: false },
                { answer: 'Using refs', isCorrect: false }
              ]
            }
          },
          {
            question: 'What hook is used to manage state in functional components?',
            answers: {
              create: [
                { answer: 'useEffect', isCorrect: false },
                { answer: 'useState', isCorrect: true },
                { answer: 'useContext', isCorrect: false },
                { answer: 'useReducer', isCorrect: false }
              ]
            }
          },
          {
            question: 'What is the virtual DOM in React?',
            answers: {
              create: [
                { answer: 'A copy of the real DOM kept in memory', isCorrect: true },
                { answer: 'A CSS styling method', isCorrect: false },
                { answer: 'A debugging tool', isCorrect: false },
                { answer: 'A server-side rendering technique', isCorrect: false }
              ]
            }
          },
          {
            question: 'Which method is called when a component is first created?',
            answers: {
              create: [
                { answer: 'componentDidMount', isCorrect: true },
                { answer: 'componentDidUpdate', isCorrect: false },
                { answer: 'componentWillUnmount', isCorrect: false },
                { answer: 'render', isCorrect: false }
              ]
            }
          }
        ]
      }
    }
  })

  const pythonQuiz = await prisma.quiz.create({
    data: {
      title: 'Python Programming',
      description: 'Master Python basics including syntax, data structures, and object-oriented programming.',
      price: 12.99,
      duration: 25,
      isPublished: true,
      questions: {
        create: [
          {
            question: 'Which of the following is the correct way to define a function in Python?',
            answers: {
              create: [
                { answer: 'def my_function():', isCorrect: true },
                { answer: 'function my_function():', isCorrect: false },
                { answer: 'define my_function():', isCorrect: false },
                { answer: 'func my_function():', isCorrect: false }
              ]
            }
          },
          {
            question: 'What is the output of print(type([]))?',
            answers: {
              create: [
                { answer: '<class \'list\'>', isCorrect: true },
                { answer: '<class \'array\'>', isCorrect: false },
                { answer: '<class \'tuple\'>', isCorrect: false },
                { answer: '<class \'dict\'>', isCorrect: false }
              ]
            }
          },
          {
            question: 'How do you create a dictionary in Python?',
            answers: {
              create: [
                { answer: '{}', isCorrect: true },
                { answer: '[]', isCorrect: false },
                { answer: '()', isCorrect: false },
                { answer: '<>', isCorrect: false }
              ]
            }
          }
        ]
      }
    }
  })

  // Create some purchases for user1
  await prisma.purchase.createMany({
    data: [
      {
        userId: user1.id,
        quizId: javascriptQuiz.id,
        amount: javascriptQuiz.price
      },
      {
        userId: user1.id,
        quizId: reactQuiz.id,
        amount: reactQuiz.price
      }
    ]
  })

  // Create some quiz results
  await prisma.result.create({
    data: {
      userId: user1.id,
      quizId: javascriptQuiz.id,
      score: 4,
      totalQuestions: 5,
      answers: {
        // Mock answers - would need actual question IDs in real scenario
        'question1': 'answer1',
        'question2': 'answer2'
      }
    }
  })

  await prisma.result.create({
    data: {
      userId: user1.id,
      quizId: reactQuiz.id,
      score: 3,
      totalQuestions: 5,
      answers: {
        'question1': 'answer1',
        'question2': 'answer2'
      }
    }
  })

  console.log('Seeding finished.')
  console.log('Created admin user: admin@example.com (password: admin123)')
  console.log('Created test users: john@example.com, jane@example.com (password: user123)')
  console.log('Created 3 quizzes with questions')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })