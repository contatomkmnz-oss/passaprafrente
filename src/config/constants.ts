export const APP_NAME = "PassaPraFrente";
export const APP_TAGLINE = "Descubra quanto vale. Anuncie certo. Venda mais rápido.";
export const APP_DESCRIPTION =
  "Descubra quanto seu produto vale, receba um anúncio pronto e negocie com respostas feitas pela IA.";

export const MAX_IMAGES = 5;
export const MAX_IMAGE_SIZE_MB = 8;
export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const FEATURE_FLAGS = {
  photoEnhancement: false,
  googleAuth: false,
  externalMarketPrices: false,
  saleSpeedModes: false,
} as const;

export const ONBOARDING_CATEGORIES = [
  "Eletrônicos",
  "Celulares",
  "Games",
  "Móveis",
  "Roupas",
  "Veículos e peças",
  "Casa",
  "Outros",
] as const;

export const PRODUCT_CONDITIONS = [
  { value: "novo", label: "Novo" },
  { value: "como_novo", label: "Como novo" },
  { value: "muito_bom", label: "Muito bom" },
  { value: "bom", label: "Bom" },
  { value: "usado", label: "Usado" },
  { value: "marcas_uso", label: "Com marcas de uso" },
  { value: "com_defeito", label: "Com defeito" },
] as const;

export const USAGE_TIMES = [
  { value: "menos_3_meses", label: "Menos de 3 meses" },
  { value: "3_6_meses", label: "3–6 meses" },
  { value: "6_12_meses", label: "6–12 meses" },
  { value: "1_2_anos", label: "1–2 anos" },
  { value: "mais_2_anos", label: "Mais de 2 anos" },
  { value: "nao_sei", label: "Não sei" },
] as const;

export const AD_STATUSES = ["draft", "generated", "sold"] as const;

export const PROHIBITED_KEYWORDS = [
  "droga",
  "cocaína",
  "maconha",
  "crack",
  "heroína",
  "documento falso",
  "rg falso",
  "cnh falsa",
  "cartão clonado",
  "dados bancários",
  "conta bancária",
  "arma ilegal",
  "pistola ilegal",
  "revolver ilegal",
  "produto roubado",
  "celular roubado",
] as const;
