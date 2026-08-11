import { NextResponse } from "next/server";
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
      `ad-generate-${adId}`,
      "Geracao de anuncio",
    );
    if (!creditResult.success) {
      return NextResponse.json({ error: "insufficient_credits" }, { status: 402 });
    }

    const detection = buildDetectionFromAd(ad, details);
    const pricing = await analyzePricing({
      detection,
      condition: details.condition,
      usage_time: details.usage_time,
      has_defects: details.has_defects,
      defects: details.defects,
      accessories: details.accessories,
      city: details.city,
      accepts_negotiation: details.accepts_negotiation,
      accepts_trade: details.accepts_trade,
      desired_price: details.desired_price,
    });
    const listing = await generateListingContent({
      detection,
      condition: details.condition,
      usage_time: details.usage_time,
      has_defects: details.has_defects,
      defects: details.defects,
      accessories: details.accessories,
      city: details.city,
      accepts_negotiation: details.accepts_negotiation,
      accepts_trade: details.accepts_trade,
      desired_price: details.desired_price,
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
