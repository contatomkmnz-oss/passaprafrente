import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

w("src/components/layout/AppShell.tsx", `"use client";

import { AppHeader } from "@/components/layout/AppHeader";
import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { cn } from "@/lib/utils/cn";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/app";

  return (
    <div className="flex min-h-full bg-[#050505]">
      <DesktopSidebar />

      <div className="flex min-h-full min-w-0 flex-1 flex-col">
        <AppHeader />

        <main className="flex-1 pb-20 lg:pb-0">
          <div
            className={cn(
              "mx-auto px-4 py-5 sm:px-6 lg:py-6",
              isHome ? "max-w-[1400px]" : "max-w-5xl",
            )}
          >
            {children}
          </div>
        </main>

        <MobileBottomNav />
      </div>
    </div>
  );
}
`);

w("src/components/layout/DesktopSidebar.tsx", `"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coins,
  Home,
  PlusCircle,
  Settings,
  ShoppingBag,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/app", label: "Início", icon: Home, exact: true },
  { href: "/app/anuncios/novo", label: "Novo anúncio", icon: PlusCircle },
  { href: "/app/anuncios", label: "Meus anúncios", icon: ShoppingBag },
  { href: "/app/creditos", label: "Créditos", icon: Coins },
  { href: "/app/configuracoes", label: "Configurações", icon: Settings },
];

export function DesktopSidebar() {
  const pathname = usePathname();
  const [credits, setCredits] = React.useState<number | null>(null);
  const [profile, setProfile] = React.useState<{
    name: string;
    email: string;
  } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [creditsRes, meRes] = await Promise.all([
          fetch("/api/credits"),
          fetch("/api/me"),
        ]);
        if (creditsRes.ok) {
          const data = (await creditsRes.json()) as { balance?: number };
          if (!cancelled && typeof data.balance === "number") {
            setCredits(data.balance);
          }
        }
        if (meRes.ok) {
          const data = (await meRes.json()) as {
            full_name?: string | null;
            email?: string;
          };
          if (!cancelled) {
            setProfile({
              name: data.full_name?.split(" ")[0] ?? "Você",
              email: data.email ?? "",
            });
          }
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(\`\${href}/\`);
  }

  const initial = (profile?.name ?? "M").charAt(0).toUpperCase();

  return (
    <aside className="hidden w-[260px] shrink-0 flex-col border-r border-white/5 bg-[#0a0a0a] lg:flex">
      <div className="flex h-16 items-center px-5">
        <Logo href="/app" variant="brand" />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#e60000] text-white shadow-lg shadow-red-950/40"
                  : "text-neutral-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/5 p-4">
        <Link
          href="/app/creditos"
          className="block rounded-2xl border border-white/10 bg-[#111] p-3 transition-colors hover:border-red-600/40"
        >
          <p className="text-sm font-semibold text-white">
            {credits ?? "—"} anúncios disponíveis
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            Plano ativo · renovação em 30 dias
          </p>
        </Link>

        <Link
          href="/app/configuracoes"
          className="flex items-center gap-3 rounded-2xl p-1.5 transition-colors hover:bg-white/5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e60000] text-sm font-bold text-white">
            {initial}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-white">
              {profile?.name ?? "Conta"}
            </span>
            <span className="block truncate text-[11px] text-neutral-500">
              {profile?.email || "carregando..."}
            </span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
`);

w("src/app/api/me/route.ts", `import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";

export async function GET() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  return NextResponse.json({
    id: auth.user.id,
    email: auth.user.email,
    full_name: auth.user.full_name,
    isDemo: auth.user.isDemo,
  });
}
`);

console.log("shell + sidebar + me api done");
