import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simple in-memory rate limiter (resets on server restart)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10; // max requests per window
const RATE_WINDOW = 60_000; // 1 minute window

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return false;
  }

  entry.count++;
  return entry.count > RATE_LIMIT;
}

// Simple HTML tag stripper to prevent XSS in logged data
function sanitize(str: unknown): string {
  if (typeof str !== 'string') return '';
  return str.replace(/<[^>]*>/g, '').trim().slice(0, 500);
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Basic auth check via session cookie
    const sessionCookie = request.cookies.get('swarmayi_session')?.value;
    if (!sessionCookie) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const studentName = sanitize(body.studentName);
    const email = sanitize(body.email);
    const phone = sanitize(body.phone);
    const planLabel = sanitize(body.planLabel);
    const amount = sanitize(body.amount);
    const paymentMethod = sanitize(body.paymentMethod);

    // Validate required fields
    if (!studentName || !email || !planLabel) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: studentName, email, planLabel' },
        { status: 400 }
      );
    }

    // Structured audit log — no PII, safe for server logs
    const auditLog = {
      event: 'enrollment_notification',
      plan: planLabel,
      amount,
      method: paymentMethod,
      timestamp: new Date().toISOString(),
    };
    process.stdout.write(JSON.stringify(auditLog) + '\n');

    // To send real emails, integrate Nodemailer or a transactional email provider
    // (e.g. Resend, SendGrid) using environment variables for credentials.

    return NextResponse.json({
      success: true,
      message: 'Enrollment notification logged.',
    });
  } catch (error: any) {
    console.error('Error handling enrollment email notification:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
