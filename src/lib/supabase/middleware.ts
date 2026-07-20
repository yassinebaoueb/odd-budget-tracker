import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { canAccessPath, getRoleHomePath, normalizeRole } from '@/lib/roles';

type CookieToSet = {
  name: string;
  value: string;
  options?: Parameters<NextResponse['cookies']['set']>[2];
};

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const pathname = request.nextUrl.pathname;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Missing Supabase environment variables.');
    }

    return NextResponse.next({
      request,
    });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If the user is not signed in and the current path is not /login, /register, or the root landing page (/),
  // redirect the user to /login
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/forgot-password') || pathname.startsWith('/reset-password') || pathname.startsWith('/auth/callback');
  const isPublicPage = pathname === '/';
  
  if (!user && !isAuthPage && !isPublicPage) {
    // no user, potentially respond by redirecting the user to the login page
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  const isCompleteProfilePage = pathname === '/complete-profile';
  const isSignoutApi = pathname.startsWith('/auth/signout');
  const isLoginOrRegisterPage = pathname.startsWith('/login') || pathname.startsWith('/register');

  if (user) {
    if (isLoginOrRegisterPage) {
      return supabaseResponse;
    }

    const hasMunicipality = !!user.user_metadata?.municipality;

    if (!hasMunicipality && !isCompleteProfilePage && !isSignoutApi) {
      // User is missing municipality, force them to complete profile
      const url = request.nextUrl.clone();
      url.pathname = '/complete-profile';
      return NextResponse.redirect(url);
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();
    const role = normalizeRole(profile?.role ?? user.user_metadata?.account_type);
    const roleHomePath = getRoleHomePath(role);

    if (hasMunicipality && isCompleteProfilePage) {
      // User has already completed profile, don't let them on this page
      const url = request.nextUrl.clone();
      url.pathname = roleHomePath;
      return NextResponse.redirect(url);
    }

    const isResetPasswordPage = pathname.startsWith('/reset-password');

    if (hasMunicipality && isAuthPage && !isSignoutApi && !isResetPasswordPage) {
      // user is logged in with complete profile but trying to access auth pages, redirect to dashboard
      // Note: We allow access to /reset-password so users can use the reset link!
      const url = request.nextUrl.clone();
      url.pathname = roleHomePath;
      return NextResponse.redirect(url);
    }

    if (hasMunicipality && pathname === '/overview' && role !== 'admin' && role !== 'analyst') {
      const url = request.nextUrl.clone();
      url.pathname = roleHomePath;
      return NextResponse.redirect(url);
    }

    if (hasMunicipality && !canAccessPath(role, pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = roleHomePath;
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
