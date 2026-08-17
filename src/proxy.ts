import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicRoutes = [
  '/', 
  '/how-it-works', 
  '/success-stories', 
  '/pricing', 
  '/about', 
  '/contact', 
  '/privacy', 
  '/terms', 
  '/trust-and-safety', 
  '/faq'
];

const authRoutes = [
  '/auth/login', 
  '/auth/register', 
  '/auth/forgot-password', 
  '/auth/reset-password', 
  '/admin/login', 
  '/super-admin/login'
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const hostname = request.headers.get('host') || '';
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-tenant-domain', hostname);

  // Allow static assets, API, and Next.js internal routes
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.includes('.')) {
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      }
    });
  }

  const isPublicRoute = publicRoutes.some((route) => pathname === route || (route !== '/' && pathname.startsWith(route + '/')));
  const isAuthRoute = authRoutes.some((route) => pathname === route || pathname.startsWith(route + '/'));
  
  const isAdminRoute = pathname.startsWith('/admin') && !pathname.startsWith('/admin/login');
  const isSuperAdminRoute = pathname.startsWith('/super-admin') && !pathname.startsWith('/super-admin/login');

  // NOTE: this is a lightweight, UX-only redirect based on cookie PRESENCE.
  // It is NOT the security boundary — it cannot verify the token's validity,
  // expiry, or which scope (MEMBER/ADMIN/SUPER_ADMIN) it actually carries,
  // since middleware runs on the edge without a backend round-trip.
  // The real authorization check happens client-side via AuthProvider, which
  // verifies this same token against the backend (GET /auth/session) and
  // AdminAuthGuard/SuperAdminAuthGuard, which gate on that backend-confirmed
  // role — never on this cookie's mere presence. This only prevents an
  // obviously-unauthenticated browser from ever reaching the guarded pages.
  const authToken = request.cookies.get('auth-token')?.value;

  // Protect Super Admin Routes
  if (isSuperAdminRoute) {
    if (!authToken) {
      const url = new URL('/super-admin/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Protect Admin Business Operations Routes
  if (isAdminRoute) {
    if (!authToken) {
      const url = new URL('/admin/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Protect Private Storefront Member Routes
  if (!isPublicRoute && !isAuthRoute && !isAdminRoute && !isSuperAdminRoute) {
    if (!authToken) {
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    }
  });
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
