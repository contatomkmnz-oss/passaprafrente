import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-black/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href="/" variant="brand" priority />

        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/precos"
            className="hidden text-sm font-medium text-neutral-400 transition-colors hover:text-white sm:inline"
          >
            Preços
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Entrar</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/register">Passar pra frente</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
