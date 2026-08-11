import { redirect } from "next/navigation";

import { DashboardClient } from "@/features/ads/DashboardClient";
import { getAppUser, getDemoDashboardData, getDemoSession } from "@/lib/auth/session";
import { getUserCredits } from "@/lib/credits/service";
import { isSupabaseConfigured } from "@/config/env";
import { createClient } from "@/lib/supabase/server";
import {
  createSignedImageUrls,
  getAdImages,
  getUserAds,
} from "@/services/ads";
import type { Profile } from "@/types";

export default async function AppHomePage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const data = getDemoDashboardData(session);
    return (
      <DashboardClient
        profile={data.profile}
        credits={data.credits}
        ads={data.ads}
        thumbnails={data.thumbnails}
      />
    );
  }

  const user = await getAppUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  let credits = 0;
  try {
    credits = await getUserCredits(user.id);
  } catch {
    credits = 0;
  }

  const ads = await getUserAds(user.id);
  const thumbnails: Record<string, string | null> = {};

  for (const ad of ads.slice(0, 5)) {
    const images = await getAdImages(ad.id);
    const first = images[0];
    if (first) {
      const urls = await createSignedImageUrls([first.storage_path]);
      thumbnails[ad.id] = urls[first.storage_path] ?? null;
    } else {
      thumbnails[ad.id] = null;
    }
  }

  const profileData: Profile = profile ?? {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    onboarding_category: null,
    onboarding_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <DashboardClient
      profile={profileData}
      credits={credits}
      ads={ads}
      thumbnails={thumbnails}
    />
  );
}
