import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ─────────────────────────────────────────────────────────────────────────────
// In-memory shared enrollment store
// Data persists across requests within the same serverless instance.
// On Vercel, warm instances stay alive for ~30 minutes between requests.
// ─────────────────────────────────────────────────────────────────────────────
declare global {
  // eslint-disable-next-line no-var
  var __swarmayi_enrollments: EnrollmentRecord[] | undefined;
}

interface EnrollmentRecord {
  id: string;
  studentName: string;
  email: string;
  phone: string;
  plan: string;
  planLabel: string;
  amount: number;
  paymentMethod: string;
  date: string;
  startDate: string;
  endDate: string;
  status: 'Paid' | 'Pending';
}

function getStore(): EnrollmentRecord[] {
  if (!global.__swarmayi_enrollments) {
    global.__swarmayi_enrollments = [];
  }
  return global.__swarmayi_enrollments;
}

function sanitize(val: unknown, max = 500): string {
  if (typeof val !== 'string') return '';
  return val.replace(/<[^>]*>/g, '').trim().slice(0, max);
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ─── GET — return all enrollments (admin-facing) ─────────────────────────────
export async function GET(request: NextRequest) {
  // Require a valid session cookie
  const sessionCookie = request.cookies.get('swarmayi_session')?.value;
  if (!sessionCookie) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const store = getStore();
  return NextResponse.json({ success: true, enrollments: store });
}

// ─── POST — save a new enrollment (student-facing) ───────────────────────────
export async function POST(request: NextRequest) {
  // Require a valid session cookie
  const sessionCookie = request.cookies.get('swarmayi_session')?.value;
  if (!sessionCookie) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 });
  }

  const studentName = sanitize(body.studentName);
  const email = sanitize(body.email);
  const phone = sanitize(body.phone);
  const plan = sanitize(body.plan);
  const planLabel = sanitize(body.planLabel);
  const amount = typeof body.amount === 'number' ? body.amount : 0;
  const paymentMethod = sanitize(body.paymentMethod);
  const status = body.status === 'Paid' ? 'Paid' : 'Pending';

  if (!studentName || !email || !planLabel) {
    return NextResponse.json(
      { success: false, error: 'Missing required fields: studentName, email, planLabel' },
      { status: 400 }
    );
  }

  const dateStr = new Date().toISOString();
  const startDate = dateStr;
  const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

  const enrollment: EnrollmentRecord = {
    id: generateId(),
    studentName,
    email,
    phone,
    plan,
    planLabel,
    amount,
    paymentMethod,
    date: dateStr,
    startDate,
    endDate,
    status,
  };

  const store = getStore();

  // Prevent duplicates within 1 minute (same email + plan)
  const isDuplicate = store.some(
    (e) =>
      e.email === email &&
      e.plan === plan &&
      Math.abs(new Date(e.date).getTime() - Date.now()) < 60_000
  );

  if (!isDuplicate) {
    store.push(enrollment);
  }

  // Structured audit log
  process.stdout.write(
    JSON.stringify({
      event: 'enrollment',
      plan: planLabel,
      amount,
      method: paymentMethod,
      timestamp: dateStr,
    }) + '\n'
  );

  return NextResponse.json({ success: true, enrollment });
}
