import { NextResponse } from "next/server";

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
        const dataUrl = `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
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
      const storagePath = `${auth.user.id}/${id}/${Date.now()}-${i}.${ext}`;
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
