import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getRoleHomePath } from '@/lib/roles';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data: profile } = user
        ? await (supabase as any)
            .from('user_profiles')
            .select('role')
            .eq('user_id', user.id)
            .maybeSingle()
        : { data: null };

      return NextResponse.redirect(`${origin}${next || getRoleHomePath(profile?.role)}`);
    }
  }

  // If there's no code or the exchange failed, redirect to an error page
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
