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

export function middleware(request: NextRequest) {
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

  // Read Scope-Isolated Session Cookies
  const adminToken = request.cookies.get('dfx-admin-session')?.value;
  const superAdminToken = request.cookies.get('dfx-super-admin-session')?.value;
  const memberToken = request.cookies.get('dfx-member-session')?.value || request.cookies.get('auth-token')?.value;

  // Protect Super Admin Routes (Scope: SUPER_ADMIN)
  if (isSuperAdminRoute) {
    if (!superAdminToken) {
      const url = new URL('/super-admin/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Protect Admin Business Operations Routes (Scope: ADMIN)
  if (isAdminRoute) {
    if (!adminToken) {
      const url = new URL('/admin/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  // Protect Private Storefront Member Routes (Scope: MEMBER)
  if (!isPublicRoute && !isAuthRoute && !isAdminRoute && !isSuperAdminRoute) {
    if (!memberToken) {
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
