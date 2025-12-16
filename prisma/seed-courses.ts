import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Tạo instructor
  const instructor = await prisma.user.create({
    data: {
      email: 'instructor@example.com',
      password: 'hashed_password', // Hash với bcrypt
      name: 'John Instructor',
      role: 'INSTRUCTOR',
    },
  });

  // Tạo course
  const course = await prisma.course.create({
    data: {
      title: 'Học Next.js từ đầu',
      slug: 'hoc-nextjs-tu-dau',
      description: 'Khóa học Next.js toàn diện từ cơ bản đến nâng cao',
      price: 500000,
      discountPrice: 399000,
      level: 'beginner',
      status: 'published',
      instructorId: instructor.id,
      lessons: {
        create: [
          {
            title: 'Giới thiệu Next.js',
            description: 'Tìm hiểu Next.js là gì',
            videoUrl: 'https://example.com/video1.mp4',
            duration: 600,
            order: 1,
            isFree: true,
          },
          {
            title: 'Setup dự án',
            description: 'Cách setup dự án Next.js',
            videoUrl: 'https://example.com/video2.mp4',
            duration: 900,
            order: 2,
          },
        ],
      },
    },
  });

  console.log('Seeded:', { instructor, course });
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());