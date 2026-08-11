import { notFound, redirect } from "next/navigation";

import { AdDetailClient } from "@/features/ads/AdDetailClient";
import { getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { demoGetAd, demoGetImages } from "@/lib/dev/demo-store";
import { createClient } from "@/lib/supabase/server";
import {
  createSignedImageUrls,
  getAdById,
  getAdImages,
} from "@/services/ads";

interface AdDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdDetailPage({ params }: AdDetailPageProps) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const ad = demoGetAd(id);
    if (!ad) notFound();
    const images = demoGetImages(id).map((img) => ({
      ...img,
      signed_url: img.storage_path,
    }));
    return <AdDetailClient ad={ad} images={images} />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const ad = await getAdById(user.id, id);
  if (!ad) notFound();

  const images = await getAdImages(id);
  const paths = images.map((img) => img.storage_path);
  const signedUrls = await createSignedImageUrls(paths);
  const imagesWithUrls = images.map((img) => ({
    ...img,
    signed_url: signedUrls[img.storage_path],
  }));

  return <AdDetailClient ad={ad} images={imagesWithUrls} />;
}
