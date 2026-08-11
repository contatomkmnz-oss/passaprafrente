"use client";

import { usePathname } from "next/navigation";
import { CreditBadge } from "@/components/CreditBadge";
import { Logo } from "@/components/Logo";
import { APP_NAME } from "@/config/constants";

type AppHeaderProps = {
  credits: number;
};

export function AppHeader({ credits }: AppHeaderProps) {
  const pathname = usePathname();

  const titles: Record<string, string> = {
    "/app": "Início",
    "/app/anuncios": "Meus anúncios",
    "/app/anuncios/novo": "Novo anúncio",
    "/app/creditos": "Créditos",
    "/app/configuracoes": "Configurações",
  };

  const title =
    Object.entries(titles).find(([path]) => pathname === path)?.[1] ??
    (pathname.startsWith("/app/anuncios/") ? "Anúncio" : APP_NAME);

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-black/90 px-4 backdrop-blur-md lg:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <Logo href="/app" variant="mark" className="h-8 w-8" />
        <h1 className="truncate text-sm font-semibold text-foreground">{title}</h1>
      </div>

      <CreditBadge credits={credits} />
    </header>
  );
}
