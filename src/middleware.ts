import { type NextRequest, NextResponse } from "next/server";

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
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
