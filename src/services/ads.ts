import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  Ad,
  AdImage,
  AdStatus,
  PricingFeedback,
  ProductDetection,
} from "@/types";

const AD_IMAGES_BUCKET = "ad-images";
const SIGNED_URL_TTL_SECONDS = 3600;

export interface AdFilters {
  status?: AdStatus;
  search?: string;
}

export type AdUpdateInput = Partial<
  Omit<Ad, "id" | "user_id" | "created_at" | "updated_at">
>;

export async function createDraftAd(userId: string): Promise<Ad> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ads")
    .insert({ user_id: userId, status: "draft" })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create draft ad: ${error.message}`);
  }

  return data as Ad;
}

export async function getUserAds(
  userId: string,
  filters?: AdFilters,
): Promise<Ad[]> {
  const supabase = await createClient();

  let query = supabase
    .from("ads")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  if (filters?.search?.trim()) {
    const term = `%${filters.search.trim()}%`;
    query = query.or(
      `product_name.ilike.${term},generated_title.ilike.${term},brand.ilike.${term},model.ilike.${term}`,
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch ads: ${error.message}`);
  }

  return (data ?? []) as Ad[];
}

export async function getAdById(
  userId: string,
  adId: string,
): Promise<Ad | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ads")
    .select("*")
    .eq("id", adId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch ad: ${error.message}`);
  }

  return (data as Ad | null) ?? null;
}

export async function updateAd(
  userId: string,
  adId: string,
  data: AdUpdateInput,
): Promise<Ad> {
  const existing = await getAdById(userId, adId);
  if (!existing) {
    throw new Error("Anuncio nao encontrado.");
  }

  const supabase = await createClient();

  const { data: updated, error } = await supabase
    .from("ads")
    .update(data)
    .eq("id", adId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to update ad: ${error.message}`);
  }

  return updated as Ad;
}

export async function markAdSold(
  userId: string,
  adId: string,
  salePrice?: number,
  pricingFeedback?: PricingFeedback,
): Promise<Ad> {
  const existing = await getAdById(userId, adId);
  if (!existing) {
    throw new Error("Anuncio nao encontrado.");
  }

  return updateAd(userId, adId, {
    status: "sold",
    sale_price: salePrice ?? existing.sale_price,
    pricing_feedback: pricingFeedback ?? existing.pricing_feedback,
    sold_at: new Date().toISOString(),
  });
}

export async function attachAdImage(
  adId: string,
  storagePath: string,
  position: number,
  analysisData?: ProductDetection,
): Promise<AdImage> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ad_images")
    .insert({
      ad_id: adId,
      storage_path: storagePath,
      position,
      analysis_data: analysisData ?? null,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to attach image: ${error.message}`);
  }

  return data as AdImage;
}

export async function getAdImages(adId: string): Promise<AdImage[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ad_images")
    .select("*")
    .eq("ad_id", adId)
    .order("position", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch images: ${error.message}`);
  }

  return (data ?? []) as AdImage[];
}

export async function deleteAd(userId: string, adId: string): Promise<void> {
  const existing = await getAdById(userId, adId);
  if (!existing) {
    throw new Error("Anuncio nao encontrado.");
  }

  const images = await getAdImages(adId);
  const supabase = await createClient();

  const { error } = await supabase
    .from("ads")
    .delete()
    .eq("id", adId)
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to delete ad: ${error.message}`);
  }

  if (images.length > 0) {
    const admin = createAdminClient();
    const paths = images.map((image) => image.storage_path);
    await admin.storage.from(AD_IMAGES_BUCKET).remove(paths);
  }
}

export async function createSignedImageUrls(
  storagePaths: string[],
): Promise<Record<string, string>> {
  if (storagePaths.length === 0) {
    return {};
  }

  const admin = createAdminClient();

  const { data, error } = await admin.storage
    .from(AD_IMAGES_BUCKET)
    .createSignedUrls(storagePaths, SIGNED_URL_TTL_SECONDS);

  if (error) {
    throw new Error(`Failed to create signed URLs: ${error.message}`);
  }

  const urls: Record<string, string> = {};

  for (const item of data ?? []) {
    if (item.path && item.signedUrl) {
      urls[item.path] = item.signedUrl;
    }
  }

  return urls;
}
