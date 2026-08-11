import { cookies } from "next/headers";

import { isSupabaseConfigured } from "@/config/env";
import {
  DEMO_AUTH_COOKIE,
  isDemoAuthEnabled,
  parseDemoSession,
  type DemoSession,
} from "@/lib/auth/demo";
import { getMockAds } from "@/lib/dev/mock-ads";
import type { Ad, Profile } from "@/types";

export type AppUser = {
  id: string;
  email: string;
  full_name: string | null;
  isDemo: boolean;
};

export async function getAppUser(): Promise<AppUser | null> {
  if (isSupabaseConfigured()) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return {
      id: user.id,
      email: user.email ?? "",
      full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
      isDemo: false,
    };
  }

  if (!isDemoAuthEnabled()) return null;

  const cookieStore = await cookies();
  const session = parseDemoSession(cookieStore.get(DEMO_AUTH_COOKIE)?.value);
  if (!session) return null;

  return {
    id: session.id,
    email: session.email,
    full_name: session.full_name,
    isDemo: true,
  };
}

export async function getDemoSession(): Promise<DemoSession | null> {
  const cookieStore = await cookies();
  return parseDemoSession(cookieStore.get(DEMO_AUTH_COOKIE)?.value);
}

export function getDemoProfile(session: DemoSession): Profile {
  const now = new Date().toISOString();
  return {
    id: session.id,
    email: session.email,
    full_name: session.full_name,
    onboarding_category: null,
    onboarding_completed: true,
    created_at: now,
    updated_at: now,
  };
}

export function getDemoDashboardData(session: DemoSession): {
  profile: Profile;
  credits: number;
  ads: Ad[];
  thumbnails: Record<string, string | null>;
} {
  const ads = getMockAds();
  const demoThumbs: Record<string, string> = {
    "10000000-0000-4000-8000-000000000001":
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200",
    "10000000-0000-4000-8000-000000000002":
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=200",
    "10000000-0000-4000-8000-000000000003":
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200",
    "10000000-0000-4000-8000-000000000004":
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200",
  };
  const thumbnails: Record<string, string | null> = {};
  for (const ad of ads) {
    thumbnails[ad.id] = demoThumbs[ad.id] ?? null;
  }
  return {
    profile: getDemoProfile(session),
    credits: session.credits,
    ads,
    thumbnails,
  };
}
