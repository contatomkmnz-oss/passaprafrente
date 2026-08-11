import { generatedListingSchema } from "@/validations";
import type {
  GeneratedListing,
  PricingAnalysis,
  ProductDetection,
} from "@/types";
import { createAIProvider, isAIMockMode } from "./provider";
import { GENERATE_LISTING_SYSTEM_PROMPT } from "./prompts/generateListing";
import {
  getMockGeneratedListing,
  parseAIJsonResponse,
  type MockListingInput,
} from "./mock";

export interface GenerateListingInput {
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
  pricing: PricingAnalysis;
}

function buildListingContext(input: GenerateListingInput): string {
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
      uncertainties: input.detection.uncertainties,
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
    pricing: input.pricing,
  });
}

function toMockListingInput(input: GenerateListingInput): MockListingInput {
  return {
    product_name: input.detection.product_name,
    brand: input.detection.brand,
    model: input.detection.model,
    condition: input.condition,
    city: input.city,
    suggested_listing_price: input.pricing.suggested_listing_price,
    recommended_minimum: input.pricing.recommended_minimum,
    accepts_negotiation: input.accepts_negotiation,
    accepts_trade: input.accepts_trade,
    has_defects: input.has_defects,
    defects: input.defects,
    accessories: input.accessories,
  };
}

export async function generateListingContent(
  input: GenerateListingInput,
): Promise<GeneratedListing> {
  if (isAIMockMode()) {
    return getMockGeneratedListing(toMockListingInput(input));
  }

  const provider = createAIProvider();
  const context = buildListingContext(input);

  const response = await provider.complete({
    messages: [
      { role: "system", content: GENERATE_LISTING_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Gere o conteúdo completo do anúncio baseado nestes dados:\n${context}`,
      },
    ],
    responseFormat: "json",
    temperature: 0.5,
    maxTokens: 3000,
  });

  const parsed = parseAIJsonResponse(response, generatedListingSchema);
  if (!parsed) {
    return getMockGeneratedListing(toMockListingInput(input));
  }

  return parsed;
}
