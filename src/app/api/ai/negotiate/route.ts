import { NextResponse } from "next/server";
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

    const suggestion = await generateNegotiationReplies(
      parsed.buyerMessage,
      {
        listing_price: Number(ad.suggested_listing_price ?? 0),
        recommended_minimum: Number(ad.recommended_minimum ?? 0),
        desired_price: ad.desired_price,
      },
      {
        product_name: ad.product_name ?? "produto",
        accepts_negotiation: ad.accepts_negotiation ?? undefined,
        accepts_trade: ad.accepts_trade ?? undefined,
        has_defects: ad.has_defects ?? undefined,
        defects: ad.defects ?? undefined,
      },
    );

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
