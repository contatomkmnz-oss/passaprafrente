export { createAIProvider, isAIMockMode, OpenAICompatibleProvider } from "./provider";
export type {
  AICompletionOptions,
  AIProvider,
  ChatMessage,
  MarketPriceProvider,
} from "./types";

export { PRODUCT_VISION_SYSTEM_PROMPT } from "./prompts/productVision";
export { GENERATE_LISTING_SYSTEM_PROMPT } from "./prompts/generateListing";
export { NEGOTIATION_SYSTEM_PROMPT } from "./prompts/negotiation";
export { PRICING_SYSTEM_PROMPT } from "./prompts/pricing";

export {
  getMockProductDetection,
  getMockPricingAnalysis,
  getMockGeneratedListing,
  getMockNegotiationSuggestion,
  parseAIJsonResponse,
  repairJsonText,
} from "./mock";
export type {
  MockListingInput,
  MockPricingInput,
  NegotiationPrices,
} from "./mock";

export { analyzeProductImages } from "./productVision";
export {
  generateListingContent,
  type GenerateListingInput,
} from "./generateListing";
export {
  analyzePricing,
  pricingAnalysisService,
  type PricingAnalysisInput,
} from "./pricingAnalysis";
export {
  generateNegotiationReplies,
  type NegotiationContext,
} from "./negotiationAssistant";
export {
  MockMarketPriceProvider,
  createMarketPriceProvider,
} from "./marketPrice";
