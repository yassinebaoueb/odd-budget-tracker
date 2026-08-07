import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AppRole } from "@/lib/roles";
import type { UserProfile } from "@/types/database";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!profile || (profile as { role: AppRole }).role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const adminClient = createAdminClient();
    
    // Fetch all auth users to get emails (Admin Client bypasses RLS on auth schema)
    const { data: authData, error: usersError } = await adminClient.auth.admin.listUsers();
    
    if (usersError) {
      throw new Error(`Failed to list users: ${usersError.message}`);
    }

    // Fetch all profiles
    const { data: profilesData, error: profilesError } = await adminClient
      .from("user_profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (profilesError) {
      throw new Error(`Failed to fetch profiles: ${profilesError.message}`);
    }

    const typedProfiles = profilesData as unknown as UserProfile[] | null;

    // Merge them
    const mergedUsers = authData.users.map((u) => {
      const p = typedProfiles?.find((prof) => prof.user_id === u.id);
      return {
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        full_name: p?.full_name || "",
        role: p?.role || "reader",
      };
    });

    // Sort by created_at desc since auth users isn't strictly sorted the same way
    mergedUsers.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json({ users: mergedUsers });
  } catch (error) {
    console.error("[GET /api/admin/users] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!profile || (profile as { role: AppRole }).role !== "admin") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { userId, newRole } = body;

    if (!userId || !newRole) {
      return NextResponse.json({ error: "Missing userId or newRole" }, { status: 400 });
    }

    const validRoles: AppRole[] = ["admin", "analyst", "decision_maker", "reader"];
    if (!validRoles.includes(newRole as AppRole)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Cannot demote oneself (safety check to prevent locking out the only admin)
    if (userId === user.id && newRole !== "admin") {
      return NextResponse.json({ error: "You cannot demote yourself from admin." }, { status: 403 });
    }

    const adminClient = createAdminClient();
    const { error: updateError } = await (adminClient.from("user_profiles") as any)
      .update({ role: newRole as AppRole })
      .eq("user_id", userId);

    if (updateError) {
      throw new Error(`Failed to update role: ${updateError.message}`);
    }

    return NextResponse.json({ success: true, message: "Role updated successfully" });
  } catch (error) {
    console.error("[PATCH /api/admin/users] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
