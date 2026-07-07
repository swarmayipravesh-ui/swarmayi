// NOTE: No 'use client' — localStorage guards (typeof window check) make this safe for both client and server import

// ============================================================
// Types
// ============================================================

export interface RiyaazSession {
  id: string;
  date: string;        // YYYY-MM-DD
  startTime: string;   // ISO timestamp
  duration: number;    // seconds
  studentId: number;
  studentName: string;
}

export interface RiyaazTarget {
  studentId: number;
  studentName: string;
  dailyTargetMinutes: number; // admin-assigned daily target in minutes
}

export interface Enrollment {
  id: string;
  studentName: string;
  email: string;
  phone: string;
  plan: string; // can be a planId (e.g. weekday) or a course title
  planLabel: string;
  amount: number;
  paymentMethod: string;
  date: string;        // ISO timestamp
  startDate: string;   // ISO timestamp
  endDate: string;     // ISO timestamp
  status: 'Paid' | 'Pending';
}

export interface EnrolledCourse {
  studentId: number;
  courseId: string;
  progress: number;
  lessonsCompleted: number;
}

export interface Raga {
  id: string;
  name: string;
  thaat: string;
  aroha: string;
  avroha: string;
  vadi: string;
  samvadi: string;
  time: string;
  description?: string;
}

export interface YouTubePost {
  id: string;
  title: string;
  videoUrl: string;
  videoId: string;
  description?: string;
  date: string;
}

// ============================================================
// Plan Details
// ============================================================

export const PLANS = {
  weekday: {
    id: 'weekday',
    label: 'Weekday Batch',
    schedule: 'Monday – Friday',
    mode: 'In-Person',
    price: 3000,
    priceLabel: '₹3,000',
    features: [
      '5 days a week practice sessions',
      'Personal guidance from Guru',
      'Practice room access',
      'Monthly progress review',
      'Certificate on completion',
    ],
  },
  weekend: {
    id: 'weekend',
    label: 'Weekend Batch',
    schedule: 'Saturday & Sunday',
    mode: 'In-Person',
    price: 2000,
    priceLabel: '₹2,000',
    popular: true,
    features: [
      '2 intensive weekend sessions',
      'In-person Guru mentoring',
      'Flexible for working professionals',
      'Group Riyaaz sessions',
      'Certificate on completion',
    ],
  },
  'online-weekend': {
    id: 'online-weekend',
    label: 'Online Weekend',
    schedule: 'Saturday & Sunday',
    mode: 'Online (Google Meet)',
    price: 1500,
    priceLabel: '₹1,500',
    features: [
      'Live online classes via Google Meet',
      'Learn from anywhere in India',
      'Recorded session replays',
      'AI Riyaaz tools access',
      'Certificate on completion',
    ],
  },
} as const;

export type PlanId = keyof typeof PLANS;

// ============================================================
// Catalog Courses
// ============================================================

export const CATALOG_COURSES = {
  'vocal': {
    id: 'vocal',
    title: 'Hindustani Vocal Vocalization',
    guru: 'Guru Pravesh Choudhary (You)',
    level: 'Beginner' as const,
    duration: '12 Weeks',
    students: '450 students',
    price: 5999,
    priceLabel: '₹5,999',
    lessons: 25,
    img: '🎤'
  },
  'sitar': {
    id: 'sitar',
    title: 'Sitar Mastery Masterclass',
    guru: 'Guru Pravesh Choudhary (You)',
    level: 'Intermediate' as const,
    duration: '24 Weeks',
    students: '280 students',
    price: 6499,
    priceLabel: '₹6,499',
    lessons: 36,
    img: '🎸'
  },
  'tabla': {
    id: 'tabla',
    title: 'Tabla Rhythms & Layakari',
    guru: 'Guru Pravesh Choudhary (You)',
    level: 'Beginner' as const,
    duration: '16 Weeks',
    students: '320 students',
    price: 5999,
    priceLabel: '₹5,999',
    lessons: 20,
    img: '🥁'
  },
  'carnatic': {
    id: 'carnatic',
    title: 'Carnatic Classical Advanced',
    guru: 'Guru Pravesh Choudhary (You)',
    level: 'Advanced' as const,
    duration: '20 Weeks',
    students: '190 students',
    price: 7499,
    priceLabel: '₹7,499',
    lessons: 30,
    img: '👩‍🎤'
  },
  'flute': {
    id: 'flute',
    title: 'Flute / Bansuri Fundamentals',
    guru: 'Guru Pravesh Choudhary (You)',
    level: 'Beginner' as const,
    duration: '12 Weeks',
    students: '512 students',
    price: 4999,
    priceLabel: '₹4,999',
    lessons: 18,
    img: '🎵'
  }
} as const;

export type CourseId = keyof typeof CATALOG_COURSES;

// ============================================================
// LocalStorage Keys
// ============================================================

const KEYS = {
  RIYAAZ_SESSIONS: 'swarmayi-riyaaz-sessions',
  RIYAAZ_TARGETS: 'swarmayi-riyaaz-targets',
  ENROLLMENTS: 'swarmayi-enrollments',
  RAGAS: 'swarmayi-ragas',
  YOUTUBE_POSTS: 'swarmayi-youtube-posts',
  STUDENT_COURSES: 'swarmayi-student-courses',
};

// ============================================================
// Helpers
// ============================================================

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

// ============================================================
// Riyaaz Sessions
// ============================================================

export function saveRiyaazSession(session: Omit<RiyaazSession, 'id'>): RiyaazSession {
  const sessions = getRiyaazSessions();
  const newSession: RiyaazSession = { ...session, id: generateId() };
  sessions.push(newSession);
  setItem(KEYS.RIYAAZ_SESSIONS, sessions);
  return newSession;
}

export function getRiyaazSessions(): RiyaazSession[] {
  return getItem<RiyaazSession[]>(KEYS.RIYAAZ_SESSIONS, []);
}

export function getTodayRiyaaz(studentId: number): RiyaazSession[] {
  const today = getToday();
  return getRiyaazSessions().filter(s => s.studentId === studentId && s.date === today);
}

export function getTodayTotalMinutes(studentId: number): number {
  const sessions = getTodayRiyaaz(studentId);
  const totalSeconds = sessions.reduce((sum, s) => sum + s.duration, 0);
  return Math.round(totalSeconds / 60);
}

export function getWeekRiyaaz(studentId: number): { day: string; minutes: number }[] {
  const sessions = getRiyaazSessions();
  const result: { day: string; minutes: number }[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayMins = sessions
      .filter(s => s.studentId === studentId && s.date === dateStr)
      .reduce((sum, s) => sum + s.duration, 0);
    result.push({
      day: dayNames[date.getDay()],
      minutes: Math.round(dayMins / 60),
    });
  }
  return result;
}

// ============================================================
// Riyaaz Targets (admin-set per student)
// ============================================================

export function getRiyaazTargets(): RiyaazTarget[] {
  return getItem<RiyaazTarget[]>(KEYS.RIYAAZ_TARGETS, []);
}

export function setRiyaazTarget(studentId: number, targetMinutes: number): void {
  const targets = getRiyaazTargets();
  const idx = targets.findIndex(t => t.studentId === studentId);
  if (idx >= 0) {
    targets[idx].dailyTargetMinutes = targetMinutes;
  }
  setItem(KEYS.RIYAAZ_TARGETS, targets);
}

export function getStudentTarget(studentId: number): number {
  const targets = getRiyaazTargets();
  const target = targets.find(t => t.studentId === studentId);
  return target ? target.dailyTargetMinutes : 60; // default 60 min
}

// ============================================================
// Enrollments / Fee Payments
// ============================================================

export function saveEnrollment(enrollment: Omit<Enrollment, 'id' | 'startDate' | 'endDate'>): Enrollment {
  const enrollments = getEnrollments();
  const dateStr = enrollment.date || new Date().toISOString();
  const startDate = new Date(dateStr).toISOString();
  const endDate = new Date(new Date(startDate).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const newEnrollment: Enrollment = {
    ...enrollment,
    id: generateId(),
    date: dateStr,
    startDate,
    endDate
  };

  // Prevent double submissions within 1 minute
  const isDuplicate = enrollments.some(e =>
    e.email === enrollment.email &&
    e.plan === enrollment.plan &&
    Math.abs(new Date(e.date).getTime() - new Date(dateStr).getTime()) < 60000
  );

  if (!isDuplicate) {
    enrollments.push(newEnrollment);
    setItem(KEYS.ENROLLMENTS, enrollments);
  }
  return newEnrollment;
}

export function getEnrollments(): Enrollment[] {
  return getItem<Enrollment[]>(KEYS.ENROLLMENTS, []);
}

// ============================================================
// All students riyaaz summary (for admin)
// ============================================================

export function getAllStudentsRiyaazSummary(): {
  studentId: number;
  studentName: string;
  todayMinutes: number;
  weekTotalMinutes: number;
  dailyTarget: number;
  status: 'done' | 'in-progress' | 'not-started';
}[] {
  const targets = getRiyaazTargets();
  const sessions = getRiyaazSessions();
  const today = getToday();

  return targets.map(t => {
    const todaySessions = sessions.filter(s => s.studentId === t.studentId && s.date === today);
    const todayMinutes = Math.round(todaySessions.reduce((sum, s) => sum + s.duration, 0) / 60);

    // Week total
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    const weekSessions = sessions.filter(s => s.studentId === t.studentId && s.date >= weekAgoStr);
    const weekTotalMinutes = Math.round(weekSessions.reduce((sum, s) => sum + s.duration, 0) / 60);

    let status: 'done' | 'in-progress' | 'not-started' = 'not-started';
    if (todayMinutes >= t.dailyTargetMinutes) status = 'done';
    else if (todayMinutes > 0) status = 'in-progress';

    return {
      studentId: t.studentId,
      studentName: t.studentName,
      todayMinutes,
      weekTotalMinutes,
      dailyTarget: t.dailyTargetMinutes,
      status,
    };
  });
}

// ============================================================
// Ragas Management
// ============================================================

const INITIAL_RAGAS: Raga[] = [
  { id: 'yaman', name: 'Raga Yaman', thaat: 'Kalyan', aroha: 'Ni Re Ga Ma(t) Dha Ni Sa\'', avroha: 'Sa\' Ni Dha Pa Ma(t) Ga Re Sa', vadi: 'Ga', samvadi: 'Ni', time: 'Evening (First Prahar)', description: 'A serene evening Raga, widely considered the foundation of Hindustani Classical music training.' },
  { id: 'bhairav', name: 'Raga Bhairav', thaat: 'Bhairav', aroha: 'Sa Re(k) Ga Ma Pa Dha(k) Ni Sa\'', avroha: 'Sa\' Ni Dha(k) Pa Ma Ga Re(k) Sa', vadi: 'Dha', samvadi: 'Re', time: 'Morning (Early Morning)', description: 'A solemn morning Raga, evoking feelings of peace, devotion, and morning tranquility.' },
  { id: 'bhairavi', name: 'Raga Bhairavi', thaat: 'Bhairavi', aroha: 'Sa Re(k) Ga(k) Ma Pa Dha(k) Ni(k) Sa\'', avroha: 'Sa\' Ni(k) Dha(k) Pa Ma Ga(k) Re(k) Sa', vadi: 'Ma', samvadi: 'Sa', time: 'Morning / Anytime (Universal concluding Raga)', description: 'A powerful, emotional Raga traditionally performed at the end of any classical music performance.' }
];

export function getRagas(): Raga[] {
  return getItem<Raga[]>(KEYS.RAGAS, INITIAL_RAGAS);
}

export function saveRaga(raga: Omit<Raga, 'id'>): Raga {
  const ragas = getRagas();
  const newRaga: Raga = { ...raga, id: generateId() };
  ragas.push(newRaga);
  setItem(KEYS.RAGAS, ragas);
  return newRaga;
}

export function deleteRaga(id: string): void {
  const ragas = getRagas();
  const filtered = ragas.filter(r => r.id !== id);
  setItem(KEYS.RAGAS, filtered);
}

// ============================================================
// YouTube Feed Management
// ============================================================

export function extractYouTubeId(url: string): string {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
}

const INITIAL_YOUTUBE_POSTS: YouTubePost[] = [
  { 
    id: 'post-1', 
    title: 'Raga Yaman Lesson — Alap & Bandish Vocal Training', 
    videoUrl: 'https://www.youtube.com/watch?v=kY31J8gK8tY', 
    videoId: 'kY31J8gK8tY', 
    description: 'Learn the correct swara alignment and alap structures for Raga Yaman. Perfect for daily practice.', 
    date: new Date().toISOString() 
  },
  { 
    id: 'post-2', 
    title: 'Tanpura Drone in C# — 440Hz Classical Riyaaz Drone', 
    videoUrl: 'https://www.youtube.com/watch?v=33K16p4Wq7o', 
    videoId: '33K16p4Wq7o', 
    description: 'A continuous 1-hour C# Tanpura drone for vocal and instrumental practice.', 
    date: new Date(Date.now() - 86400000).toISOString() 
  }
];

export function getYouTubePosts(): YouTubePost[] {
  return getItem<YouTubePost[]>(KEYS.YOUTUBE_POSTS, INITIAL_YOUTUBE_POSTS);
}

export function saveYouTubePost(post: Omit<YouTubePost, 'id' | 'videoId'>): YouTubePost {
  const posts = getYouTubePosts();
  const videoId = extractYouTubeId(post.videoUrl) || 'dQw4w9WgXcQ';
  const newPost: YouTubePost = { ...post, id: generateId(), videoId };
  posts.unshift(newPost); // Add to the top of the feed
  setItem(KEYS.YOUTUBE_POSTS, posts);
  return newPost;
}

export function deleteYouTubePost(id: string): void {
  const posts = getYouTubePosts();
  const filtered = posts.filter(p => p.id !== id);
  setItem(KEYS.YOUTUBE_POSTS, filtered);
}

// ============================================================
// Student Enrolled Courses
// ============================================================

export function getEnrolledCourses(studentId: number): EnrolledCourse[] {
  return getItem<EnrolledCourse[]>(KEYS.STUDENT_COURSES, []);
}

export function enrollStudentInCourse(studentId: number, courseId: string): void {
  const list = getEnrolledCourses(studentId);
  if (!list.some(c => c.courseId === courseId && c.studentId === studentId)) {
    list.push({
      studentId,
      courseId,
      progress: 0,
      lessonsCompleted: 0,
    });
    setItem(KEYS.STUDENT_COURSES, list);
  }
}

export function isStudentEnrolledInCourse(studentId: number, courseId: string): boolean {
  return getEnrolledCourses(studentId).some(c => c.courseId === courseId);
}

// ============================================================
// Manual Payments & Cash Enrollments (by Guru / Admin)
// ============================================================

export function addManualCashPayment(
  studentName: string,
  email: string,
  phone: string,
  planOrCourseTitle: string,
  amount: number
): void {
  // 1. Log payment in database
  saveEnrollment({
    studentName,
    email,
    phone,
    plan: planOrCourseTitle.toLowerCase().replace(/\s+/g, '-'),
    planLabel: planOrCourseTitle,
    amount,
    paymentMethod: 'Cash',
    date: new Date().toISOString(),
    status: 'Paid',
  });

  // 2. If plan corresponds to a catalog course, attempt to enroll student
  // This requires the admin to have already registered the student's account.
  // The enrollment record (email) is used to look up and auto-enroll if possible.
  const match = Object.values(CATALOG_COURSES).find(
    c => c.title.toLowerCase().includes(planOrCourseTitle.toLowerCase()) ||
         planOrCourseTitle.toLowerCase().includes(c.title.toLowerCase())
  );
  if (match) {
    // Look up registered student by email to get their numeric ID
    const usersRaw = typeof window !== 'undefined' ? localStorage.getItem('swarmayi-users') : null;
    if (usersRaw) {
      try {
        const users: { id: string; email: string }[] = JSON.parse(usersRaw);
        const found = users.find(u => u.email === email.trim().toLowerCase());
        if (found) {
          const numericId = parseInt(found.id);
          if (!isNaN(numericId)) {
            enrollStudentInCourse(numericId, match.id);
          }
        }
      } catch { /* ignore parse errors */ }
    }
  }
}

