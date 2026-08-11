import { NextResponse } from "next/server";

import {
  processKiwifyWebhook,
  type KiwifyWebhookPayload,
} from "@/services/kiwify";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as KiwifyWebhookPayload;
    const signature =
      request.headers.get("x-kiwify-signature") ??
      request.headers.get("authorization") ??
      undefined;

    const result = await processKiwifyWebhook(payload, signature);

    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Payload invalido." },
      { status: 400 },
    );
  }
}