import { z } from "zod";

export const productDetectionSchema = z.object({
  category: z.string(),
  product_name: z.string(),
  brand: z.string(),
  model: z.string(),
  color: z.string(),
  visible_condition: z.string(),
  visible_accessories: z.array(z.string()).default([]),
  visible_features: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1),
  uncertainties: z.array(z.string()).default([]),
  is_prohibited: z.boolean().default(false),
  prohibited_reason: z.string().optional(),
});

export const pricingAnalysisSchema = z.object({
  suggested_listing_price: z.number().positive(),
  expected_sale_min: z.number().positive(),
  expected_sale_max: z.number().positive(),
  recommended_minimum: z.number().positive(),
  confidence: z.enum(["low", "medium", "high"]),
  reasoning_summary: z.string(),
});

export const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export const generatedListingSchema = z.object({
  title: z.string().min(1),
  title_alternatives: z.array(z.string()).min(1).max(3),
  description: z.string().min(1),
  short_description: z.string().min(1),
  olx_content: z.string().min(1),
  marketplace_content: z.string().min(1),
  whatsapp_content: z.string().min(1),
  whatsapp_status_content: z.string().min(1),
  selling_points: z.array(z.string()).default([]),
  key_features: z.array(z.string()).default([]),
  faqs: z.array(faqSchema).default([]),
  negotiation_replies: z.object({
    lowest_price: z.string(),
    counter_offer: z.string(),
    accepts_trade: z.string(),
    still_available: z.string(),
    any_defects: z.string(),
  }),
  keywords: z.array(z.string()).default([]),
  selling_tips: z.array(z.string()).default([]),
});

export const negotiationSuggestionSchema = z.object({
  firm: z.string(),
  balanced: z.string(),
  quick_close: z.string(),
});

export const adDetailsSchema = z.object({
  condition: z.string().min(1),
  usage_time: z.string().min(1),
  has_defects: z.boolean(),
  defects: z.string().optional(),
  accessories: z.string().optional(),
  city: z.string().min(1),
  accepts_negotiation: z.boolean(),
  accepts_trade: z.boolean(),
  desired_price: z.number().positive().optional().nullable(),
  product_name: z.string().min(1),
  brand: z.string().optional(),
  model: z.string().optional(),
  category: z.string().optional(),
  color: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

export const registerSchema = z
  .object({
    full_name: z.string().min(2, "Informe seu nome"),
    email: z.string().email("E-mail inválido"),
    password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "As senhas não coincidem",
    path: ["confirm_password"],
  });

export type AdDetailsInput = z.infer<typeof adDetailsSchema>;
