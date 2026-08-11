import { NextResponse } from "next/server";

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
