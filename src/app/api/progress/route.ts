import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Lấy progress của user cho một course
export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json(
        { success: false, error: 'Course ID is required' },
        { status: 400 }
      );
    }

    // Lấy progress của tất cả lessons trong course
    const progress = await prisma.progress.findMany({
      where: {
        userId,
        lesson: {
          courseId,
        },
      },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            duration: true,
            order: true,
          },
        },
      },
      orderBy: {
        lesson: {
          order: 'asc',
        },
      },
    });

    // Lấy enrollment info
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        progress,
        enrollment,
      },
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch progress' },
      { status: 500 }
    );
  }
}

// POST - Cập nhật progress
export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { lessonId, watchedTime, completed } = await request.json();

    if (!lessonId) {
      return NextResponse.json(
        { success: false, error: 'Lesson ID is required' },
        { status: 400 }
      );
    }

    // Upsert progress
    const progress = await prisma.progress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        watchedTime: watchedTime || 0,
        completed: completed || false,
      },
      create: {
        userId,
        lessonId,
        watchedTime: watchedTime || 0,
        completed: completed || false,
      },
      include: {
        lesson: {
          include: {
            course: true,
          },
        },
      },
    });

    // Cập nhật course enrollment progress
    const courseId = progress.lesson.courseId;
    
    const [totalLessons, completedLessons] = await Promise.all([
      prisma.lesson.count({
        where: { courseId },
      }),
      prisma.progress.count({
        where: {
          userId,
          completed: true,
          lesson: {
            courseId,
          },
        },
      }),
    ]);

    const courseProgress = totalLessons > 0 
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

    // Cập nhật enrollment
    await prisma.enrollment.update({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      data: {
        progress: courseProgress,
        completedAt: courseProgress === 100 ? new Date() : null,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        progress,
        courseProgress,
      },
      message: 'Progress updated successfully',
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update progress' },
      { status: 500 }
    );
  }
}