'use client';

import { useState, useEffect } from 'react';
import { 
  getTodayTotalMinutes, 
  getStudentTarget, 
  getTodayRiyaaz,
  RiyaazSession
} from '@/lib/store';
import { getCurrentUser } from '@/lib/auth';
import styles from './page.module.css';

export default function DashboardHome() {
  const [todayMins, setTodayMins] = useState(0);
  const [dailyTarget, setDailyTarget] = useState(60);
  const [recentSessions, setRecentSessions] = useState<RiyaazSession[]>([]);
  const [userName, setUserName] = useState('Student');
  const [userInitial, setUserInitial] = useState('S');
  const [studentId, setStudentId] = useState(1);

  useEffect(() => {
    const user = getCurrentUser();
    let sId = 1;
    if (user) {
      setUserName(user.name);
      setUserInitial(user.name.charAt(0).toUpperCase());
      const parsed = parseInt(user.id);
      sId = isNaN(parsed) ? 1 : parsed;
      setStudentId(sId);
    }
    
    setTodayMins(getTodayTotalMinutes(sId));
    setDailyTarget(getStudentTarget(sId));
    setRecentSessions(getTodayRiyaaz(sId).reverse());
  }, []);

  const progressPercent = Math.min(Math.round((todayMins / Math.max(dailyTarget, 1)) * 100), 100);

  return (
    <div className={styles.dashboard}>
      {/* Welcome Section */}
      <div className={styles.welcome}>
        <div className={styles.welcomeText}>
          <h1 className={styles.welcomeTitle}>Welcome Back 👋</h1>
          <p className={styles.welcomeSubtitle}>Continue your musical journey, {userName}</p>
        </div>
        <div className={styles.welcomeAvatar}>
          <div className={styles.avatar}>{userInitial}</div>
        </div>
      </div>

      {/* Progress Card - Inspired by VISA card in reference app */}
      <div className={styles.progressCard}>
        <div className={styles.progressCardInner}>
          <div className={styles.progressCardHeader}>
            <span className={styles.progressCardLabel}>SWARMAYI GURUKUL</span>
            <span className={styles.progressCardStar}>✦</span>
          </div>
          <div className={styles.progressCardValue}>
            <span className={styles.progressCardSmall}>Today's Riyaz Progress</span>
            <span className={styles.progressCardBig}>{progressPercent}%</span>
          </div>
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBarFill} style={{ width: `${progressPercent}%` }} />
          </div>
          <div className={styles.progressCardFooter}>
            <div>
              <div className={styles.progressMeta}>Daily Goal</div>
              <div className={styles.progressMetaValue}>{todayMins} mins / {dailyTarget} mins</div>
            </div>
            <div className={styles.progressCardGrid}>
              <div className={styles.dotGrid}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className={styles.dot} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        {[
          { icon: '🎤', label: 'Practice', href: '/dashboard/practice' },
          { icon: '🎬', label: 'Updates', href: '/dashboard/feed' },
          { icon: '🎼', label: 'Ragas', href: '/dashboard/ragas' },
          { icon: '📚', label: 'Courses', href: '/dashboard/courses' },
        ].map((action, i) => (
          <a key={i} href={action.href} className={styles.quickActionBtn}>
            <div className={styles.quickActionIcon}>{action.icon}</div>
            <span className={styles.quickActionLabel}>{action.label}</span>
          </a>
        ))}
      </div>

      {/* Guru Profile Section - Single Guru Model */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Your lead Guru</h2>
        </div>
        <div className={styles.guruProfileCard}>
          <div className={styles.guruAvatar}>👨‍🏫</div>
          <div className={styles.guruInfo}>
            <h3 className={styles.guruName}>Guru Pravesh Choudhary</h3>
            <p className={styles.guruBio}>Lead instructor & founder of Swarmayi Music Academy. Specializes in Hindustani Vocal, Yaman and Bhairav Ragas with over 15 years of classical training.</p>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Riyaz Sessions</h2>
        </div>
        <div className={styles.activityList}>
          {recentSessions.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-tertiary)', padding: '10px 0' }}>
              No practice sessions completed today. Head over to the Practice Room to get started!
            </p>
          ) : (
            recentSessions.slice(0, 4).map((s, i) => (
              <div key={s.id} className={styles.activityItem}>
                <div className={styles.activityIcon}>🎵</div>
                <div className={styles.activityInfo}>
                  <div className={styles.activityTitle}>Riyaz Session #{recentSessions.length - i}</div>
                  <div className={styles.activityTime}>
                    Started at {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div className={styles.activityDuration}>
                  {Math.floor(s.duration / 60)}m {s.duration % 60}s
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
