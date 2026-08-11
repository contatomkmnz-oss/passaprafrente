"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Plus, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { href: "/app", label: "Início", icon: Home, exact: true },
  { href: "/app/anuncios/novo", label: "Criar", icon: Plus, highlight: true },
  { href: "/app/anuncios", label: "Anúncios", icon: ShoppingBag },
  { href: "/app/configuracoes", label: "Conta", icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);

          if (item.highlight) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-0.5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-red-600/40">
                  <item.icon className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold text-primary">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1",
                active ? "text-primary" : "text-muted",
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
