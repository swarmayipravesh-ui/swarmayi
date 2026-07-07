import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read session cookie
  const sessionCookie = request.cookies.get('swarmayi_session')?.value;
  let user: { id: string; name: string; email: string; role: 'student' | 'admin' } | null = null;

  if (sessionCookie) {
    try {
      user = JSON.parse(decodeURIComponent(sessionCookie));
    } catch {
      // Ignore parsing errors
    }
  }

  // 1. Protection for /admin routes
  if (pathname.startsWith('/admin')) {
    if (!user) {
      // Redirect to login if not logged in
      const loginUrl = new URL('/auth/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== 'admin') {
      // Redirect to dashboard if logged in but not admin
      const dashboardUrl = new URL('/dashboard', request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  // 2. Protection for /dashboard routes
  if (pathname.startsWith('/dashboard')) {
    if (!user) {
      // Redirect to login if not logged in
      const loginUrl = new URL('/auth/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Prevent logged-in users from accessing /auth routes
  if (pathname.startsWith('/auth/')) {
    if (user) {
      const destination = user.role === 'admin' ? '/admin' : '/dashboard';
      const redirectUrl = new URL(destination, request.url);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const proxyConfig = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - manifest.json
     * - public images and icons (png, svg, jpg, webp, ico)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:png|svg|jpg|jpeg|webp|ico|gif)$).*)',
  ],
};
