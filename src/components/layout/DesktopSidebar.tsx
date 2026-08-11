"use client";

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

type DesktopSidebarProps = {
  credits: number;
  profile: {
    name: string;
    email: string;
  };
};

export function DesktopSidebar({ credits, profile }: DesktopSidebarProps) {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    if (href === "/app/anuncios") {
      return (
        pathname === "/app/anuncios" ||
        (pathname.startsWith("/app/anuncios/") &&
          !pathname.startsWith("/app/anuncios/novo"))
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const initial = (profile.name || "M").charAt(0).toUpperCase();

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
            {credits} anúncios disponíveis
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
              {profile.name}
            </span>
            <span className="block truncate text-[11px] text-neutral-500">
              {profile.email}
            </span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
