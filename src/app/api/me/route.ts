import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";

export async function GET() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  return NextResponse.json({
    id: auth.user.id,
    email: auth.user.email,
    full_name: auth.user.full_name,
    isDemo: auth.user.isDemo,
  });
}
