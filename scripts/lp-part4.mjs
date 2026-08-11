import fs from "fs";
import path from "path";
const root = "C:/Users/Maciel/Projects/vende-facil";
const w = (rel, c) => {
  fs.writeFileSync(path.join(root, rel), c, "utf8");
  console.log("wrote", rel);
};

w("src/app/(marketing)/page.tsx", `import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { FinalCta } from "@/components/landing/FinalCta";
import { FlowStrip } from "@/components/landing/FlowStrip";
import { HeroMockup } from "@/components/landing/HeroMockup";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { NegotiationDemo } from "@/components/landing/NegotiationDemo";
import { PlatformPreviews } from "@/components/landing/PlatformPreviews";
import { PriceExamples } from "@/components/landing/PriceExamples";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="brush-slash absolute -left-20 top-24 h-36 w-[55%]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(230,0,0,0.12),_transparent_55%)]" />

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-600/40 bg-red-950/40 px-3 py-1 text-xs font-medium text-red-300">
                <Zap className="h-3 w-3 text-red-500" />
                IA para quem quer passar pra frente
              </p>

              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
                Tirou a foto.
                <br />
                <span className="text-neutral-300">A gente faz o resto.</span>
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-400">
                Descubra quanto seu produto vale, receba um anúncio pronto e
                negocie com respostas feitas pela IA.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Passar pra frente
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/register">Ver quanto vale</Link>
                </Button>
              </div>

              <p className="mt-4 text-sm text-neutral-500">
                Sua primeira análise é grátis. Sem cartão.
              </p>
            </div>

            <HeroMockup />
          </div>
        </div>
      </section>

      <FlowStrip />
      <PriceExamples />
      <HowItWorks />
      <BeforeAfter />
      <NegotiationDemo />
      <PlatformPreviews />
      <FinalCta />
    </>
  );
}
`);

w("next.config.ts", `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
`);

// Update footer to use brand logo
w("src/components/layout/MarketingFooter.tsx", `import Link from "next/link";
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
`);

// Remove unused ResultPreview if still imported nowhere - leave file ok
console.log("landing assembled");
