export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }>;
}

export interface AICompletionOptions {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: "json" | "text";
}

export interface AIProvider {
  complete(options: AICompletionOptions): Promise<string>;
}

export interface MarketPriceProvider {
  searchProductPrices(query: string): Promise<
    Array<{
      source: string;
      title: string;
      price: number;
      condition?: string;
      url?: string;
      currency: "BRL";
    }>
  >;
}
