'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getEnrolledCourses, CATALOG_COURSES } from '@/lib/store';
import { getCurrentUser } from '@/lib/auth';
import styles from './page.module.css';

export default function CoursesPage() {
  const router = useRouter();
  const [studentId, setStudentId] = useState(1);

  const [activeCourses, setActiveCourses] = useState<any[]>([]);
  const [catalogCourses, setCatalogCourses] = useState<any[]>([]);

  useEffect(() => {
    const user = getCurrentUser();
    let sId = 1;
    if (user) {
      const parsed = parseInt(user.id);
      sId = isNaN(parsed) ? 1 : parsed;
      setStudentId(sId);
    }

    const list = getEnrolledCourses(sId);
    
    // 1. Build active courses list based on student enrollments in localStorage
    const enrolled = list.map(ec => {
      const details = (CATALOG_COURSES as any)[ec.courseId];
      if (!details) return null;
      return {
        ...details,
        progress: ec.progress,
        lessonsCount: `${ec.lessonsCompleted} / ${details.lessons} lessons`,
      };
    }).filter(Boolean);

    // 2. Build catalog courses (courses that the student has not yet enrolled in)
    const catalog = Object.values(CATALOG_COURSES).filter(c => 
      !list.some(ec => ec.courseId === c.id)
    );

    setActiveCourses(enrolled);
    setCatalogCourses(catalog);
  }, []);

  const handleEnrollClick = (courseId: string) => {
    router.push(`/enroll?course=${courseId}`);
  };

  return (
    <div className={styles.coursesPage}>
      <h1 className={styles.title}>Your Enrolled Courses</h1>
      
      {/* Active Courses */}
      {activeCourses.length === 0 ? (
        <p className={styles.emptyText}>You haven't enrolled in any courses yet. Explore our catalog below to start learning!</p>
      ) : (
        <div className={styles.coursesGrid}>
          {activeCourses.map((course, i) => (
            <div key={i} className={styles.activeCard}>
              <div className={styles.cardVisual}>{course.img}</div>
              <div className={styles.cardContent}>
                <span className={styles.badge}>{course.level}</span>
                <h2 className={styles.courseTitle}>{course.title}</h2>
                <p className={styles.guruName}>{course.guru}</p>
                
                <div className={styles.progressSection}>
                  <div className={styles.progressLabels}>
                    <span>Progress</span>
                    <span>{course.progress}%</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: `${course.progress}%` }} />
                  </div>
                  <div className={styles.lessonsCount}>{course.lessonsCount} completed</div>
                </div>
                
                <button onClick={() => router.push('/dashboard/practice')} className={styles.resumeBtn}>Resume Lesson →</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Catalog */}
      <h2 className={styles.subtitle}>Explore Other Programs</h2>
      {catalogCourses.length === 0 ? (
        <p className={styles.emptyText}>You have successfully enrolled in all of our classical music courses! 🎉</p>
      ) : (
        <div className={styles.catalogGrid}>
          {catalogCourses.map((course, i) => (
            <div key={i} className={styles.catalogCard}>
              <div className={styles.catalogHeader}>
                <span className={styles.badge}>{course.level}</span>
                <span className={styles.duration}>{course.duration}</span>
              </div>
              <h3 className={styles.catalogTitle}>{course.title}</h3>
              <p className={styles.catalogGuru}>{course.guru}</p>
              <div className={styles.catalogFooter}>
                <div>
                  <div className={styles.students}>{course.students}</div>
                  <div className={styles.price}>{course.priceLabel}</div>
                </div>
                <button onClick={() => handleEnrollClick(course.id)} className={styles.enrollBtn}>Enroll Now</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
