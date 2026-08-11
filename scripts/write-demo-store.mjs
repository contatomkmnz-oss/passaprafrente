import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

w("src/lib/auth/api.ts", `import { cookies } from "next/headers";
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
`);

w("src/lib/dev/demo-store.ts", `import { randomUUID } from "crypto";

import { DEMO_USER } from "@/lib/auth/demo";
import { getMockAds } from "@/lib/dev/mock-ads";
import type { Ad, AdImage, CreditTransaction, ProductDetection } from "@/types";
import {
  getMockGeneratedListing,
  getMockPricingAnalysis,
  getMockProductDetection,
  getMockNegotiationSuggestion,
} from "@/lib/ai/mock";

const ads = new Map<string, Ad>();
const images = new Map<string, AdImage[]>();
let seeded = false;

function seed() {
  if (seeded) return;
  for (const ad of getMockAds()) {
    ads.set(ad.id, { ...ad });
    images.set(ad.id, []);
  }
  seeded = true;
}

export function demoListAds(filters?: {
  status?: string;
  search?: string;
}): Ad[] {
  seed();
  let list = Array.from(ads.values()).sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  if (filters?.status && filters.status !== "all") {
    const map: Record<string, string> = {
      gerados: "generated",
      vendidos: "sold",
      rascunhos: "draft",
      generated: "generated",
      sold: "sold",
      draft: "draft",
    };
    const status = map[filters.status] ?? filters.status;
    list = list.filter((ad) => ad.status === status);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    list = list.filter((ad) =>
      (ad.product_name ?? "").toLowerCase().includes(q),
    );
  }
  return list;
}

export function demoGetAd(id: string): Ad | null {
  seed();
  return ads.get(id) ?? null;
}

export function demoCreateDraft(): Ad {
  seed();
  const now = new Date().toISOString();
  const ad: Ad = {
    id: randomUUID(),
    user_id: DEMO_USER.id,
    status: "draft",
    category: null,
    product_name: null,
    brand: null,
    model: null,
    color: null,
    condition: null,
    usage_time: null,
    defects: null,
    has_defects: null,
    accessories: null,
    city: null,
    accepts_negotiation: null,
    accepts_trade: null,
    desired_price: null,
    suggested_listing_price: null,
    expected_sale_min: null,
    expected_sale_max: null,
    recommended_minimum: null,
    pricing_confidence: null,
    pricing_reasoning: null,
    generated_title: null,
    title_alternatives: null,
    generated_description: null,
    short_description: null,
    olx_content: null,
    marketplace_content: null,
    whatsapp_content: null,
    whatsapp_status_content: null,
    selling_points: null,
    key_features: null,
    faqs: null,
    negotiation_replies: null,
    keywords: null,
    selling_tips: null,
    negotiation_uses: 0,
    sale_price: null,
    pricing_feedback: null,
    detection_confidence: null,
    created_at: now,
    updated_at: now,
    sold_at: null,
  };
  ads.set(ad.id, ad);
  images.set(ad.id, []);
  return ad;
}

export function demoUpdateAd(id: string, patch: Partial<Ad>): Ad | null {
  seed();
  const current = ads.get(id);
  if (!current) return null;
  const updated: Ad = {
    ...current,
    ...patch,
    id: current.id,
    user_id: current.user_id,
    updated_at: new Date().toISOString(),
  };
  ads.set(id, updated);
  return updated;
}

export function demoGetImages(adId: string): AdImage[] {
  seed();
  return images.get(adId) ?? [];
}

export function demoAddImage(
  adId: string,
  storagePath: string,
  position: number,
  analysis?: ProductDetection | null,
): AdImage {
  seed();
  const list = images.get(adId) ?? [];
  const image: AdImage = {
    id: randomUUID(),
    ad_id: adId,
    storage_path: storagePath,
    position,
    analysis_data: analysis ?? null,
    created_at: new Date().toISOString(),
    signed_url: storagePath.startsWith("blob:") ? storagePath : undefined,
  };
  list.push(image);
  images.set(adId, list);
  return image;
}

export function demoAnalyze(): ProductDetection {
  return getMockProductDetection();
}

export function demoGenerate(adId: string, details: Record<string, unknown>) {
  const pricing = getMockPricingAnalysis({
    desired_price: details.desired_price as number | null | undefined,
    condition: details.condition as string | undefined,
  });
  const listing = getMockGeneratedListing({
    product_name: String(details.product_name ?? "Produto"),
    brand: details.brand as string | undefined,
    model: details.model as string | undefined,
    condition: details.condition as string | undefined,
    city: details.city as string | undefined,
    suggested_listing_price: pricing.suggested_listing_price,
    recommended_minimum: pricing.recommended_minimum,
    accepts_negotiation: details.accepts_negotiation as boolean | undefined,
    accepts_trade: details.accepts_trade as boolean | undefined,
    has_defects: details.has_defects as boolean | undefined,
    defects: details.defects as string | undefined,
    accessories: details.accessories as string | undefined,
  });

  return demoUpdateAd(adId, {
    status: "generated",
    category: (details.category as string) ?? null,
    product_name: (details.product_name as string) ?? null,
    brand: (details.brand as string) ?? null,
    model: (details.model as string) ?? null,
    color: (details.color as string) ?? null,
    condition: (details.condition as string) ?? null,
    usage_time: (details.usage_time as string) ?? null,
    has_defects: (details.has_defects as boolean) ?? null,
    defects: (details.defects as string) ?? null,
    accessories: (details.accessories as string) ?? null,
    city: (details.city as string) ?? null,
    accepts_negotiation: (details.accepts_negotiation as boolean) ?? null,
    accepts_trade: (details.accepts_trade as boolean) ?? null,
    desired_price: (details.desired_price as number) ?? null,
    suggested_listing_price: pricing.suggested_listing_price,
    expected_sale_min: pricing.expected_sale_min,
    expected_sale_max: pricing.expected_sale_max,
    recommended_minimum: pricing.recommended_minimum,
    pricing_confidence: pricing.confidence,
    pricing_reasoning: pricing.reasoning_summary,
    generated_title: listing.title,
    title_alternatives: listing.title_alternatives,
    generated_description: listing.description,
    short_description: listing.short_description,
    olx_content: listing.olx_content,
    marketplace_content: listing.marketplace_content,
    whatsapp_content: listing.whatsapp_content,
    whatsapp_status_content: listing.whatsapp_status_content,
    selling_points: listing.selling_points,
    key_features: listing.key_features,
    faqs: listing.faqs,
    negotiation_replies: listing.negotiation_replies,
    keywords: listing.keywords,
    selling_tips: listing.selling_tips,
    detection_confidence: 0.92,
  });
}

export function demoNegotiate(adId: string, buyerMessage: string) {
  const ad = demoGetAd(adId);
  if (!ad) return null;
  const suggestion = getMockNegotiationSuggestion(buyerMessage, {
    listing_price: Number(ad.suggested_listing_price ?? 0),
    recommended_minimum: Number(ad.recommended_minimum ?? 0),
    desired_price: ad.desired_price,
  });
  demoUpdateAd(adId, { negotiation_uses: (ad.negotiation_uses ?? 0) + 1 });
  return suggestion;
}

export function demoCredits() {
  return {
    balance: DEMO_USER.credits,
    transactions: [
      {
        id: randomUUID(),
        user_id: DEMO_USER.id,
        amount: 30,
        type: "bonus" as const,
        description: "Creditos demo",
        reference_id: "demo-bonus",
        created_at: new Date().toISOString(),
      },
    ] satisfies CreditTransaction[],
  };
}
`);

console.log("auth helpers ready");
