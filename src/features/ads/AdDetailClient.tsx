"use client";

import * as React from "react";
import { CheckCircle2, Sparkles, Tag } from "lucide-react";
import { toast } from "sonner";

import { GeneratedContentCard } from "@/components/ads/GeneratedContentCard";
import { PlatformTabs } from "@/components/ads/PlatformTabs";
import { PriceRecommendationCard } from "@/components/ads/PriceRecommendationCard";
import { NegotiationAssistant } from "@/components/negotiation/NegotiationAssistant";
import { NegotiationResponseCard } from "@/components/negotiation/NegotiationResponseCard";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FEATURE_FLAGS } from "@/config/constants";
import { AD_MARKED_SOLD } from "@/lib/analytics";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Ad, AdImage, PricingFeedback } from "@/types";

interface AdDetailClientProps {
  ad: Ad;
  images: AdImage[];
}

const NEGOTIATION_LABELS: Record<string, string> = {
  lowest_price: "Menor preço",
  counter_offer: "Contra-proposta",
  accepts_trade: "Aceita troca",
  still_available: "Ainda disponível",
  any_defects: "Sobre defeitos",
};

function AdDetailClient({ ad: initialAd, images }: AdDetailClientProps) {
  const [ad, setAd] = React.useState(initialAd);
  const [title, setTitle] = React.useState(ad.generated_title ?? "");
  const [description, setDescription] = React.useState(
    ad.generated_description ?? "",
  );
  const [soldOpen, setSoldOpen] = React.useState(false);
  const [salePrice, setSalePrice] = React.useState(
    ad.suggested_listing_price?.toString() ?? "",
  );
  const [pricingFeedback, setPricingFeedback] =
    React.useState<PricingFeedback | null>(null);
  const [saving, setSaving] = React.useState(false);

  const saveField = async (fields: Partial<Ad>) => {
    try {
      const res = await fetch(`/api/ads/${ad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { ad: Ad };
      setAd(data.ad);
    } catch {
      toast.error("Não foi possível salvar.");
    }
  };

  const handleMarkSold = async () => {
    if (!salePrice) {
      toast.error("Informe o preço de venda.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/ads/${ad.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "sold",
          sale_price: Number(salePrice),
          pricing_feedback: pricingFeedback,
          sold_at: new Date().toISOString(),
        }),
      });

      if (!res.ok) throw new Error();
      const data = (await res.json()) as { ad: Ad };
      setAd(data.ad);
      setSoldOpen(false);
      track(AD_MARKED_SOLD, { adId: ad.id });
      toast.success("Anúncio marcado como vendido!");
    } catch {
      toast.error("Não foi possível marcar como vendido.");
    } finally {
      setSaving(false);
    }
  };

  const negotiationReplies = ad.negotiation_replies ?? {};

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {ad.product_name ?? "Anúncio"}
            </h1>
            {ad.status === "sold" && (
              <Badge variant="outline">Vendido</Badge>
            )}
          </div>
          {(ad.brand || ad.model) && (
            <p className="mt-1 text-sm text-muted">
              {[ad.brand, ad.model].filter(Boolean).join(" · ")}
            </p>
          )}
          {ad.city && (
            <p className="mt-0.5 text-xs text-muted-foreground">{ad.city}</p>
          )}
        </div>

        {ad.status !== "sold" && (
          <Button variant="outline" onClick={() => setSoldOpen(true)}>
            <CheckCircle2 className="h-4 w-4" />
            Marcar como vendido
          </Button>
        )}
      </div>

      {images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-secondary"
            >
              {img.signed_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img.signed_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      )}

      {!FEATURE_FLAGS.photoEnhancement && (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-secondary px-4 py-3 text-sm text-muted">
          <Sparkles className="h-4 w-4 shrink-0 text-muted-foreground" />
          Melhorar foto — em breve
        </div>
      )}

      {ad.suggested_listing_price != null &&
        ad.expected_sale_min != null &&
        ad.expected_sale_max != null &&
        ad.recommended_minimum != null && (
          <PriceRecommendationCard
            suggestedListingPrice={ad.suggested_listing_price}
            expectedSaleMin={ad.expected_sale_min}
            expectedSaleMax={ad.expected_sale_max}
            recommendedMinimum={ad.recommended_minimum}
            confidence={ad.pricing_confidence}
            reasoning={ad.pricing_reasoning}
          />
        )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-sm font-medium">Título do anúncio</Label>
          <CopyButton text={title} size="sm" variant="ghost" />
        </div>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => void saveField({ generated_title: title })}
        />
      </div>

      {ad.title_alternatives && ad.title_alternatives.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground/80">
            Títulos alternativos
          </p>
          <ul className="space-y-2">
            {ad.title_alternatives.map((alt) => (
              <li
                key={alt}
                className="flex items-center justify-between gap-2 rounded-xl bg-secondary px-3 py-2 text-sm"
              >
                <span className="text-foreground/80">{alt}</span>
                <CopyButton text={alt} size="sm" variant="ghost" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <GeneratedContentCard
        title={title}
        description={description}
        shortDescription={ad.short_description}
        sellingPoints={ad.selling_points}
        keyFeatures={ad.key_features}
        editable
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
      />

      {ad.olx_content && ad.marketplace_content && ad.whatsapp_content && (
        <PlatformTabs
          olxContent={ad.olx_content}
          marketplaceContent={ad.marketplace_content}
          whatsappContent={ad.whatsapp_content}
          whatsappStatusContent={ad.whatsapp_status_content}
        />
      )}

      {Object.keys(negotiationReplies).length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            Respostas prontas
          </h2>
          {Object.entries(negotiationReplies).map(([key, text]) => (
            <NegotiationResponseCard
              key={key}
              title={NEGOTIATION_LABELS[key] ?? key}
              text={text}
            />
          ))}
        </div>
      )}

      <NegotiationAssistant adId={ad.id} />

      {(ad.keywords?.length || ad.selling_tips?.length) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {ad.keywords && ad.keywords.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center gap-2">
                <Tag className="h-4 w-4 text-red-500" />
                <p className="text-sm font-medium text-foreground">Palavras-chave</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ad.keywords.map((kw) => (
                  <Badge key={kw} variant="secondary">
                    {kw}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {ad.selling_tips && ad.selling_tips.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="mb-2 text-sm font-medium text-foreground">
                Dicas de venda
              </p>
              <ul className="space-y-1">
                {ad.selling_tips.map((tip) => (
                  <li key={tip} className="text-sm text-muted">
                    · {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <Dialog open={soldOpen} onOpenChange={setSoldOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Marcar como vendido</DialogTitle>
            <DialogDescription>
              Registre o valor da venda para melhorar nossas sugestões futuras.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="sale_price">Preço de venda (R$)</Label>
              <Input
                id="sale_price"
                type="number"
                inputMode="numeric"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>O preço sugerido estava correto?</Label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { value: "yes", label: "Sim" },
                    { value: "somewhat", label: "Mais ou menos" },
                    { value: "no", label: "Não" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPricingFeedback(opt.value)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm font-medium",
                      pricingFeedback === opt.value
                        ? "border-red-600 bg-red-950 text-red-300"
                        : "border-border text-foreground/80",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSoldOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={() => void handleMarkSold()} disabled={saving}>
              Confirmar venda
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { AdDetailClient };
export type { AdDetailClientProps };
