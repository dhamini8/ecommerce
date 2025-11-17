import { NextResponse } from 'next/server';

// Define protected routes
const protectedRoutes = ['/cart', '/checkout', '/orders', '/admin'];
const adminRoutes = ['/admin'];
const publicRoutes = ['/products'];

export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Get token from cookies (more secure than localStorage for middleware)
  const token = request.cookies.get('token')?.value;
  const userCookie = request.cookies.get('user')?.value;
  
  // Parse user data
  let user = null;
  if (userCookie) {
    try {
      user = JSON.parse(userCookie);
    } catch (e) {
      console.error('Failed to parse user cookie:', e);
    }
  }
  
  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isAdminRoute = adminRoutes.some(route => pathname.startsWith(route));
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));
  
  // Redirect to home if accessing protected route without token
  if (isProtectedRoute && !token) {
    const url = new URL('/', request.url);
    return NextResponse.redirect(url);
  }
  
  // Check admin access
  if (isAdminRoute && (!user || !user.roles?.includes('ADMIN'))) {
    const url = new URL('/', request.url);
    return NextResponse.redirect(url);
  }
  
  // If logged in and trying to access home, redirect to products
  if (pathname === '/' && token) {
    const url = new URL('/products', request.url);
    return NextResponse.redirect(url);
  }
  
  return NextResponse.next();
}

// Configure which routes use this middleware
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
