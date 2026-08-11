import { FEATURE_FLAGS } from "@/config/constants";
import type { MarketPriceResult } from "@/types";
import type { MarketPriceProvider } from "./types";

const MOCK_PS5_MARKET_PRICES: MarketPriceResult[] = [
  {
    source: "OLX",
    title: "PlayStation 5 Slim Disc Branco + DualSense",
    price: 3400,
    condition: "Usado — muito bom",
    url: "https://www.olx.com.br/exemplo-ps5-slim",
    currency: "BRL",
  },
  {
    source: "OLX",
    title: "PS5 Slim Edição Disco Branco 1TB",
    price: 3550,
    condition: "Usado — como novo",
    url: "https://www.olx.com.br/exemplo-ps5-slim-2",
    currency: "BRL",
  },
  {
    source: "Facebook Marketplace",
    title: "Sony PS5 Slim Disc com controle",
    price: 3200,
    condition: "Usado — bom",
    url: "https://www.facebook.com/marketplace/exemplo-ps5",
    currency: "BRL",
  },
  {
    source: "Mercado Livre",
    title: "Console PlayStation 5 Slim Disc Branco",
    price: 3899,
    condition: "Seminovo",
    url: "https://www.mercadolivre.com.br/exemplo-ps5",
    currency: "BRL",
  },
];

export class MockMarketPriceProvider implements MarketPriceProvider {
  async searchProductPrices(query: string): Promise<MarketPriceResult[]> {
    const normalized = query.toLowerCase();

    const isPs5Query =
      normalized.includes("ps5") ||
      normalized.includes("playstation") ||
      normalized.includes("ps 5");

    if (isPs5Query) {
      return [...MOCK_PS5_MARKET_PRICES];
    }

    return [
      {
        source: "OLX",
        title: query,
        price: 1500,
        condition: "Usado",
        currency: "BRL",
      },
      {
        source: "Facebook Marketplace",
        title: query,
        price: 1400,
        condition: "Usado",
        currency: "BRL",
      },
    ];
  }
}

export function createMarketPriceProvider(): MarketPriceProvider {
  if (FEATURE_FLAGS.externalMarketPrices) {
    // Integração externa planejada; mock até provedor real estar disponível.
    return new MockMarketPriceProvider();
  }

  return new MockMarketPriceProvider();
}
