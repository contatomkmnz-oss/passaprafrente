import type { z } from "zod";
import type {
  GeneratedListing,
  NegotiationSuggestion,
  PricingAnalysis,
  ProductDetection,
} from "@/types";

const PS5_DETECTION: ProductDetection = {
  category: "Games",
  product_name: "PlayStation 5 Slim Edição Disco",
  brand: "Sony",
  model: "PS5 Slim Disc Edition",
  color: "Branco",
  visible_condition:
    "Console e controle em bom estado visual, sem marcas evidentes de queda ou arranhões profundos nas fotos",
  visible_accessories: [
    "Controle DualSense branco",
    "Cabos originais (energia e HDMI visíveis)",
  ],
  visible_features: [
    "Edição com leitor de discos",
    "Design Slim compacto",
    "Cor branca",
    "Logo PlayStation visível",
  ],
  confidence: 0.92,
  uncertainties: [
    "Não é possível confirmar se há caixa original nas fotos",
    "Funcionamento interno não pode ser verificado apenas por imagem",
  ],
  is_prohibited: false,
};

const PS5_PRICING: PricingAnalysis = {
  suggested_listing_price: 3450,
  expected_sale_min: 3100,
  expected_sale_max: 3600,
  recommended_minimum: 3000,
  confidence: "high",
  reasoning_summary:
    "O PS5 Slim Disc branco com DualSense tem demanda estável no mercado brasileiro. Com condição muito boa e acessórios originais visíveis, o preço de anúncio em R$ 3.450 está alinhado com referências de OLX e Marketplace na faixa de R$ 3.200–3.700. Negociações típicas fecham entre R$ 3.100 e R$ 3.600; evite aceitar abaixo de R$ 3.000 sem urgência de venda.",
};

export interface MockPricingInput {
  desired_price?: number | null;
  condition?: string;
}

export interface MockListingInput {
  product_name?: string;
  brand?: string;
  model?: string;
  condition?: string;
  city?: string;
  suggested_listing_price?: number;
  recommended_minimum?: number;
  accepts_negotiation?: boolean;
  accepts_trade?: boolean;
  has_defects?: boolean;
  defects?: string;
  accessories?: string;
}

export interface NegotiationPrices {
  listing_price: number;
  recommended_minimum: number;
  desired_price?: number | null;
}

export function repairJsonText(raw: string): string {
  let cleaned = raw.trim();

  const codeBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    cleaned = codeBlockMatch[1].trim();
  }

  const objectStart = cleaned.indexOf("{");
  const objectEnd = cleaned.lastIndexOf("}");
  if (objectStart !== -1 && objectEnd > objectStart) {
    cleaned = cleaned.slice(objectStart, objectEnd + 1);
  }

  return cleaned
    .replace(/,\s*}/g, "}")
    .replace(/,\s*]/g, "]")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");
}

export function parseAIJsonResponse<T>(
  raw: string,
  schema: z.ZodType<T>,
): T | null {
  const attempts = [raw.trim(), repairJsonText(raw)];

  for (const attempt of attempts) {
    try {
      const parsed: unknown = JSON.parse(attempt);
      return schema.parse(parsed);
    } catch {
      continue;
    }
  }

  return null;
}

export function getMockProductDetection(): ProductDetection {
  return { ...PS5_DETECTION };
}

export function getMockPricingAnalysis(
  input?: MockPricingInput,
): PricingAnalysis {
  const base = { ...PS5_PRICING };

  if (input?.desired_price != null && input.desired_price > 0) {
    const desired = input.desired_price;
    base.suggested_listing_price = Math.round(
      (desired + base.suggested_listing_price) / 2,
    );
    base.reasoning_summary = `Considerando seu preço desejado de R$ ${desired.toLocaleString("pt-BR")}, ajustamos a sugestão mantendo alinhamento com o mercado do PS5 Slim Disc. ${base.reasoning_summary}`;
  }

  if (input?.condition === "como_novo" || input?.condition === "novo") {
    base.suggested_listing_price += 150;
    base.expected_sale_max += 200;
    base.confidence = "high";
  }

  return base;
}

export function getMockGeneratedListing(input: MockListingInput): GeneratedListing {
  const productName = input.product_name ?? PS5_DETECTION.product_name;
  const brand = input.brand ?? PS5_DETECTION.brand;
  const model = input.model ?? PS5_DETECTION.model;
  const condition = input.condition ?? "muito_bom";
  const city = input.city ?? "São Paulo";
  const listingPrice = input.suggested_listing_price ?? PS5_PRICING.suggested_listing_price;
  const minPrice = input.recommended_minimum ?? PS5_PRICING.recommended_minimum;
  const acceptsNegotiation = input.accepts_negotiation ?? true;
  const acceptsTrade = input.accepts_trade ?? false;
  const accessories =
    input.accessories ?? "Controle DualSense branco e cabos originais";
  const defectsNote =
    input.has_defects && input.defects
      ? `Defeitos declarados: ${input.defects}.`
      : "Sem defeitos declarados além do visível nas fotos.";

  const conditionLabel =
    condition === "muito_bom"
      ? "muito bom estado"
      : condition === "como_novo"
        ? "como novo"
        : "bom estado";

  return {
    title: `${brand} ${model} Branco + DualSense — ${conditionLabel}`,
    title_alternatives: [
      `PS5 Slim Disc Branco com DualSense — ${conditionLabel}`,
      `${productName} + controle original`,
      `Console ${brand} ${model} completo`,
    ],
    description: `Vendo ${productName} na cor branca, em ${conditionLabel}.

Inclui:
• ${accessories}
• Console com leitor de discos (versão Slim)

${defectsNote}

${acceptsNegotiation ? "Aceito negociação dentro da faixa de mercado." : "Preço fixo."}
${acceptsTrade ? "Aceito troca — envie sua proposta." : "Não aceito troca."}

Entrega em ${city} ou envio conforme combinado.
Chame no WhatsApp para mais fotos ou vídeo do funcionamento.`,
    short_description: `${productName} branco com DualSense, ${conditionLabel}. ${accessories}.`,
    olx_content: `🎮 ${brand} ${model} Branco + DualSense

${productName} em ${conditionLabel}.
${accessories}.

💰 R$ ${listingPrice.toLocaleString("pt-BR")}
${acceptsNegotiation ? `💬 Negociação: mínimo ~R$ ${minPrice.toLocaleString("pt-BR")}` : ""}
📍 ${city}

${defectsNote}

Interessados: chame no chat!`,
    marketplace_content: `${productName} — cor branca, versão com disco (Slim).

Estado: ${conditionLabel}.
Itens: ${accessories}.

Preço: R$ ${listingPrice.toLocaleString("pt-BR")}.
${acceptsNegotiation ? `Aberto a negociação (mínimo recomendado R$ ${minPrice.toLocaleString("pt-BR")}).` : "Sem negociação."}
${acceptsTrade ? "Aceito troca." : "Não aceito troca."}

Retirada em ${city}.`,
    whatsapp_content: `Olá! Tenho um ${productName} branco disponível.

✅ ${conditionLabel}
✅ ${accessories}
💰 R$ ${listingPrice.toLocaleString("pt-BR")}
${acceptsNegotiation ? `💬 Posso negociar até ~R$ ${minPrice.toLocaleString("pt-BR")}` : ""}

${defectsNote}

Posso mandar mais fotos ou vídeo. Interesse?`,
    whatsapp_status_content: `🎮 ${productName} branco + DualSense | R$ ${listingPrice.toLocaleString("pt-BR")} | ${city} | chama no zap!`,
    selling_points: [
      "Versão Slim com leitor de discos — mais compacta que o PS5 original",
      "Controle DualSense original incluso",
      "Cor branca — visual moderno e diferenciado",
      "Demanda alta para PlayStation no mercado de usados",
    ],
    key_features: [
      "PlayStation 5 Slim Edição Disco",
      "Controle DualSense branco",
      "Cabos originais",
      "Cor branca",
    ],
    faqs: [
      {
        question: "Aceita negociação?",
        answer: acceptsNegotiation
          ? `Sim, dentro de uma faixa razoável. O mínimo recomendado é R$ ${minPrice.toLocaleString("pt-BR")}.`
          : "O preço informado é fixo.",
      },
      {
        question: "Tem algum defeito?",
        answer:
          input.has_defects && input.defects
            ? `Sim: ${input.defects}.`
            : "Não há defeitos declarados além do que é visível nas fotos.",
      },
      {
        question: "Vai com a caixa original?",
        answer:
          "Nas fotos não foi possível confirmar a caixa; pergunte ao vendedor se isso é importante para você.",
      },
      {
        question: "Aceita troca?",
        answer: acceptsTrade
          ? "Sim, aceito troca. Envie sua proposta."
          : "Não aceito troca neste anúncio.",
      },
    ],
    negotiation_replies: {
      lowest_price: acceptsNegotiation
        ? `O menor que consigo é R$ ${minPrice.toLocaleString("pt-BR")}. O console está em ${conditionLabel} e já inclui DualSense e cabos.`
        : `O preço é R$ ${listingPrice.toLocaleString("pt-BR")}, sem negociação.`,
      counter_offer: acceptsNegotiation
        ? `Posso fazer R$ ${Math.round((listingPrice + minPrice) / 2).toLocaleString("pt-BR")} para fechar hoje. É um bom valor para um PS5 Slim Disc completo.`
        : `Mantenho R$ ${listingPrice.toLocaleString("pt-BR")}.`,
      accepts_trade: acceptsTrade
        ? "Aceito troca! Me diga o que você tem e o valor que considera."
        : "Não aceito troca, apenas venda.",
      still_available: "Sim, ainda está disponível! Quer que eu mande mais fotos ou vídeo?",
      any_defects:
        input.has_defects && input.defects
          ? `Tem: ${input.defects}. Fora isso, está em ${conditionLabel}.`
          : `Sem defeitos declarados. Está em ${conditionLabel}, conforme as fotos.`,
    },
    keywords: [
      "ps5",
      "playstation 5",
      "ps5 slim",
      "ps5 disco",
      "ps5 branco",
      "dualsense",
      "console sony",
      "games",
      "videogame",
    ],
    selling_tips: [
      "Inclua um vídeo curto mostrando o console ligando e o controle funcionando",
      "Fotografe serial e partes traseiras para dar mais confiança ao comprador",
      "Responda rápido no WhatsApp — PS5 tem muita concorrência",
      "Se aceita negociação, deixe claro o mínimo para evitar ofertas muito baixas",
    ],
  };
}

export function getMockNegotiationSuggestion(
  buyerMessage: string,
  prices: NegotiationPrices,
): NegotiationSuggestion {
  const normalized = buyerMessage.toLowerCase();
  const listing = prices.listing_price.toLocaleString("pt-BR");
  const minimum = prices.recommended_minimum.toLocaleString("pt-BR");
  const mid = Math.round(
    (prices.listing_price + prices.recommended_minimum) / 2,
  ).toLocaleString("pt-BR");

  const isLowOffer =
    normalized.includes("barato") ||
    normalized.includes("desconto") ||
    normalized.includes("menos") ||
    /\d{3,}/.test(normalized);
  const asksDefects =
    normalized.includes("defeito") ||
    normalized.includes("problema") ||
    normalized.includes("quebrado");
  const asksAvailable =
    normalized.includes("disponível") ||
    normalized.includes("disponivel") ||
    normalized.includes("ainda");

  if (asksDefects) {
    return {
      firm: "Não há defeitos declarados. O produto está conforme as fotos — posso enviar vídeo se quiser.",
      balanced:
        "Sem defeitos conhecidos além do visível nas fotos. Se quiser, mando um vídeo mostrando funcionando.",
      quick_close:
        "Tudo ok, sem defeitos declarados! Se fechamos hoje, facilito a combinação de entrega.",
    };
  }

  if (asksAvailable) {
    return {
      firm: "Sim, ainda está disponível! O preço é R$ " + listing + ".",
      balanced:
        "Disponível! R$ " + listing + ", com pequena margem de negociação.",
      quick_close:
        "Sim, disponível! Posso fechar em R$ " + mid + " se buscar hoje.",
    };
  }

  if (isLowOffer) {
    return {
      firm:
        "Entendo, mas o PS5 Slim Disc completo com DualSense está bem precificado em R$ " +
        listing +
        ". O mínimo que consigo é R$ " +
        minimum +
        ".",
      balanced:
        "Posso negociar um pouco — algo em torno de R$ " +
        mid +
        " seria justo para ambos. Abaixo de R$ " +
        minimum +
        " não consigo.",
      quick_close:
        "Para fechar rápido hoje, consigo R$ " +
        mid +
        ". É um bom deal com DualSense e cabos inclusos.",
    };
  }

  return {
    firm:
      "Obrigado pelo interesse! O preço é R$ " +
      listing +
      " com DualSense e cabos originais.",
    balanced:
      "Olá! R$ " +
      listing +
      ", mas posso conversar até ~R$ " +
      minimum +
      " dependendo da forma de pagamento.",
    quick_close:
      "Oi! Se fechamos hoje, consigo R$ " +
      mid +
      ". Me avisa se quer ver mais fotos ou vídeo.",
  };
}
