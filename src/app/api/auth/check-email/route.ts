import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const { email } = (await request.json()) as { email?: string };
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail || !emailPattern.test(normalizedEmail)) {
      return NextResponse.json({ exists: false }, { status: 400 });
    }

    const supabase = createAdminClient();
    let page = 1;
    let exists = false;
    let errorMessage = "";

    while (!exists) {
      const { data, error } = await supabase.auth.admin.listUsers({
        page,
        perPage: 1000,
      });

      if (error) {
        errorMessage = error.message;
        break;
      }

      exists = data.users.some((user) => user.email?.toLowerCase() === normalizedEmail);

      if (exists || data.users.length < 1000) break;
      page += 1;
    }

    if (errorMessage) {
      return NextResponse.json(
        { exists: false, message: errorMessage },
        { status: 500 }
      );
    }

    return NextResponse.json({ exists });
  } catch {
    return NextResponse.json(
      { exists: false, message: "Email check unavailable" },
      { status: 500 }
    );
  }
}
