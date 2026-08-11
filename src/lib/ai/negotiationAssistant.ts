import { negotiationSuggestionSchema } from "@/validations";
import type { NegotiationSuggestion } from "@/types";
import { createAIProvider, isAIMockMode } from "./provider";
import { NEGOTIATION_SYSTEM_PROMPT } from "./prompts/negotiation";
import {
  getMockNegotiationSuggestion,
  parseAIJsonResponse,
  type NegotiationPrices,
} from "./mock";

export interface NegotiationContext {
  buyer_message: string;
  listing_price: number;
  recommended_minimum: number;
  desired_price?: number | null;
  product_name?: string;
  accepts_negotiation?: boolean;
  accepts_trade?: boolean;
  has_defects?: boolean;
  defects?: string;
}

function buildNegotiationContext(context: NegotiationContext): string {
  return JSON.stringify({
    buyer_message: context.buyer_message,
    prices: {
      listing_price: context.listing_price,
      recommended_minimum: context.recommended_minimum,
      desired_price: context.desired_price ?? null,
    },
    product: {
      product_name: context.product_name ?? null,
      accepts_negotiation: context.accepts_negotiation ?? true,
      accepts_trade: context.accepts_trade ?? false,
      has_defects: context.has_defects ?? false,
      defects: context.defects ?? null,
    },
  });
}

export async function generateNegotiationReplies(
  buyerMessage: string,
  prices: NegotiationPrices,
  context?: Omit<NegotiationContext, "buyer_message" | "listing_price" | "recommended_minimum">,
): Promise<NegotiationSuggestion> {
  if (isAIMockMode()) {
    return getMockNegotiationSuggestion(buyerMessage, prices);
  }

  const fullContext: NegotiationContext = {
    buyer_message: buyerMessage,
    listing_price: prices.listing_price,
    recommended_minimum: prices.recommended_minimum,
    desired_price: prices.desired_price,
    ...context,
  };

  const provider = createAIProvider();

  const response = await provider.complete({
    messages: [
      { role: "system", content: NEGOTIATION_SYSTEM_PROMPT },
      {
        role: "user",
        content: `Sugira respostas de negociação para este contexto:\n${buildNegotiationContext(fullContext)}`,
      },
    ],
    responseFormat: "json",
    temperature: 0.4,
    maxTokens: 800,
  });

  const parsed = parseAIJsonResponse(response, negotiationSuggestionSchema);
  if (!parsed) {
    return getMockNegotiationSuggestion(buyerMessage, prices);
  }

  return parsed;
}
