import { NextResponse } from "next/server";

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
