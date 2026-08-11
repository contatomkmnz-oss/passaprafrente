import { redirect } from "next/navigation";

import { AdListClient } from "@/features/ads/AdListClient";
import { getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { demoListAds } from "@/lib/dev/demo-store";
import { createClient } from "@/lib/supabase/server";
import {
  createSignedImageUrls,
  getAdImages,
  getUserAds,
} from "@/services/ads";

export default async function AnunciosPage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const ads = demoListAds();
    const thumbnails: Record<string, string | null> = {};
    for (const ad of ads) thumbnails[ad.id] = null;
    return <AdListClient ads={ads} thumbnails={thumbnails} />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const ads = await getUserAds(user.id);
  const thumbnails: Record<string, string | null> = {};
  for (const ad of ads) {
    const images = await getAdImages(ad.id);
    const first = images[0];
    if (first) {
      const urls = await createSignedImageUrls([first.storage_path]);
      thumbnails[ad.id] = urls[first.storage_path] ?? null;
    } else {
      thumbnails[ad.id] = null;
    }
  }

  return <AdListClient ads={ads} thumbnails={thumbnails} />;
}
