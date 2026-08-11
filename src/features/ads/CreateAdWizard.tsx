"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Save } from "lucide-react";
import { toast } from "sonner";

import { ImageUploader } from "@/components/ads/ImageUploader";
import { UploadSidePanel } from "@/components/ads/UploadSidePanel";
import { WizardStepper } from "@/components/ads/WizardStepper";
import { LoadingAnalysis } from "@/components/ads/LoadingAnalysis";
import { ProductDetectionCard } from "@/components/ads/ProductDetectionCard";
import { UpgradeModal } from "@/components/credits/UpgradeModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PRODUCT_CONDITIONS,
  USAGE_TIMES,
} from "@/config/constants";
import {
  AD_DRAFT_CREATED,
  AD_GENERATED,
  AD_IMAGES_UPLOADED,
  UPGRADE_MODAL_OPENED,
} from "@/lib/analytics";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { AdDetailsInput } from "@/validations";
import type { PricingAnalysis, ProductDetection } from "@/types";

type WizardStep = 0 | 1 | 2 | 3 | 4;

interface ChipGroupProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | "";
  onChange: (value: T) => void;
}

function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              value === option.value
                ? "border-red-600 bg-red-950 text-red-300"
                : "border-border bg-card text-foreground/80 hover:border-border",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CreateAdWizard() {
  const router = useRouter();
  const [step, setStep] = React.useState<WizardStep>(0);
  const [adId, setAdId] = React.useState<string | null>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  const [detection, setDetection] = React.useState<ProductDetection | null>(
    null,
  );
  const [pricing, setPricing] = React.useState<PricingAnalysis | null>(null);
  const [loadingStep, setLoadingStep] = React.useState(0);
  const [upgradeOpen, setUpgradeOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const [details, setDetails] = React.useState<Partial<AdDetailsInput>>({
    condition: "",
    usage_time: "",
    has_defects: false,
    defects: "",
    accessories: "",
    city: "",
    accepts_negotiation: true,
    accepts_trade: false,
    desired_price: null,
    product_name: "",
    brand: "",
    model: "",
  });

  React.useEffect(() => {
    let cancelled = false;

    async function createDraft() {
      try {
        const res = await fetch("/api/ads", { method: "POST" });
        if (!res.ok) throw new Error("Falha ao criar rascunho.");
        const data = (await res.json()) as { ad: { id: string } };
        if (!cancelled) {
          setAdId(data.ad.id);
          track(AD_DRAFT_CREATED, { adId: data.ad.id });
        }
      } catch {
        toast.error("Não foi possível iniciar o anúncio.");
      }
    }

    void createDraft();
    return () => {
      cancelled = true;
    };
  }, []);

  const uploadAndAnalyze = async () => {
    if (!adId || files.length === 0) return;

    setStep(1);
    setLoadingStep(0);
    setBusy(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append("file", files[i]);
        formData.append("position", String(i));

        const uploadRes = await fetch(`/api/ads/${adId}/upload`, {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) {
          throw new Error("Falha ao enviar fotos.");
        }
      }

      track(AD_IMAGES_UPLOADED, { adId, count: files.length });
      setLoadingStep(1);

      const analyzeRes = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adId }),
      });

      if (!analyzeRes.ok) {
        const data = await analyzeRes.json().catch(() => ({}));
        throw new Error(data.error ?? "Falha na análise.");
      }

      setLoadingStep(2);
      const analyzeData = (await analyzeRes.json()) as {
        detection: ProductDetection;
        pricing?: PricingAnalysis;
      };

      setDetection(analyzeData.detection);
      setPricing(analyzeData.pricing ?? null);
      setDetails((prev) => ({
        ...prev,
        product_name: analyzeData.detection.product_name,
        brand: analyzeData.detection.brand,
        model: analyzeData.detection.model,
        category: analyzeData.detection.category,
        color: analyzeData.detection.color,
        accessories: analyzeData.detection.visible_accessories.join(", "),
        has_defects: false,
      }));

      setLoadingStep(3);
      await new Promise((r) => setTimeout(r, 600));
      setStep(2);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao processar fotos.",
      );
      setStep(0);
    } finally {
      setBusy(false);
    }
  };

  const handleProductConfirm = (
    data: Pick<ProductDetection, "product_name" | "brand" | "model">,
  ) => {
    setDetails((prev) => ({ ...prev, ...data }));
    setStep(3);
  };

  const generateAd = async () => {
    if (!adId || !details.product_name || !details.condition || !details.usage_time || !details.city) {
      toast.error("Preencha os campos obrigatórios.");
      return;
    }

    setStep(4);
    setLoadingStep(0);
    setBusy(true);

    try {
      const payload: AdDetailsInput = {
        product_name: details.product_name,
        brand: details.brand,
        model: details.model,
        category: details.category,
        color: details.color,
        condition: details.condition,
        usage_time: details.usage_time,
        has_defects: details.has_defects ?? false,
        defects: details.defects,
        accessories: details.accessories,
        city: details.city,
        accepts_negotiation: details.accepts_negotiation ?? true,
        accepts_trade: details.accepts_trade ?? false,
        desired_price: details.desired_price ?? null,
      };

      setLoadingStep(1);

      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adId, details: payload }),
      });

      if (res.status === 402) {
        track(UPGRADE_MODAL_OPENED, { adId });
        setUpgradeOpen(true);
        setStep(3);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Falha ao gerar anúncio.");
      }

      setLoadingStep(2);
      await new Promise((r) => setTimeout(r, 500));
      setLoadingStep(3);
      await new Promise((r) => setTimeout(r, 400));

      track(AD_GENERATED, { adId });
      router.push(`/app/anuncios/${adId}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao gerar anúncio.",
      );
      setStep(3);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={cn(step === 0 ? "space-y-6" : "mx-auto max-w-lg space-y-6")}>
      {step === 0 && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                Novo anúncio
              </h1>
              <p className="mt-1 text-sm text-neutral-400">
                Envie fotos para identificar seu produto e gerar preço e anúncio automaticamente.
              </p>
            </div>

            <WizardStepper current={1} />

            <ImageUploader
              files={files}
              onChange={setFiles}
              disabled={busy || !adId}
            />

            <div className="flex flex-col-reverse gap-3 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="outline"
                className="border-white/15 bg-transparent text-neutral-300 hover:bg-white/5"
                disabled={!adId || busy}
                onClick={() => toast.success("Rascunho salvo.")}
              >
                <Save className="h-4 w-4" />
                Salvar rascunho
              </Button>

              <div className="sm:text-right">
                <Button
                  size="lg"
                  disabled={files.length === 0 || busy || !adId}
                  onClick={() => void uploadAndAnalyze()}
                >
                  Continuar
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <p className="mt-1.5 text-xs text-neutral-500">
                  Próximo passo: identificar o produto
                </p>
              </div>
            </div>
          </div>

          <UploadSidePanel />
        </div>
      )}

      {step === 1 && (
        <LoadingAnalysis step={loadingStep} autoAdvance={false} />
      )}

      {step === 2 && detection && (
        <>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Confirme o produto
            </h1>
            <p className="mt-1 text-sm text-muted">
              Verifique se identificamos corretamente
            </p>
          </div>

          <ProductDetectionCard
            detection={detection}
            onConfirm={handleProductConfirm}
          />

          {pricing && (
            <p className="text-center text-xs text-muted">
              Preço estimado: sugestão será refinada nas próximas etapas
            </p>
          )}
        </>
      )}

      {step === 3 && (
        <>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Detalhes complementares
            </h1>
            <p className="mt-1 text-sm text-muted">
              Responda rapidamente para melhorar o anúncio
            </p>
          </div>

          <div className="space-y-5">
            <ChipGroup
              label="Condição"
              options={PRODUCT_CONDITIONS}
              value={details.condition ?? ""}
              onChange={(v) => setDetails((p) => ({ ...p, condition: v }))}
            />

            <ChipGroup
              label="Tempo de uso"
              options={USAGE_TIMES}
              value={details.usage_time ?? ""}
              onChange={(v) => setDetails((p) => ({ ...p, usage_time: v }))}
            />

            <div className="space-y-2">
              <Label>Tem defeitos?</Label>
              <div className="flex gap-2">
                {[
                  { value: false, label: "Não" },
                  { value: true, label: "Sim" },
                ].map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() =>
                      setDetails((p) => ({ ...p, has_defects: opt.value }))
                    }
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm font-medium",
                      details.has_defects === opt.value
                        ? "border-red-600 bg-red-950 text-red-300"
                        : "border-border text-foreground/80",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {details.has_defects && (
              <div className="space-y-1.5">
                <Label htmlFor="defects">Descreva os defeitos</Label>
                <Textarea
                  id="defects"
                  value={details.defects ?? ""}
                  onChange={(e) =>
                    setDetails((p) => ({ ...p, defects: e.target.value }))
                  }
                  rows={3}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="accessories">Acessórios inclusos</Label>
              <Input
                id="accessories"
                placeholder="Ex: carregador, caixa, manual"
                value={details.accessories ?? ""}
                onChange={(e) =>
                  setDetails((p) => ({ ...p, accessories: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                placeholder="Ex: São Paulo"
                value={details.city ?? ""}
                onChange={(e) =>
                  setDetails((p) => ({ ...p, city: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Aceita negociação?</Label>
              <div className="flex gap-2">
                {[
                  { value: true, label: "Sim" },
                  { value: false, label: "Não" },
                ].map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() =>
                      setDetails((p) => ({
                        ...p,
                        accepts_negotiation: opt.value,
                      }))
                    }
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm font-medium",
                      details.accepts_negotiation === opt.value
                        ? "border-red-600 bg-red-950 text-red-300"
                        : "border-border text-foreground/80",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Aceita troca?</Label>
              <div className="flex gap-2">
                {[
                  { value: true, label: "Sim" },
                  { value: false, label: "Não" },
                ].map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() =>
                      setDetails((p) => ({ ...p, accepts_trade: opt.value }))
                    }
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm font-medium",
                      details.accepts_trade === opt.value
                        ? "border-red-600 bg-red-950 text-red-300"
                        : "border-border text-foreground/80",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desired_price">
                Preço desejado (opcional)
              </Label>
              <Input
                id="desired_price"
                type="number"
                inputMode="numeric"
                placeholder="Ex: 2500"
                value={details.desired_price ?? ""}
                onChange={(e) =>
                  setDetails((p) => ({
                    ...p,
                    desired_price: e.target.value
                      ? Number(e.target.value)
                      : null,
                  }))
                }
              />
            </div>
          </div>

          <Button
            className="w-full"
            size="lg"
            disabled={busy}
            onClick={() => void generateAd()}
          >
            Gerar anúncio
            <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      )}

      {step === 4 && (
        <LoadingAnalysis step={loadingStep} autoAdvance={false} />
      )}

      <UpgradeModal open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}

export { CreateAdWizard };
