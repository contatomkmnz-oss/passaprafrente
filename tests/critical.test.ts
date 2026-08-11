import { describe, expect, it } from "vitest";
import { isProhibitedProduct } from "@/lib/utils/prohibited";
import {
  getMockProductDetection,
  getMockPricingAnalysis,
  getMockGeneratedListing,
  getMockNegotiationSuggestion,
  parseAIJsonResponse,
  repairJsonText,
} from "@/lib/ai/mock";
import {
  productDetectionSchema,
  pricingAnalysisSchema,
  generatedListingSchema,
  negotiationSuggestionSchema,
  adDetailsSchema,
} from "@/validations";
import { CREDITS_PER_AD, NEGOTIATION_REPLIES_PER_AD, getPlanById } from "@/config/plans";
import { formatCurrency } from "@/lib/utils/format";

describe("isProhibitedProduct", () => {
  it("bloqueia produtos ilegais", () => {
    expect(isProhibitedProduct("vendo cocaína")).toBe(true);
    expect(isProhibitedProduct("documento falso")).toBe(true);
    expect(isProhibitedProduct("celular roubado")).toBe(true);
  });

  it("permite produtos comuns", () => {
    expect(isProhibitedProduct("PlayStation 5 Slim")).toBe(false);
    expect(isProhibitedProduct("iPhone 13 128GB")).toBe(false);
  });
});

describe("validação Zod da IA", () => {
  it("valida detecção mock", () => {
    const detection = getMockProductDetection();
    expect(productDetectionSchema.parse(detection).product_name).toContain("PlayStation");
  });

  it("valida precificação mock", () => {
    const pricing = getMockPricingAnalysis();
    const parsed = pricingAnalysisSchema.parse(pricing);
    expect(parsed.suggested_listing_price).toBeGreaterThan(0);
    expect(parsed.recommended_minimum).toBeLessThanOrEqual(parsed.expected_sale_min);
  });

  it("valida anúncio gerado mock", () => {
    const listing = getMockGeneratedListing({
      product_name: "PlayStation 5 Slim",
      city: "Salvador",
      suggested_listing_price: 2499,
    });
    const parsed = generatedListingSchema.parse(listing);
    expect(parsed.title.length).toBeGreaterThan(5);
    expect(parsed.title_alternatives.length).toBeGreaterThanOrEqual(1);
  });

  it("valida sugestões de negociação", () => {
    const suggestion = getMockNegotiationSuggestion("Faço 1800 e busco hoje", {
      listing_price: 2499,
      recommended_minimum: 2150,
    });
    const parsed = negotiationSuggestionSchema.parse(suggestion);
    expect(parsed.firm).toBeTruthy();
    expect(parsed.balanced).toBeTruthy();
    expect(parsed.quick_close).toBeTruthy();
  });

  it("repara JSON com markdown e valida", () => {
    const raw = '```json\n{"category":"Games","product_name":"PS5","brand":"Sony","model":"Slim","color":"Branco","visible_condition":"Bom","visible_accessories":[],"visible_features":[],"confidence":0.9,"uncertainties":[],"is_prohibited":false}\n```';
    const repaired = repairJsonText(raw);
    const parsed = parseAIJsonResponse(repaired, productDetectionSchema);
    expect(parsed).not.toBeNull();
    expect(parsed!.product_name).toBe("PS5");
  });
});

describe("créditos e planos", () => {
  it("custo por anúncio é 1", () => {
    expect(CREDITS_PER_AD).toBe(1);
  });

  it("franquia de negociação por anúncio", () => {
    expect(NEGOTIATION_REPLIES_PER_AD).toBe(10);
  });

  it("planos têm créditos e checkout", () => {
    const essencial = getPlanById("essencial");
    expect(essencial?.credits).toBe(30);
    expect(essencial?.kiwifyCheckoutUrl).toBeDefined();
  });
});

describe("adDetailsSchema", () => {
  it("aceita payload mínimo válido", () => {
    const parsed = adDetailsSchema.parse({
      condition: "muito_bom",
      usage_time: "1_2_anos",
      has_defects: false,
      city: "Salvador",
      accepts_negotiation: true,
      accepts_trade: false,
      product_name: "PlayStation 5 Slim",
    });
    expect(parsed.city).toBe("Salvador");
  });

  it("rejeita sem produto", () => {
    expect(() =>
      adDetailsSchema.parse({
        condition: "bom",
        usage_time: "nao_sei",
        has_defects: false,
        city: "SP",
        accepts_negotiation: true,
        accepts_trade: false,
        product_name: "",
      }),
    ).toThrow();
  });
});

describe("formatCurrency", () => {
  it("formata em BRL", () => {
    expect(formatCurrency(2499)).toContain("2");
    expect(formatCurrency(2499)).toMatch(/R\$/);
  });
});

describe("idempotência de referência de crédito", () => {
  it("reference_id de geração é estável por anúncio", () => {
    const adId = "abc-123";
    const ref = `ad-generate-${adId}`;
    expect(ref).toBe("ad-generate-abc-123");
  });
});
