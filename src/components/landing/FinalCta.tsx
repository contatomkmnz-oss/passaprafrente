import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0c0c0c] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div className="brush-slash brush-slash-strong absolute -left-10 top-8 h-28 w-[70%]" />
          <div className="brush-slash absolute -right-16 bottom-6 h-24 w-[55%]" />

          <div className="relative">
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Tem alguma coisa parada aí?
              <br />
              <span className="text-red-500">Passa pra frente.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-neutral-400">
              Tire uma foto e descubra quanto vale em segundos. Receba anúncio
              pronto e respostas para negociar.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/register">
                  Analisar meu produto grátis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/precos">Ver planos</Link>
              </Button>
            </div>

            <p className="mt-4 text-sm text-neutral-500">
              Primeiro anúncio grátis · Sem cartão
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
