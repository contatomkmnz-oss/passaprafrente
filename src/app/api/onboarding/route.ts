import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as { category?: string };

  if (auth.user.isDemo) {
    return NextResponse.json({ ok: true, category: body.category ?? null });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      onboarding_category: body.category ?? null,
      onboarding_completed: true,
    })
    .eq("id", auth.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
