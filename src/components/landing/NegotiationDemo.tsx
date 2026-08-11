import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NegotiationDemo() {
  return (
    <section className="relative py-14 sm:py-16">
      <div className="brush-slash absolute right-0 top-10 h-40 w-2/3" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Negociação
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            O comprador chamou? A IA responde.
          </h2>
          <p className="mt-3 text-lg text-neutral-400">
            Negocie sem ficar travado pensando no que falar — e sem vender
            barato demais.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#0f0f0f] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Conversas reais
            </p>

            <div className="mt-5 space-y-4">
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-neutral-900 px-4 py-3 text-sm text-neutral-200">
                Faz R$ 2.000?
              </div>
              <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-red-950/70 px-4 py-3 text-sm text-red-100 ring-1 ring-red-600/30">
                Consigo chegar em R$ 2.200. Está em ótimo estado e acompanha dois
                controles originais.
              </div>

              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-neutral-900 px-4 py-3 text-sm text-neutral-200">
                Qual o menor preço?
              </div>
              <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-red-950/70 px-4 py-3 text-sm text-red-100 ring-1 ring-red-600/30">
                O menor valor que consigo fazer é R$ 2.200 à vista.
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#0f0f0f] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
              Não sabe se a proposta vale a pena?
            </p>
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <p className="text-xs text-neutral-500">Comprador</p>
                <p className="mt-1 text-sm text-white">Faço R$ 2.000 hoje.</p>
              </div>
              <div className="rounded-2xl border border-red-600/30 bg-red-950/30 p-4">
                <p className="text-xs text-red-400">Passa Pra Frente</p>
                <p className="mt-1 text-sm text-white">
                  Está abaixo da faixa recomendada. Tente R$ 2.200.
                </p>
              </div>
              <div className="rounded-2xl bg-[#e60000] p-4 text-sm text-white">
                <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
                  Resposta pronta
                </p>
                <p className="mt-2">
                  Consigo fazer R$ 2.200 à vista. Está em ótimo estado e acompanha
                  dois controles.
                </p>
              </div>
            </div>

            <Button className="mt-6 w-full sm:w-auto" asChild>
              <Link href="/register">
                Negocie sem ficar pensando
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
