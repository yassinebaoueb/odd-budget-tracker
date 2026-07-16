"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Global auth listener that detects PASSWORD_RECOVERY events from Supabase.
 * When a user clicks the "Reset password" link in their email,
 * Supabase redirects them to the Site URL with recovery tokens.
 * This component detects that event and redirects to /reset-password.
 */
export default function AuthListener() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        router.push("/reset-password");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  return null;
}
