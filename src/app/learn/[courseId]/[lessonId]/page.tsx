'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, CheckCircle, Circle } from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import CommentSection from '@/components/CommentSection';

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string;
  duration: number;
  order: number;
}

export default function LearnPage({
  params,
}: {
  params: { courseId: string; lessonId: string };
}) {
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<any>({});
  const [userId] = useState('user-id-here'); // TODO: Get from session

  useEffect(() => {
    fetchCourseData();
    fetchProgress();
  }, [params.courseId, params.lessonId]);

  const fetchCourseData = async () => {
    try {
      const res = await fetch(`/api/courses/${params.courseId}`);
      const data = await res.json();
      
      if (data.success) {
        setCourse(data.data);
        setLessons(data.data.lessons);
        const lesson = data.data.lessons.find((l: Lesson) => l.id === params.lessonId);
        setCurrentLesson(lesson);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await fetch(`/api/progress?courseId=${params.courseId}`, {
        headers: {
          'x-user-id': userId,
        },
      });
      const data = await res.json();
      
      if (data.success) {
        const progressMap: any = {};
        data.data.progress.forEach((p: any) => {
          progressMap[p.lessonId] = p;
        });
        setProgress(progressMap);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const updateProgress = async (watchedTime: number) => {
    if (!currentLesson) return;

    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({
          lessonId: currentLesson.id,
          watchedTime,
          completed: false,
        }),
      });
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const markComplete = async () => {
    if (!currentLesson) return;

    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({
          lessonId: currentLesson.id,
          watchedTime: currentLesson.duration,
          completed: true,
        }),
      });
      
      fetchProgress();
      goToNextLesson();
    } catch (error) {
      console.error('Error marking complete:', error);
    }
  };

  const goToNextLesson = () => {
    if (!currentLesson) return;
    
    const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex < lessons.length - 1) {
      const nextLesson = lessons[currentIndex + 1];
      router.push(`/learn/${params.courseId}/${nextLesson.id}`);
    }
  };

  const goToPrevLesson = () => {
    if (!currentLesson) return;
    
    const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex > 0) {
      const prevLesson = lessons[currentIndex - 1];
      router.push(`/learn/${params.courseId}/${prevLesson.id}`);
    }
  };

  if (!course || !currentLesson) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
  const isFirstLesson = currentIndex === 0;
  const isLastLesson = currentIndex === lessons.length - 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Video Player */}
          <div className="mb-6">
            <VideoPlayer
              videoUrl={currentLesson.videoUrl}
              onTimeUpdate={updateProgress}
              onComplete={markComplete}
              initialTime={progress[currentLesson.id]?.watchedTime || 0}
            />
          </div>

          {/* Lesson Info */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {currentLesson.title}
            </h1>
            
            {currentLesson.description && (
              <p className="text-gray-600 mb-4">
                {currentLesson.description}
              </p>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4 border-t">
              <button
                onClick={goToPrevLesson}
                disabled={isFirstLesson}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                Bài trước
              </button>

              <button
                onClick={markComplete}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Hoàn thành & Tiếp tục
              </button>

              <button
                onClick={goToNextLesson}
                disabled={isLastLesson}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Bài tiếp theo
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Comments */}
          <CommentSection lessonId={currentLesson.id} userId={userId} />
        </div>

        {/* Sidebar - Lesson List */}
        <div className="w-80 bg-white border-l p-4 overflow-y-auto max-h-screen">
          <h2 className="font-semibold text-lg mb-4">Nội dung khóa học</h2>
          
          <div className="space-y-2">
            {lessons.map((lesson, index) => {
              const isCompleted = progress[lesson.id]?.completed;
              const isCurrent = lesson.id === currentLesson.id;
              
              return (
                <button
                  key={lesson.id}
                  onClick={() => router.push(`/learn/${params.courseId}/${lesson.id}`)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    isCurrent
                      ? 'bg-blue-100 border-2 border-blue-600'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-gray-900 truncate">
                        {index + 1}. {lesson.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {Math.floor(lesson.duration / 60)}:{(lesson.duration % 60).toString().padStart(2, '0')}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}