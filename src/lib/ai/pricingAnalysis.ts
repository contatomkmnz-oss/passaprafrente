import { pricingAnalysisSchema } from "@/validations";
import type { MarketPriceResult, PricingAnalysis, ProductDetection } from "@/types";
import { createAIProvider, isAIMockMode } from "./provider";
import { PRICING_SYSTEM_PROMPT } from "./prompts/pricing";
import {
  getMockPricingAnalysis,
  parseAIJsonResponse,
  type MockPricingInput,
} from "./mock";

export interface PricingAnalysisInput {
  detection: ProductDetection;
  condition: string;
  usage_time: string;
  has_defects: boolean;
  defects?: string;
  accessories?: string;
  city: string;
  accepts_negotiation: boolean;
  accepts_trade: boolean;
  desired_price?: number | null;
  market_prices?: MarketPriceResult[];
}

function buildPricingContext(input: PricingAnalysisInput): string {
  return JSON.stringify({
    product: {
      category: input.detection.category,
      product_name: input.detection.product_name,
      brand: input.detection.brand,
      model: input.detection.model,
      color: input.detection.color,
      visible_condition: input.detection.visible_condition,
      visible_accessories: input.detection.visible_accessories,
      visible_features: input.detection.visible_features,
    },
    seller_details: {
      condition: input.condition,
      usage_time: input.usage_time,
      has_defects: input.has_defects,
      defects: input.defects ?? null,
      accessories: input.accessories ?? null,
      city: input.city,
      accepts_negotiation: input.accepts_negotiation,
      accepts_trade: input.accepts_trade,
      desired_price: input.desired_price ?? null,
    },
    market_references: input.market_prices ?? [],
  });
}

function toMockPricingInput(input: PricingAnalysisInput): MockPricingInput {
  return {
    desired_price: input.desired_price,
    condition: input.condition,
  };
}

export async function analyzePricing(
  input: PricingAnalysisInput,
): Promise<PricingAnalysis> {
  if (isAIMockMode()) {
    return getMockPricingAnalysis(toMockPricingInput(input));
  }

  const provider = createAIProvider();
  const context = buildPricingContext(input);

  const response = await provider.complete({
    messages: [
      { role: "system", content: PRICING_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Analise a precificação para este produto:\n${context}`,
      },
    ],
    responseFormat: "json",
    temperature: 0.3,
    maxTokens: 1200,
  });

  const parsed = parseAIJsonResponse(response, pricingAnalysisSchema);
  if (!parsed) {
    return getMockPricingAnalysis(toMockPricingInput(input));
  }

  return parsed;
}

export const pricingAnalysisService = {
  analyze: analyzePricing,
};
