"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { MarketingFooter } from "@/components/layout/MarketingFooter";
import { MarketingHeader } from "@/components/layout/MarketingHeader";
import { Button } from "@/components/ui/button";
import { PLANS } from "@/config/plans";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils/cn";

export default function PrecosPage() {
  function handleCheckout(plan: (typeof PLANS)[number]) {
    trackEvent("checkout_clicked", {
      planId: plan.id,
      planName: plan.name,
      priceCents: plan.priceCents,
    });
    window.open(plan.kiwifyCheckoutUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex min-h-full flex-col">
      <MarketingHeader />

      <main className="flex-1">
        <section className="border-b border-border bg-card py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Planos simples, sem surpresa
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
              Pague só quando precisar. Cada crédito gera um anúncio completo com
              preço sugerido e textos para todas as plataformas.
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-24">
          <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:px-6 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-card p-6",
                  plan.highlighted
                    ? "border-primary shadow-lg shadow-red-600/20"
                    : "border-border",
                )}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground">
                    Mais popular
                  </span>
                )}

                <div>
                  <h2 className="text-lg font-semibold text-foreground">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted">{plan.description}</p>
                </div>

                <div className="mt-6">
                  <span className="text-4xl font-bold tracking-tight text-foreground">
                    {plan.priceLabel}
                  </span>
                  <span className="ml-1 text-sm text-muted">
                    · {plan.credits} créditos
                  </span>
                </div>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  className="mt-8 w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                  onClick={() => handleCheckout(plan)}
                >
                  Comprar acesso
                </Button>
              </div>
            ))}
          </div>

          <p className="mx-auto mt-10 max-w-lg px-4 text-center text-sm text-muted">
            Pagamento seguro via Kiwify. Acesso liberado automaticamente após a
            confirmação.
          </p>

          <div className="mt-8 text-center">
            <Button variant="ghost" asChild>
              <Link href="/register">Ou comece com 1 anúncio grátis</Link>
            </Button>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
