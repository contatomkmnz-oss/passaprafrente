import { NextResponse } from "next/server";

import {
  DEMO_AUTH_COOKIE,
  createDemoSessionPayload,
  isDemoAuthEnabled,
  validateDemoCredentials,
} from "@/lib/auth/demo";
import { loginSchema } from "@/validations";

export async function POST(request: Request) {
  if (!isDemoAuthEnabled()) {
    return NextResponse.json(
      { error: "Login demo desabilitado." },
      { status: 403 },
    );
  }

  const body = (await request.json()) as { email?: string; password?: string };
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados invalidos." },
      { status: 400 },
    );
  }

  if (!validateDemoCredentials(parsed.data.email, parsed.data.password)) {
    return NextResponse.json(
      { error: "E-mail ou senha incorretos." },
      { status: 401 },
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_AUTH_COOKIE, createDemoSessionPayload(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
