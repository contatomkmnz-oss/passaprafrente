import Link from "next/link";
import { Logo } from "@/components/Logo";
import { APP_NAME } from "@/config/constants";

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/5 bg-black">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo href="/" variant="brand" className="opacity-95" />
          <p className="mt-2 text-sm text-neutral-500">
            Tem algo parado aí? Passa pra frente.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-400">
          <Link href="/precos" className="transition-colors hover:text-white">
            Preços
          </Link>
          <Link href="/login" className="transition-colors hover:text-white">
            Entrar
          </Link>
          <Link href="/register" className="transition-colors hover:text-white">
            Criar conta
          </Link>
        </nav>

        <p className="text-xs text-neutral-600">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
