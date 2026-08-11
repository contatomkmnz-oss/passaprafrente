import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

w("src/app/api/ads/route.ts", `import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";
import { demoCreateDraft, demoListAds } from "@/lib/dev/demo-store";
import { createDraftAd, getUserAds } from "@/services/ads";
import type { AdStatus } from "@/types";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q") ?? undefined;

  try {
    if (auth.user.isDemo) {
      const ads = demoListAds({
        status: status ?? undefined,
        search: q,
      });
      return NextResponse.json({ ads });
    }

    const ads = await getUserAds(auth.user.id, {
      status: (status as AdStatus | null) ?? undefined,
      search: q,
    });
    return NextResponse.json({ ads });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao listar anuncios.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  try {
    if (auth.user.isDemo) {
      const ad = demoCreateDraft();
      return NextResponse.json({ ad }, { status: 201 });
    }

    const ad = await createDraftAd(auth.user.id);
    return NextResponse.json({ ad }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao criar anuncio.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
`);

w("src/app/api/credits/route.ts", `import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";
import { demoCredits } from "@/lib/dev/demo-store";
import {
  getCreditTransactions,
  getUserCredits,
} from "@/lib/credits/service";

export async function GET() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  try {
    if (auth.user.isDemo) {
      const data = demoCredits();
      return NextResponse.json(data);
    }

    const [balance, transactions] = await Promise.all([
      getUserCredits(auth.user.id),
      getCreditTransactions(auth.user.id),
    ]);

    return NextResponse.json({ balance, transactions });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar creditos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
`);

w("src/app/api/ai/analyze/route.ts", `import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/auth/api";
import { analyzeProductImages } from "@/lib/ai";
import { demoAnalyze, demoGetAd, demoUpdateAd } from "@/lib/dev/demo-store";
import { getAdById, updateAd } from "@/services/ads";

const bodySchema = z.object({
  adId: z.string().uuid(),
  imageUrls: z.array(z.string()).min(1).optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  try {
    const body = bodySchema.parse(await request.json());

    if (auth.user.isDemo) {
      const ad = demoGetAd(body.adId);
      if (!ad) {
        return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
      }
      const detection = demoAnalyze();
      if (detection.is_prohibited) {
        return NextResponse.json(
          { error: "Nao conseguimos criar anuncios para esse tipo de item." },
          { status: 400 },
        );
      }
      demoUpdateAd(body.adId, {
        category: detection.category,
        product_name: detection.product_name,
        brand: detection.brand,
        model: detection.model,
        color: detection.color,
        detection_confidence: detection.confidence,
      });
      return NextResponse.json({ detection });
    }

    const ad = await getAdById(auth.user.id, body.adId);
    if (!ad) {
      return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
    }

    const detection = await analyzeProductImages(body.imageUrls ?? []);
    if (detection.is_prohibited) {
      return NextResponse.json(
        {
          error:
            detection.prohibited_reason ??
            "Nao conseguimos criar anuncios para esse tipo de item.",
        },
        { status: 400 },
      );
    }

    await updateAd(auth.user.id, body.adId, {
      category: detection.category,
      product_name: detection.product_name,
      brand: detection.brand,
      model: detection.model,
      color: detection.color,
      detection_confidence: detection.confidence,
    });

    return NextResponse.json({ detection });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao analisar imagens.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
`);

w("src/app/api/ai/generate/route.ts", `import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/auth/api";
import { analyzePricing, generateListingContent } from "@/lib/ai";
import { consumeCredit, hasEnoughCredits } from "@/lib/credits/service";
import { demoGenerate, demoGetAd } from "@/lib/dev/demo-store";
import { getAdById, updateAd } from "@/services/ads";
import type { Ad, ProductDetection } from "@/types";
import { adDetailsSchema } from "@/validations";

const generateBodySchema = z.object({
  adId: z.string().uuid(),
  details: adDetailsSchema,
});

function buildDetectionFromAd(
  ad: Ad,
  details: z.infer<typeof adDetailsSchema>,
): ProductDetection {
  return {
    category: details.category ?? ad.category ?? "",
    product_name: details.product_name,
    brand: details.brand ?? ad.brand ?? "",
    model: details.model ?? ad.model ?? "",
    color: details.color ?? ad.color ?? "",
    visible_condition: details.condition,
    visible_accessories: details.accessories
      ? details.accessories.split(",").map((item) => item.trim()).filter(Boolean)
      : [],
    visible_features: [],
    confidence: ad.detection_confidence ?? 0.5,
    uncertainties: [],
    is_prohibited: false,
  };
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  try {
    const parsed = generateBodySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dados invalidos.", details: parsed.error.issues },
        { status: 400 },
      );
    }

    const { adId, details } = parsed.data;

    if (auth.user.isDemo) {
      const ad = demoGetAd(adId);
      if (!ad) {
        return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
      }
      const updated = demoGenerate(adId, details);
      return NextResponse.json({ ad: updated });
    }

    const ad = await getAdById(auth.user.id, adId);
    if (!ad) {
      return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
    }

    const enoughCredits = await hasEnoughCredits(auth.user.id);
    if (!enoughCredits) {
      return NextResponse.json({ error: "insufficient_credits" }, { status: 402 });
    }

    const creditResult = await consumeCredit(
      auth.user.id,
      \`ad-generate-\${adId}\`,
      "Geracao de anuncio",
    );
    if (!creditResult.success) {
      return NextResponse.json({ error: "insufficient_credits" }, { status: 402 });
    }

    const detection = buildDetectionFromAd(ad, details);
    const pricing = await analyzePricing({
      product_name: details.product_name,
      brand: details.brand,
      model: details.model,
      condition: details.condition,
      usage_time: details.usage_time,
      has_defects: details.has_defects,
      defects: details.defects,
      accessories: details.accessories,
      city: details.city,
      desired_price: details.desired_price,
    });
    const listing = await generateListingContent({
      detection,
      details,
      pricing,
    });

    const updated = await updateAd(auth.user.id, adId, {
      status: "generated",
      category: details.category ?? ad.category,
      product_name: details.product_name,
      brand: details.brand,
      model: details.model,
      color: details.color,
      condition: details.condition,
      usage_time: details.usage_time,
      has_defects: details.has_defects,
      defects: details.defects,
      accessories: details.accessories,
      city: details.city,
      accepts_negotiation: details.accepts_negotiation,
      accepts_trade: details.accepts_trade,
      desired_price: details.desired_price ?? null,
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
    });

    return NextResponse.json({ ad: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao gerar anuncio.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
`);

w("src/app/api/ai/negotiate/route.ts", `import { NextResponse } from "next/server";
import { z } from "zod";

import { requireApiUser } from "@/lib/auth/api";
import { generateNegotiationReplies } from "@/lib/ai";
import { NEGOTIATION_REPLIES_PER_AD } from "@/config/plans";
import { demoGetAd, demoNegotiate, demoUpdateAd } from "@/lib/dev/demo-store";
import { getAdById, updateAd } from "@/services/ads";
import { createClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  adId: z.string().uuid(),
  buyerMessage: z.string().min(1),
});

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  try {
    const parsed = bodySchema.parse(await request.json());

    if (auth.user.isDemo) {
      const ad = demoGetAd(parsed.adId);
      if (!ad) {
        return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
      }
      if ((ad.negotiation_uses ?? 0) >= NEGOTIATION_REPLIES_PER_AD) {
        return NextResponse.json(
          { error: "Limite de respostas deste anuncio atingido." },
          { status: 429 },
        );
      }
      const suggestion = demoNegotiate(parsed.adId, parsed.buyerMessage);
      return NextResponse.json({ suggestion });
    }

    const ad = await getAdById(auth.user.id, parsed.adId);
    if (!ad) {
      return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
    }
    if ((ad.negotiation_uses ?? 0) >= NEGOTIATION_REPLIES_PER_AD) {
      return NextResponse.json(
        { error: "Limite de respostas deste anuncio atingido." },
        { status: 429 },
      );
    }

    const suggestion = await generateNegotiationReplies({
      buyerMessage: parsed.buyerMessage,
      listingPrice: Number(ad.suggested_listing_price ?? 0),
      recommendedMinimum: Number(ad.recommended_minimum ?? 0),
      desiredPrice: ad.desired_price,
      productName: ad.product_name ?? "produto",
      condition: ad.condition,
      acceptsNegotiation: ad.accepts_negotiation,
      acceptsTrade: ad.accepts_trade,
    });

    await updateAd(auth.user.id, parsed.adId, {
      negotiation_uses: (ad.negotiation_uses ?? 0) + 1,
    });

    const supabase = await createClient();
    await supabase.from("negotiation_messages").insert({
      ad_id: parsed.adId,
      user_id: auth.user.id,
      buyer_message: parsed.buyerMessage,
      response_firm: suggestion.firm,
      response_balanced: suggestion.balanced,
      response_quick_close: suggestion.quick_close,
    });

    return NextResponse.json({ suggestion });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao gerar respostas.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
`);

w("src/app/api/ads/[id]/upload/route.ts", `import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";
import { demoAddImage, demoGetAd } from "@/lib/dev/demo-store";
import { attachAdImage, getAdById } from "@/services/ads";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;

  try {
    if (auth.user.isDemo) {
      const ad = demoGetAd(id);
      if (!ad) {
        return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
      }

      const form = await request.formData();
      const files = form.getAll("files").filter((f): f is File => f instanceof File);
      if (files.length === 0) {
        return NextResponse.json({ error: "Nenhuma imagem enviada." }, { status: 400 });
      }

      const uploaded = [];
      for (let i = 0; i < Math.min(files.length, 5); i++) {
        const file = files[i];
        const dataUrl = \`data:\${file.type};base64,\${Buffer.from(await file.arrayBuffer()).toString("base64")}\`;
        uploaded.push(demoAddImage(id, dataUrl, i));
      }

      return NextResponse.json({
        images: uploaded,
        imageUrls: uploaded.map((img) => img.storage_path),
      });
    }

    const ad = await getAdById(auth.user.id, id);
    if (!ad) {
      return NextResponse.json({ error: "Anuncio nao encontrado." }, { status: 404 });
    }

    const form = await request.formData();
    const files = form.getAll("files").filter((f): f is File => f instanceof File);
    const supabase = await createClient();
    const uploaded = [];

    for (let i = 0; i < Math.min(files.length, 5); i++) {
      const file = files[i];
      const ext = file.name.split(".").pop() ?? "jpg";
      const storagePath = \`\${auth.user.id}/\${id}/\${Date.now()}-\${i}.\${ext}\`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const { error } = await supabase.storage
        .from("ad-images")
        .upload(storagePath, buffer, { contentType: file.type, upsert: true });
      if (error) throw error;
      uploaded.push(await attachAdImage(id, storagePath, i));
    }

    const { data: signed } = await supabase.storage
      .from("ad-images")
      .createSignedUrls(
        uploaded.map((img) => img.storage_path),
        3600,
      );

    return NextResponse.json({
      images: uploaded,
      imageUrls: (signed ?? []).map((item) => item.signedUrl).filter(Boolean),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro no upload.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
`);

w("src/app/api/ads/[id]/route.ts", `import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";
import {
  demoGetAd,
  demoGetImages,
  demoUpdateAd,
} from "@/lib/dev/demo-store";
import {
  deleteAd,
  getAdById,
  getAdImages,
  markAdSold,
  updateAd,
  createSignedImageUrls,
} from "@/services/ads";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  if (auth.user.isDemo) {
    const ad = demoGetAd(id);
    if (!ad) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const images = demoGetImages(id);
    return NextResponse.json({ ad, images });
  }

  const ad = await getAdById(auth.user.id, id);
  if (!ad) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const images = await getAdImages(id);
  const urls = await createSignedImageUrls(images.map((i) => i.storage_path));
  return NextResponse.json({
    ad,
    images: images.map((img) => ({
      ...img,
      signed_url: urls[img.storage_path],
    })),
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  if (auth.user.isDemo) {
    if (body.action === "mark_sold") {
      const ad = demoUpdateAd(id, {
        status: "sold",
        sold_at: new Date().toISOString(),
        sale_price: (body.sale_price as number) ?? null,
        pricing_feedback: (body.pricing_feedback as "yes" | "somewhat" | "no") ?? null,
      });
      return NextResponse.json({ ad });
    }
    const ad = demoUpdateAd(id, body as never);
    return NextResponse.json({ ad });
  }

  if (body.action === "mark_sold") {
    const ad = await markAdSold(
      auth.user.id,
      id,
      body.sale_price as number | undefined,
      body.pricing_feedback as "yes" | "somewhat" | "no" | undefined,
    );
    return NextResponse.json({ ad });
  }

  const ad = await updateAd(auth.user.id, id, body);
  return NextResponse.json({ ad });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  const { id } = await context.params;

  if (auth.user.isDemo) {
    demoUpdateAd(id, { status: "draft" });
    return NextResponse.json({ ok: true });
  }

  await deleteAd(auth.user.id, id);
  return NextResponse.json({ ok: true });
}
`);

w("src/app/api/onboarding/route.ts", `import { NextResponse } from "next/server";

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
`);

w("src/app/app/anuncios/page.tsx", `import { redirect } from "next/navigation";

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
`);

w("src/app/app/anuncios/[id]/page.tsx", `import { notFound, redirect } from "next/navigation";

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
`);

w("src/app/app/configuracoes/page.tsx", `import { redirect } from "next/navigation";

import { SettingsClient } from "@/features/ads/SettingsClient";
import { getDemoProfile, getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { demoCredits } from "@/lib/dev/demo-store";
import { getCreditTransactions, getUserCredits } from "@/lib/credits/service";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export default async function ConfiguracoesPage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const credits = demoCredits();
    return (
      <SettingsClient
        profile={getDemoProfile(session)}
        credits={credits.balance}
        transactions={credits.transactions}
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const credits = await getUserCredits(user.id);
  const transactions = await getCreditTransactions(user.id, 10);

  const profileData: Profile = profile ?? {
    id: user.id,
    email: user.email ?? "",
    full_name: user.user_metadata?.full_name ?? null,
    onboarding_category: null,
    onboarding_completed: false,
    created_at: user.created_at,
    updated_at: user.created_at,
  };

  return (
    <SettingsClient
      profile={profileData}
      credits={credits}
      transactions={transactions}
    />
  );
}
`);

w("src/app/app/creditos/page.tsx", `import { redirect } from "next/navigation";

import { CreditsClient } from "@/features/credits/CreditsClient";
import { getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { demoCredits } from "@/lib/dev/demo-store";
import { getCreditTransactions, getUserCredits } from "@/lib/credits/service";
import { createClient } from "@/lib/supabase/server";

export default async function CreditosPage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const data = demoCredits();
    return (
      <CreditsClient credits={data.balance} transactions={data.transactions} />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const credits = await getUserCredits(user.id);
  const transactions = await getCreditTransactions(user.id, 30);

  return <CreditsClient credits={credits} transactions={transactions} />;
}
`);

// Patch SettingsClient logout
const settingsPath = path.join(root, "src/features/ads/SettingsClient.tsx");
let settings = fs.readFileSync(settingsPath, "utf8");
settings = settings.replace(
  /const handleLogout = async \\(\\) => \\{[\\s\\S]*?\\};/,
  `const handleLogout = async () => {
    try {
      if (process.env.NEXT_PUBLIC_DEMO_AUTH === "true") {
        await fetch("/api/auth/demo-logout", { method: "POST" });
      } else {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } catch {
      // ignore
    }
    router.push("/login");
    router.refresh();
  };`,
);
fs.writeFileSync(settingsPath, settings, "utf8");
console.log("patched SettingsClient logout");
