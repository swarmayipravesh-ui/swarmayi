'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '@/lib/theme-context';
import { getCurrentUser, logout } from '@/lib/auth';
import {
  getAllStudentsRiyaazSummary,
  setRiyaazTarget,
  getRagas,
  saveRaga,
  deleteRaga,
  getYouTubePosts,
  saveYouTubePost,
  deleteYouTubePost,
  getEnrollments,
  addManualCashPayment,
  type Raga,
  type YouTubePost,
  type Enrollment
} from '@/lib/store';
import styles from './page.module.css';

// Initial Mock Data
const initialCourses = [
  { id: 1, title: 'Hindustani Vocal Vocalization', guru: 'Guru Pravesh Choudhary (You)', level: 'Beginner', price: '₹5,999', status: 'Active', lessons: '25', img: '🎤' },
  { id: 2, title: 'Sitar Mastery Masterclass', guru: 'Guru Pravesh Choudhary (You)', level: 'Intermediate', price: '₹6,499', status: 'Active', lessons: '36', img: '🎸' },
  { id: 3, title: 'Tabla Rhythms & Layakari', guru: 'Guru Pravesh Choudhary (You)', level: 'Beginner', price: '₹5,999', status: 'Catalog', lessons: '20', img: '🥁' },
];

const initialClasses = [
  { id: 1, title: 'Evening Yaman Riyaz', topic: 'Alap & Taan practice', guru: 'Guru Pravesh Choudhary (You)', date: 'Today', time: '5:00 PM', duration: '60 min', status: 'Live', link: 'https://meet.google.com/abc-defg-hij' },
  { id: 2, title: 'Thaat Identification Discussion', topic: 'Thaat System & Ragas', guru: 'Guru Pravesh Choudhary (You)', date: 'Tomorrow', time: '6:00 PM', duration: '45 min', status: 'Scheduled', link: 'https://meet.google.com/klm-nopq-rst' },
];

export default function AdminDashboard() {
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(false);
  
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'Overview' | 'Riyaaz Monitor' | 'Courses' | 'Live Classes' | 'Ragas Library' | 'YouTube Feed' | 'Fees & Enrollments'>('Overview');

  // Local storage state
  const [studentsRiyaaz, setStudentsRiyaaz] = useState<any[]>([]);
  const [ragas, setRagas] = useState<Raga[]>([]);
  const [ytPosts, setYtPosts] = useState<YouTubePost[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  // Simple lists
  const [courses, setCourses] = useState(initialCourses);
  const [classes, setClasses] = useState(initialClasses);

  // Search fields
  const [courseSearch, setCourseSearch] = useState('');
  const [classSearch, setClassSearch] = useState('');
  const [ragaSearch, setRagaSearch] = useState('');

  // Modals state
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState<any>(null);

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [currentClass, setCurrentClass] = useState<any>(null);

  const [ragaModalOpen, setRagaModalOpen] = useState(false);

  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [targetStudent, setTargetStudent] = useState<any>(null);
  const [targetMinsValue, setTargetMinsValue] = useState<number>(60);

  const [ytModalOpen, setYtModalOpen] = useState(false);

  const [cashModalOpen, setCashModalOpen] = useState(false);
  const [cashStudentName, setCashStudentName] = useState('');
  const [cashStudentEmail, setCashStudentEmail] = useState('');
  const [cashStudentPhone, setCashStudentPhone] = useState('');
  const [cashItemSelected, setCashItemSelected] = useState('Weekday Batch');
  const [cashAmount, setCashAmount] = useState<number>(3000);
  const [cashSendEmail, setCashSendEmail] = useState(true);

  // Course Form Field States
  const [courseTitle, setCourseTitle] = useState('');
  const [courseLevel, setCourseLevel] = useState('Beginner');
  const [coursePrice, setCoursePrice] = useState('₹4,999');
  const [courseStatus, setCourseStatus] = useState('Catalog');
  const [courseLessons, setCourseLessons] = useState('15');
  const [courseImg, setCourseImg] = useState('🎵');

  // Live Class Form Field States
  const [classTitle, setClassTitle] = useState('');
  const [classTopic, setClassTopic] = useState('');
  const [classDate, setClassDate] = useState('Today');
  const [classTime, setClassTime] = useState('5:00 PM');
  const [classDuration, setClassDuration] = useState('60 min');
  const [classLink, setClassLink] = useState('https://meet.google.com/');

  // Raga Form Field States
  const [ragaName, setRagaName] = useState('');
  const [ragaThaat, setRagaThaat] = useState('Bilawal');
  const [ragaAroha, setRagaAroha] = useState('');
  const [ragaAvroha, setRagaAvroha] = useState('');
  const [ragaVadi, setRagaVadi] = useState('Sa');
  const [ragaSamvadi, setRagaSamvadi] = useState('Pa');
  const [ragaTime, setRagaTime] = useState('Morning');
  const [ragaDesc, setRagaDesc] = useState('');

  // YouTube Form Field States
  const [ytTitle, setYtTitle] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [ytDesc, setYtDesc] = useState('');

  // Initial Data loading and storage synchronisation
  const reloadData = async () => {
    setStudentsRiyaaz(getAllStudentsRiyaazSummary());
    setRagas(getRagas());
    setYtPosts(getYouTubePosts());

    // Fetch enrollments from server-side API (visible across all browsers/devices)
    try {
      const res = await fetch('/api/enrollments');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.enrollments)) {
          // Merge server enrollments with local admin cash payments
          const localEnrollments = getEnrollments();
          const serverIds = new Set(data.enrollments.map((e: any) => e.id));
          const localOnly = localEnrollments.filter(e => !serverIds.has(e.id));
          setEnrollments([...data.enrollments, ...localOnly]);
          return;
        }
      }
    } catch {
      // Fall back to localStorage if API is unavailable
    }
    setEnrollments(getEnrollments());
  };

  useEffect(() => {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
      window.location.href = '/auth/login';
      return;
    }
    setIsAdminAuthorized(true);
    reloadData();

    // Auto-refresh every 30 seconds to show new student payments
    const pollInterval = setInterval(() => reloadData(), 30_000);

    const handleStorage = () => reloadData();
    window.addEventListener('storage', handleStorage);
    return () => {
      clearInterval(pollInterval);
      window.removeEventListener('storage', handleStorage);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Submit course
  const handleCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentCourse) {
      setCourses(courses.map(c => c.id === currentCourse.id ? {
        ...c,
        title: courseTitle,
        level: courseLevel,
        price: coursePrice,
        status: courseStatus,
        lessons: courseLessons,
        img: courseImg,
      } : c));
    } else {
      const newC = {
        id: Date.now(),
        title: courseTitle,
        guru: 'Guru Pravesh Choudhary (You)',
        level: courseLevel,
        price: coursePrice,
        status: courseStatus,
        lessons: courseLessons,
        img: courseImg,
      };
      setCourses([...courses, newC]);
    }
    setCourseModalOpen(false);
  };

  // Submit class
  const handleClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentClass) {
      setClasses(classes.map(cl => cl.id === currentClass.id ? {
        ...cl,
        title: classTitle,
        topic: classTopic,
        date: classDate,
        time: classTime,
        duration: classDuration,
        link: classLink,
      } : cl));
    } else {
      const newCl = {
        id: Date.now(),
        title: classTitle,
        topic: classTopic,
        guru: 'Guru Pravesh Choudhary (You)',
        date: classDate,
        time: classTime,
        duration: classDuration,
        status: 'Scheduled',
        link: classLink,
      };
      setClasses([...classes, newCl]);
    }
    setClassModalOpen(false);
  };

  // Submit raga
  const handleRagaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveRaga({
      name: ragaName,
      thaat: ragaThaat,
      aroha: ragaAroha,
      avroha: ragaAvroha,
      vadi: ragaVadi,
      samvadi: ragaSamvadi,
      time: ragaTime,
      description: ragaDesc,
    });
    setRagaModalOpen(false);
    reloadData();
  };

  // Submit YouTube post
  const handleYtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveYouTubePost({
      title: ytTitle,
      videoUrl: ytUrl,
      description: ytDesc,
      date: new Date().toISOString(),
    });
    setYtModalOpen(false);
    setYtTitle('');
    setYtUrl('');
    setYtDesc('');
    reloadData();
  };

  // Submit Riyaaz daily target update
  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (targetStudent) {
      setRiyaazTarget(targetStudent.studentId, targetMinsValue);
      setTargetModalOpen(false);
      reloadData();
    }
  };

  // Submit manual cash payment
  const handleCashSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Add Cash Payment to store (and enroll if it is a course)
    addManualCashPayment(
      cashStudentName,
      cashStudentEmail,
      cashStudentPhone,
      cashItemSelected,
      cashAmount
    );

    // 2. Trigger simulated Email alert / receipt confirmation to student
    if (cashSendEmail) {
      try {
        await fetch('/api/send-notification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: cashStudentName,
            email: cashStudentEmail,
            phone: cashStudentPhone,
            planLabel: cashItemSelected,
            amount: `₹${cashAmount.toLocaleString('en-IN')}`,
            paymentMethod: 'Cash (Admin Entry)',
          }),
        });
      } catch (err) {
        console.warn('Mail notification failed to send.');
      }
    }

    alert(`Manual payment of ₹${cashAmount.toLocaleString('en-IN')} saved successfully! The student profile has been updated.`);

    // Also save to server-side shared store
    try {
      await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: cashStudentName,
          email: cashStudentEmail,
          phone: cashStudentPhone,
          plan: cashItemSelected.toLowerCase().replace(/\s+/g, '-'),
          planLabel: cashItemSelected,
          amount: cashAmount,
          paymentMethod: 'Cash (Admin Entry)',
          status: 'Paid',
        }),
      });
    } catch {
      console.warn('Server enrollment save failed for cash payment.');
    }

    // Reset fields
    setCashStudentName('');
    setCashStudentEmail('');
    setCashStudentPhone('');
    setCashItemSelected('Weekday Batch');
    setCashAmount(3000);
    setCashModalOpen(false);

    await reloadData();
  };

  // Delete helpers
  const handleRagaDelete = (id: string) => {
    if (confirm('Delete this Raga from the academy library?')) {
      deleteRaga(id);
      reloadData();
    }
  };

  const handleYtDelete = (id: string) => {
    if (confirm('Delete this YouTube update post?')) {
      deleteYouTubePost(id);
      reloadData();
    }
  };

  // Filters
  const filteredCourses = courses.filter(c =>
    c.title.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.level.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const filteredClasses = classes.filter(c =>
    c.title.toLowerCase().includes(classSearch.toLowerCase()) ||
    c.topic.toLowerCase().includes(classSearch.toLowerCase())
  );

  const filteredRagas = ragas.filter(r =>
    r.name.toLowerCase().includes(ragaSearch.toLowerCase()) ||
    r.thaat.toLowerCase().includes(ragaSearch.toLowerCase())
  );

  if (!isAdminAuthorized) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontFamily: 'var(--font-body)',
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text-primary)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2>Access Denied</h2>
          <p>Verifying admin permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.adminShell}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>
        <div className={styles.sidebarHeader}>
          <img src="/swarmayi-logo.png" alt="Swarmayi" className={styles.sidebarLogo} />
          {sidebarOpen && <span className={styles.sidebarBrand}>Guru Admin</span>}
        </div>
        <nav className={styles.sidebarNav}>
          {[
            { label: 'Overview', icon: '📊', id: 'Overview' },
            { label: 'Riyaaz Monitor', icon: '🎯', id: 'Riyaaz Monitor' },
            { label: 'Ragas Library', icon: '🎼', id: 'Ragas Library' },
            { label: 'YouTube Feed', icon: '🎬', id: 'YouTube Feed' },
            { label: 'Courses', icon: '📚', id: 'Courses' },
            { label: 'Live Classes', icon: '🎥', id: 'Live Classes' },
            { label: 'Fees & Payments', icon: '💰', id: 'Fees & Enrollments' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`${styles.sidebarItem} ${activeTab === item.id ? styles.sidebarItemActive : ''}`}
            >
              <span className={styles.sidebarIcon}>{item.icon}</span>
              {sidebarOpen && <span className={styles.sidebarLabel}>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <a href="/dashboard" className={styles.sidebarItem}>
            <span className={styles.sidebarIcon}>🏠</span>
            {sidebarOpen && <span className={styles.sidebarLabel}>Student Portal</span>}
          </a>
          <button onClick={toggleTheme} className={styles.sidebarItem}>
            <span className={styles.sidebarIcon}>{theme === 'light' ? '🌙' : '☀️'}</span>
            {sidebarOpen && <span className={styles.sidebarLabel}>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>
          <button onClick={() => { logout(); window.location.href = '/auth/login'; }} className={styles.sidebarItem}>
            <span className={styles.sidebarIcon}>🚪</span>
            {sidebarOpen && <span className={styles.sidebarLabel}>Log Out</span>}
          </button>
        </div>
        <button className={styles.sidebarToggle} onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? '◀' : '▶'}
        </button>
      </aside>

      {/* Main Content */}
      <div className={styles.main}>
        {/* Header */}
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{activeTab} Panel</h1>
            <p className={styles.subtitle}>Welcome Guru Pravesh Choudhary, manage your single-teacher music academy</p>
          </div>
          <div className={styles.userBadge}>
            <div className={styles.userAvatar}>PC</div>
            <span className={styles.userName}>Guru Pravesh Choudhary</span>
          </div>
        </header>

        {/* Content Body */}
        <main className={styles.content}>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'Overview' && (
            <div className={styles.tabContent}>
              <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                  <span className={styles.statCardIcon}>👥</span>
                  <span className={styles.statLabel}>Enrolled Students</span>
                  <div className={styles.statValue}>{studentsRiyaaz.length}</div>
                </div>
                <div className={styles.statCard}>
                  <span className={styles.statCardIcon}>🎼</span>
                  <span className={styles.statLabel}>Ragas in Library</span>
                  <div className={styles.statValue}>{ragas.length}</div>
                </div>
                <div className={styles.statCard}>
                  <span className={styles.statCardIcon}>🎬</span>
                  <span className={styles.statLabel}>YouTube Updates</span>
                  <div className={styles.statValue}>{ytPosts.length}</div>
                </div>
                <div className={styles.statCard}>
                  <span className={styles.statCardIcon}>💰</span>
                  <span className={styles.statLabel}>Fee Collections</span>
                  <div className={styles.statValue}>
                    ₹{enrollments.reduce((sum, e) => sum + e.amount, 0).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Quick instructions */}
              <div className={styles.activityCard} style={{ marginTop: '24px' }}>
                <h3 className={styles.chartTitle}>Guru Academy Overview 📝</h3>
                <p style={{ margin: '12px 0', fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--color-text-secondary)' }}>
                  This dashboard is customized for a single teacher academy. You can set daily practice homework schedules, configure custom Riyaaz targets, publish Tanpura-assisted Ragas, and share your latest YouTube lesson reels directly to the student portal. Keep track of incoming student enrollment payments instantly.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: RIYAAZ MONITOR (Homework Tracking) */}
          {activeTab === 'Riyaaz Monitor' && (
            <div className={styles.tabContent}>
              <div className={styles.sectionHeader}>
                <h2>Daily Student Riyaaz Progress (Homework Check) 🎯</h2>
              </div>
              <div className={styles.tableContainer}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Assigned Target</th>
                      <th>Today's Riyaz</th>
                      <th>Progress %</th>
                      <th>Status (Homework)</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentsRiyaaz.map(st => {
                      const progress = Math.min(Math.round((st.todayMinutes / st.dailyTarget) * 100), 100);
                      return (
                        <tr key={st.studentId}>
                          <td style={{ fontWeight: 600 }}>{st.studentName}</td>
                          <td>{st.dailyTarget} mins/day</td>
                          <td style={{ color: 'var(--color-primary-dark)', fontWeight: 700 }}>{st.todayMinutes} mins</td>
                          <td>
                            <div className={styles.progressRowContainer}>
                              <div className={styles.miniProgressBar} style={{ width: `${progress}%`, backgroundColor: progress >= 100 ? 'var(--color-success)' : 'var(--color-primary)' }} />
                              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{progress}%</span>
                            </div>
                          </td>
                          <td>
                            {st.status === 'done' && <span className={`${styles.badge} ${styles.badgeLive}`}>✅ Completed</span>}
                            {st.status === 'in-progress' && <span className={`${styles.badge} ${styles.badgeIntermediate}`}>🟡 Practicing</span>}
                            {st.status === 'not-started' && <span className={`${styles.badge} ${styles.badgeScheduled}`}>❌ Not Started</span>}
                          </td>
                          <td>
                            <button
                              className={styles.actionBtn}
                              onClick={() => {
                                setTargetStudent(st);
                                setTargetMinsValue(st.dailyTarget);
                                setTargetModalOpen(true);
                              }}
                            >
                              ⚙ Target
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: RAGAS LIBRARY */}
          {activeTab === 'Ragas Library' && (
            <div className={styles.tabContent}>
              <div className={styles.sectionHeader}>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search ragas..."
                  value={ragaSearch}
                  onChange={e => setRagaSearch(e.target.value)}
                />
                <button className={styles.primaryBtn} onClick={() => setRagaModalOpen(true)}>
                  ✚ Add Raga
                </button>
              </div>

              <div className={styles.tableContainer}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Raga Name</th>
                      <th>Thaat</th>
                      <th>Aroha</th>
                      <th>Avroha</th>
                      <th>Vadi/Samvadi</th>
                      <th>Best Time</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRagas.map(r => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 700 }}>{r.name}</td>
                        <td>{r.thaat}</td>
                        <td style={{ fontFamily: 'monospace' }}>{r.aroha}</td>
                        <td style={{ fontFamily: 'monospace' }}>{r.avroha}</td>
                        <td>{r.vadi} / {r.samvadi}</td>
                        <td>{r.time}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className={`${styles.actionBtn} ${styles.dangerBtn}`}
                            onClick={() => handleRagaDelete(r.id)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: YOUTUBE FEED MANAGER */}
          {activeTab === 'YouTube Feed' && (
            <div className={styles.tabContent}>
              <div className={styles.sectionHeader}>
                <p>Manage learning updates and reels posted on your Student Feed section</p>
                <button className={styles.primaryBtn} onClick={() => setYtModalOpen(true)}>
                  ✚ Post Video
                </button>
              </div>

              <div className={styles.tableContainer}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Video Title</th>
                      <th>YouTube URL</th>
                      <th>Description</th>
                      <th>Post Date</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ytPosts.map(post => (
                      <tr key={post.id}>
                        <td style={{ fontWeight: 600 }}>{post.title}</td>
                        <td>
                          <a
                            href={post.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--color-primary-dark)', textDecoration: 'underline' }}
                          >
                            Watch ↗
                          </a>
                        </td>
                        <td>{post.description}</td>
                        <td>{new Date(post.date).toLocaleDateString('en-IN')}</td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className={`${styles.actionBtn} ${styles.dangerBtn}`}
                            onClick={() => handleYtDelete(post.id)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: COURSES */}
          {activeTab === 'Courses' && (
            <div className={styles.tabContent}>
              <div className={styles.sectionHeader}>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search courses..."
                  value={courseSearch}
                  onChange={e => setCourseSearch(e.target.value)}
                />
                <button className={styles.primaryBtn} onClick={() => setCourseModalOpen(true)}>
                  ✚ Add Course
                </button>
              </div>
              <div className={styles.tableContainer}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Level</th>
                      <th>Price</th>
                      <th>Lessons</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCourses.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600 }}>{c.title}</td>
                        <td>{c.level}</td>
                        <td>{c.price}</td>
                        <td>{c.lessons}</td>
                        <td>{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: LIVE CLASSES */}
          {activeTab === 'Live Classes' && (
            <div className={styles.tabContent}>
              <div className={styles.sectionHeader}>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search classes..."
                  value={classSearch}
                  onChange={e => setClassSearch(e.target.value)}
                />
                <button className={styles.primaryBtn} onClick={() => setClassModalOpen(true)}>
                  ✚ Schedule Class
                </button>
              </div>
              <div className={styles.tableContainer}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Topic</th>
                      <th>Schedule</th>
                      <th>Duration</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClasses.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 600 }}>{c.title}</td>
                        <td>{c.topic}</td>
                        <td>{c.date} @ {c.time}</td>
                        <td>{c.duration}</td>
                        <td>{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 7: FEES & ENROLLMENTS */}
          {activeTab === 'Fees & Enrollments' && (
            <div className={styles.tabContent}>
              <div className={styles.sectionHeader}>
                <h2>Student Fee Payments & Chosen Plans 💰</h2>
                <button className={styles.primaryBtn} onClick={() => setCashModalOpen(true)}>
                  ✚ Add Cash Payment
                </button>
              </div>
              <div className={styles.tableContainer}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Contact Info</th>
                      <th>Chosen Plan</th>
                      <th>Fees Paid</th>
                      <th>Method</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: 'var(--color-text-tertiary)' }}>
                          No enrollment fees received yet. Students will appear here after they sign up for a plan.
                        </td>
                      </tr>
                    ) : (
                      enrollments.map(e => {
                        const isExpired = e.endDate ? new Date(e.endDate).getTime() < Date.now() : false;
                        return (
                          <tr key={e.id}>
                            <td style={{ fontWeight: 600 }}>{e.studentName}</td>
                            <td>
                              <div>✉ {e.email}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)' }}>📞 {e.phone}</div>
                            </td>
                            <td>
                              <span className={`${styles.badge} ${styles.badgeRoleStudent}`}>{e.planLabel}</span>
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                              ₹{e.amount.toLocaleString('en-IN')}
                            </td>
                            <td>{e.paymentMethod}</td>
                            <td>{e.startDate ? new Date(e.startDate).toLocaleDateString('en-IN') : new Date(e.date).toLocaleDateString('en-IN')}</td>
                            <td>{e.endDate ? new Date(e.endDate).toLocaleDateString('en-IN') : new Date(new Date(e.date).getTime() + 30*24*60*60*1000).toLocaleDateString('en-IN')}</td>
                            <td>
                              {isExpired ? (
                                <span className={`${styles.badge} ${styles.badgeScheduled}`} style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-error)' }}>Expired</span>
                              ) : (
                                <span className={`${styles.badge} ${styles.badgeLive}`} style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>Active</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ─── MODALS ─── */}

      {/* Target Setting Modal */}
      {targetModalOpen && targetStudent && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Set Daily Riyaaz Goal</h3>
              <button className={styles.closeBtn} onClick={() => setTargetModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleTargetSubmit} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Set target for {targetStudent.studentName} (minutes/day)</label>
                <input
                  type="number"
                  min="5"
                  max="480"
                  className={styles.input}
                  value={targetMinsValue}
                  onChange={e => setTargetMinsValue(Number(e.target.value))}
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setTargetModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.primaryBtn}>Save Target</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* YouTube Post Modal */}
      {ytModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Publish YouTube Update</h3>
              <button className={styles.closeBtn} onClick={() => setYtModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleYtSubmit} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Title / Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Yaman Practice Session"
                  className={styles.input}
                  value={ytTitle}
                  onChange={e => setYtTitle(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>YouTube URL / Link</label>
                <input
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  className={styles.input}
                  value={ytUrl}
                  onChange={e => setYtUrl(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Short Description (Optional)</label>
                <textarea
                  className={styles.input}
                  placeholder="Description of the lesson..."
                  value={ytDesc}
                  onChange={e => setYtDesc(e.target.value)}
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setYtModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.primaryBtn}>Post Update</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Raga Modal */}
      {ragaModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Add Raga to Library</h3>
              <button className={styles.closeBtn} onClick={() => setRagaModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleRagaSubmit} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Raga Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Yaman"
                  className={styles.input}
                  value={ragaName}
                  onChange={e => setRagaName(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Thaat</label>
                <select className={styles.select} value={ragaThaat} onChange={e => setRagaThaat(e.target.value)}>
                  {['Bilawal', 'Kalyan', 'Khamaj', 'Bhairav', 'Bhairavi', 'Asavari', 'Todi', 'Poorvi', 'Marwa', 'Kafi'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Aroha (Scale Ascending)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ni Re Ga Ma(t) Dha Ni Sa'"
                  className={styles.input}
                  value={ragaAroha}
                  onChange={e => setRagaAroha(e.target.value)}
                />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Avroha (Scale Descending)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sa' Ni Dha Pa Ma(t) Ga Re Sa"
                  className={styles.input}
                  value={ragaAvroha}
                  onChange={e => setRagaAvroha(e.target.value)}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Vadi Swar</label>
                  <input type="text" required placeholder="Ga" className={styles.input} value={ragaVadi} onChange={e => setRagaVadi(e.target.value)} />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Samvadi Swar</label>
                  <input type="text" required placeholder="Ni" className={styles.input} value={ragaSamvadi} onChange={e => setRagaSamvadi(e.target.value)} />
                </div>
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Recommended Time</label>
                <input type="text" required placeholder="Evening (First Prahar)" className={styles.input} value={ragaTime} onChange={e => setRagaTime(e.target.value)} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Description</label>
                <textarea className={styles.input} placeholder="Brief summary..." value={ragaDesc} onChange={e => setRagaDesc(e.target.value)} />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setRagaModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.primaryBtn}>Save Raga</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cash/Manual Payment Modal */}
      {cashModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Add Cash / Manual Payment</h3>
              <button className={styles.closeBtn} onClick={() => setCashModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleCashSubmit} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Student full name"
                  className={styles.input}
                  value={cashStudentName}
                  onChange={e => setCashStudentName(e.target.value)}
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Student Email</label>
                  <input
                    type="email"
                    required
                    placeholder="aryan@example.com"
                    className={styles.input}
                    value={cashStudentEmail}
                    onChange={e => setCashStudentEmail(e.target.value)}
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Student Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 XXXXX XXXXX"
                    className={styles.input}
                    value={cashStudentPhone}
                    onChange={e => setCashStudentPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>Select Plan or Course</label>
                <select 
                  className={styles.select} 
                  value={cashItemSelected} 
                  onChange={e => {
                    const val = e.target.value;
                    setCashItemSelected(val);
                    // Autofill correct pricing values based on chosen plan
                    if (val === 'Weekday Batch') setCashAmount(3000);
                    else if (val === 'Weekend Batch') setCashAmount(2000);
                    else if (val === 'Online Weekend') setCashAmount(1500);
                    else if (val.includes('Tabla')) setCashAmount(5999);
                    else if (val.includes('Carnatic')) setCashAmount(7499);
                    else if (val.includes('Flute')) setCashAmount(4999);
                    else if (val.includes('Vocal')) setCashAmount(5999);
                    else if (val.includes('Sitar')) setCashAmount(6499);
                  }}
                >
                  <option value="Weekday Batch">Weekday Batch (₹3,000/mo)</option>
                  <option value="Weekend Batch">Weekend Batch (₹2,000/mo)</option>
                  <option value="Online Weekend">Online Weekend (₹1,500/mo)</option>
                  <option value="Hindustani Vocal Vocalization">Hindustani Vocal Vocalization (₹5,999)</option>
                  <option value="Sitar Mastery Masterclass">Sitar Mastery Masterclass (₹6,499)</option>
                  <option value="Tabla Rhythms & Layakari">Tabla Rhythms & Layakari (₹5,999)</option>
                  <option value="Carnatic Classical Advanced">Carnatic Classical Advanced (₹7,499)</option>
                  <option value="Flute / Bansuri Fundamentals">Flute / Bansuri Fundamentals (₹4,999)</option>
                </select>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>Amount Paid (INR)</label>
                <input
                  type="number"
                  required
                  className={styles.input}
                  value={cashAmount}
                  onChange={e => setCashAmount(Number(e.target.value))}
                />
              </div>

              <div className={styles.inputGroup} style={{ flexDirection: 'row', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                <input
                  type="checkbox"
                  id="sendEmail"
                  checked={cashSendEmail}
                  onChange={e => setCashSendEmail(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                <label htmlFor="sendEmail" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                  Send confirmation receipt & reminder email to student
                </label>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setCashModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.primaryBtn}>Save cash payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
