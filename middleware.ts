import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /dashboard and /requests routes
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/requests')) {
    const token = req.cookies.get('sb-access-token')?.value || 
                  req.cookies.get('sb-refresh-token')?.value;

    if (!token) {
      // No auth token, redirect to login
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }

    // Verify the session with Supabase
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) {
        // Invalid session, redirect to login
        const url = req.nextUrl.clone();
        url.pathname = '/login';
        return NextResponse.redirect(url);
      }
    } catch (err) {
      // Error verifying session, redirect to login
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  // Allow the request to proceed
  return NextResponse.next();
}

// Configure middleware to run on specific paths
export const config = {
  matcher: ['/dashboard/:path*', '/requests/:path*'],
};