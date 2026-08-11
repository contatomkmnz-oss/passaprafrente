"use client";

import { HelpCircle, TrendingUp } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, formatCurrency } from "@/lib/utils";
import type { PricingConfidence } from "@/types";

interface PriceRecommendationCardProps {
  suggestedListingPrice: number;
  expectedSaleMin: number;
  expectedSaleMax: number;
  recommendedMinimum: number;
  confidence?: PricingConfidence | null;
  reasoning?: string | null;
  className?: string;
}

const confidenceLabels: Record<PricingConfidence, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

function PriceRecommendationCard({
  suggestedListingPrice,
  expectedSaleMin,
  expectedSaleMax,
  recommendedMinimum,
  confidence,
  reasoning,
  className,
}: PriceRecommendationCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="bg-gradient-to-br from-red-950 to-card pb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-red-500" />
          <CardTitle className="text-base">Quanto cobrar</CardTitle>
        </div>
        <CardDescription>
          Sugestão baseada no produto, condição e mercado
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="text-center">
          <p className="text-sm text-muted">Preço sugerido para anunciar</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-red-400">
            {formatCurrency(suggestedListingPrice)}
          </p>
          {confidence && (
            <p className="mt-1 text-xs text-muted">
              Confiança: {confidenceLabels[confidence]}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-secondary p-3 text-center">
            <p className="text-xs text-muted">Faixa esperada</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatCurrency(expectedSaleMin)} – {formatCurrency(expectedSaleMax)}
            </p>
          </div>
          <div className="rounded-xl bg-secondary p-3 text-center">
            <p className="text-xs text-muted">Mínimo recomendado</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatCurrency(recommendedMinimum)}
            </p>
          </div>
        </div>

        {reasoning && (
          <p className="text-sm leading-relaxed text-muted">{reasoning}</p>
        )}

        <div className="flex items-start gap-2 rounded-xl bg-amber-50/80 p-3 ring-1 ring-amber-100">
          <p className="flex-1 text-xs text-amber-800">
            Valores são estimativas. O preço final depende da demanda, negociação
            e urgência da venda.
          </p>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="shrink-0 text-amber-600"
                  aria-label="Mais informações"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>
                  Analisamos produtos similares e a condição informada. Ajuste o
                  preço conforme sua prioridade: vender rápido ou maximizar valor.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  );
}

export { PriceRecommendationCard };
export type { PriceRecommendationCardProps };
