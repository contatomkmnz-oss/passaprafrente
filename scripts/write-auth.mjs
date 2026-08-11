import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, c, "utf8");
  console.log("wrote", rel);
};

w("src/middleware.ts", `import { type NextRequest, NextResponse } from "next/server";

import {
  DEMO_AUTH_COOKIE,
  isDemoAuthEnabled,
  parseDemoSession,
} from "@/lib/auth/demo";
import { isSupabaseConfigured } from "@/config/env";
import { updateSession } from "@/lib/supabase/middleware";

const AUTH_PATHS = new Set(["/login", "/register"]);

function isAppRoute(pathname: string): boolean {
  return pathname === "/app" || pathname.startsWith("/app/");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/webhooks/")) {
    return NextResponse.next();
  }

  let user = null as { id: string } | null;
  let response = NextResponse.next({ request });

  if (isSupabaseConfigured()) {
    const session = await updateSession(request);
    response = session.response;
    user = session.user;
  } else if (isDemoAuthEnabled()) {
    const demo = parseDemoSession(request.cookies.get(DEMO_AUTH_COOKIE)?.value);
    if (demo) user = { id: demo.id };
  }

  if (user && AUTH_PATHS.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/app";
    return NextResponse.redirect(url);
  }

  if (!user && isAppRoute(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    if (pathname !== "/app") {
      url.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
`);

w("src/app/app/page.tsx", `import { redirect } from "next/navigation";

import { DashboardClient } from "@/features/ads/DashboardClient";
import { getAppUser, getDemoDashboardData, getDemoSession } from "@/lib/auth/session";
import { getUserCredits } from "@/lib/credits/service";
import { isSupabaseConfigured } from "@/config/env";
import { createClient } from "@/lib/supabase/server";
import {
  createSignedImageUrls,
  getAdImages,
  getUserAds,
} from "@/services/ads";
import type { Profile } from "@/types";

export default async function AppHomePage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const data = getDemoDashboardData(session);
    return (
      <DashboardClient
        profile={data.profile}
        credits={data.credits}
        ads={data.ads}
        thumbnails={data.thumbnails}
      />
    );
  }

  const user = await getAppUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  let credits = 0;
  try {
    credits = await getUserCredits(user.id);
  } catch {
    credits = 0;
  }

  const ads = await getUserAds(user.id);
  const thumbnails: Record<string, string | null> = {};

  for (const ad of ads.slice(0, 5)) {
    const images = await getAdImages(ad.id);
    const first = images[0];
    if (first) {
      const urls = await createSignedImageUrls([first.storage_path]);
      thumbnails[ad.id] = urls[first.storage_path] ?? null;
    } else {
      thumbnails[ad.id] = null;
    }
  }

  const profileData: Profile = profile ?? {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    onboarding_category: null,
    onboarding_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <DashboardClient
      profile={profileData}
      credits={credits}
      ads={ads}
      thumbnails={thumbnails}
    />
  );
}
`);

w("src/app/(auth)/login/page.tsx", `"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loginSchema } from "@/validations";

const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO_AUTH === "true";
const DEMO_EMAIL = "maciel@passaprafrente.com";
const DEMO_PASSWORD = "passa123";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/app";

  const [email, setEmail] = useState(DEMO_ENABLED ? DEMO_EMAIL : "");
  const [password, setPassword] = useState(DEMO_ENABLED ? DEMO_PASSWORD : "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        toast.error(issue.message);
      }
      return;
    }

    setLoading(true);

    try {
      if (DEMO_ENABLED) {
        const res = await fetch("/api/auth/demo-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          toast.error(data.error ?? "Nao foi possivel entrar.");
          return;
        }
      } else {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error(
            error.message === "Invalid login credentials"
              ? "E-mail ou senha incorretos."
              : error.message,
          );
          return;
        }
      }

      toast.success("Login realizado.");
      router.push(redirectTo);
      router.refresh();
    } catch {
      toast.error("Nao foi possivel entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entrar</CardTitle>
        <CardDescription>
          Acesse sua conta para criar e gerenciar anuncios.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {DEMO_ENABLED && (
            <div className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-xs text-red-300">
              <p className="font-medium text-red-200">Conta demo pronta</p>
              <p className="mt-1">E-mail: {DEMO_EMAIL}</p>
              <p>Senha: {DEMO_PASSWORD}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="********"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              required
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>

          <Button type="button" variant="outline" className="w-full" disabled>
            Google — Em breve
          </Button>

          <p className="text-center text-sm text-muted">
            Nao tem conta?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-muted">Carregando...</div>}>
      <LoginForm />
    </Suspense>
  );
}
`);

// env.local
fs.writeFileSync(
  path.join(root, ".env.local"),
  `APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
AI_MOCK_MODE=true
DEV_MODE=true
DEMO_AUTH=true
NEXT_PUBLIC_DEMO_AUTH=true
`,
  "utf8",
);
console.log("env updated");
