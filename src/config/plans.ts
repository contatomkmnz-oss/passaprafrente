export type PlanId = "teste" | "essencial" | "pro";

export interface Plan {
  id: PlanId;
  name: string;
  description: string;
  credits: number;
  priceLabel: string;
  priceCents: number;
  highlighted?: boolean;
  features: string[];
  kiwifyCheckoutUrl: string;
}

export const PLANS: Plan[] = [
  {
    id: "teste",
    name: "Teste",
    description: "Ideal para experimentar o PassaPraFrente.",
    credits: 3,
    priceLabel: "R$ 19",
    priceCents: 1900,
    features: [
      "3 anúncios completos",
      "Preço sugerido",
      "Respostas para negociação",
      "Versões OLX, Marketplace e WhatsApp",
    ],
    kiwifyCheckoutUrl: process.env.NEXT_PUBLIC_KIWIFY_CHECKOUT_TESTE ?? "#",
  },
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem vende com frequência.",
    credits: 30,
    priceLabel: "R$ 49",
    priceCents: 4900,
    highlighted: true,
    features: [
      "30 anúncios completos",
      "Preço sugerido",
      "Respostas ilimitadas por anúncio*",
      "Versões para todas as plataformas",
      "Suporte por e-mail",
    ],
    kiwifyCheckoutUrl: process.env.NEXT_PUBLIC_KIWIFY_CHECKOUT_ESSENCIAL ?? "#",
  },
  {
    id: "pro",
    name: "Pro",
    description: "Máximo volume para quem vende todo dia.",
    credits: 100,
    priceLabel: "R$ 97",
    priceCents: 9700,
    features: [
      "100 anúncios completos",
      "Preço sugerido",
      "Respostas de negociação",
      "Prioridade nas atualizações",
      "Suporte prioritário",
    ],
    kiwifyCheckoutUrl: process.env.NEXT_PUBLIC_KIWIFY_CHECKOUT_PRO ?? "#",
  },
];

export function getPlanById(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}

export const CREDITS_PER_AD = 1;
export const NEGOTIATION_REPLIES_PER_AD = 10;
export const INITIAL_BONUS_CREDITS = 1;
