import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!['admin', 'analyst'].includes((profile as any)?.role)) {
      return NextResponse.json({ error: "Seuls l'administrateur et les analystes peuvent utiliser l'IA." }, { status: 403 });
    }

    const { title, description } = await request.json();

    if (!title) {
      return NextResponse.json({ error: "Le titre du code budgétaire est requis." }, { status: 400 });
    }

    const provider = getAIProvider();
    const suggestions = await provider.suggestSDGs(title, description);

    return NextResponse.json({ suggestions });
  } catch (error: any) {
    console.error("Erreur API IA:", error);
    return NextResponse.json({ error: error.message || "Erreur interne de l'IA" }, { status: 500 });
  }
}
