import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isSupabaseConfigured } from "@/config/env";
import {
  DEMO_AUTH_COOKIE,
  isDemoAuthEnabled,
  parseDemoSession,
} from "@/lib/auth/demo";

export type ApiUser = {
  id: string;
  email: string;
  full_name: string | null;
  isDemo: boolean;
};

export async function requireApiUser(): Promise<
  { user: ApiUser } | { error: NextResponse }
> {
  if (isSupabaseConfigured()) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      };
    }
    return {
      user: {
        id: user.id,
        email: user.email ?? "",
        full_name:
          (user.user_metadata?.full_name as string | undefined) ?? null,
        isDemo: false,
      },
    };
  }

  if (!isDemoAuthEnabled()) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const cookieStore = await cookies();
  const session = parseDemoSession(cookieStore.get(DEMO_AUTH_COOKIE)?.value);
  if (!session) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return {
    user: {
      id: session.id,
      email: session.email,
      full_name: session.full_name,
      isDemo: true,
    },
  };
}
