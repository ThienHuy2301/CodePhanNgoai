# Mini Learning Platform

A complete mini e-learning platform built with Next.js 13+, PostgreSQL, and Prisma. This application allows users to browse, purchase, and take interactive quizzes while providing administrators with tools to manage content and monitor user progress.

## Features

### User Features
- **User Authentication**: Register/login with JWT-based authentication
- **Quiz Browsing**: Browse available quizzes with detailed information
- **Purchase System**: Mock purchase system for quiz access
- **Interactive Quiz Taking**: Timed quizzes with multiple-choice questions
- **Progress Tracking**: View quiz results and performance history
- **Responsive Design**: Mobile-friendly interface using TailwindCSS

### Admin Features
- **Quiz Management**: Create, edit, delete, and publish/unpublish quizzes
- **User Management**: View user statistics and activity
- **Results Monitoring**: Track all quiz attempts and scores
- **Analytics Dashboard**: Overview of platform statistics

## Technology Stack

- **Frontend**: Next.js 13+ (App Router), React, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with httpOnly cookies
- **Styling**: TailwindCSS

## Database Schema

The application uses the following main entities:
- **Users**: User accounts with roles (USER/ADMIN)
- **Quizzes**: Quiz content with pricing and duration
- **Questions**: Individual questions within quizzes
- **Answers**: Multiple choice answers with correct answer marking
- **Purchases**: User quiz purchases tracking
- **Results**: Quiz attempt results and answers

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mini-learning-ec312
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env.local` file in the root directory:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/mini_learning_db?schema=public"

   # JWT Secret
   JWT_SECRET="your-super-secret-jwt-key"

   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-nextauth-secret-key"

   # App Configuration
   NODE_ENV="development"
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push database schema
   npm run db:push
   
   # Seed with sample data
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the application.

## Sample Data

The seed script creates:

### Users
- **Admin**: `admin@example.com` (password: `admin123`)
- **Test Users**: 
  - `john@example.com` (password: `user123`)
  - `jane@example.com` (password: `user123`)

### Quizzes
- **JavaScript Fundamentals** - $9.99, 15 minutes, 5 questions
- **React Basics** - $14.99, 20 minutes, 5 questions  
- **Python Programming** - $12.99, 25 minutes, 3 questions

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Quizzes
- `GET /api/quiz` - List all published quizzes
- `GET /api/quiz/[id]` - Get quiz details
- `POST /api/quiz` - Create quiz (admin only)
- `PUT /api/quiz/[id]` - Update quiz (admin only)
- `DELETE /api/quiz/[id]` - Delete quiz (admin only)

### Purchases
- `GET /api/purchase` - Get user purchases
- `POST /api/purchase` - Purchase a quiz

### Results
- `GET /api/results` - Get user quiz results
- `POST /api/results` - Submit quiz answers

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/results` - Get all quiz results (admin only)

## Pages

### Public Pages
- `/` - Home page
- `/login` - User login
- `/register` - User registration
- `/quiz` - Browse available quizzes

### User Pages (Authentication Required)
- `/dashboard` - User dashboard
- `/quiz/[id]` - Take a quiz
- `/result/[id]` - View quiz results
- `/checkout` - Purchase quiz

### Admin Pages (Admin Role Required)
- `/admin` - Admin dashboard
- `/admin/quiz` - Manage quizzes
- `/admin/users` - View users
- `/admin/results` - View all results

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data

### Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── admin/             # Admin pages
│   ├── quiz/              # Quiz-related pages
│   └── ...                # Other pages
├── components/            # Reusable React components
├── lib/                   # Utility functions
│   ├── auth.ts           # Authentication utilities
│   ├── db.ts             # Database connection
│   └── jwt.ts            # JWT utilities
└── ...
prisma/
├── schema.prisma         # Database schema
└── seed.ts              # Database seeding script
```

## Security Features

- JWT-based authentication with httpOnly cookies
- Password hashing using bcryptjs
- Role-based access control (USER/ADMIN)
- Protected API routes with authentication middleware
- Input validation and sanitization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
