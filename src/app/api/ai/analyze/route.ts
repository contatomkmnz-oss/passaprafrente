import { NextResponse } from "next/server";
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
