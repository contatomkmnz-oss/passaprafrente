export type AdStatus = "draft" | "generated" | "sold";
export type PricingConfidence = "low" | "medium" | "high";
export type CreditTransactionType =
  | "purchase"
  | "usage"
  | "refund"
  | "bonus"
  | "manual";
export type PurchaseStatus =
  | "pending"
  | "approved"
  | "refunded"
  | "cancelled"
  | "chargeback";
export type PricingFeedback = "yes" | "somewhat" | "no";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  onboarding_category: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCredits {
  id: string;
  user_id: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: CreditTransactionType;
  description: string | null;
  reference_id: string | null;
  created_at: string;
}

export interface Ad {
  id: string;
  user_id: string;
  status: AdStatus;
  category: string | null;
  product_name: string | null;
  brand: string | null;
  model: string | null;
  color: string | null;
  condition: string | null;
  usage_time: string | null;
  defects: string | null;
  has_defects: boolean | null;
  accessories: string | null;
  city: string | null;
  accepts_negotiation: boolean | null;
  accepts_trade: boolean | null;
  desired_price: number | null;
  suggested_listing_price: number | null;
  expected_sale_min: number | null;
  expected_sale_max: number | null;
  recommended_minimum: number | null;
  pricing_confidence: PricingConfidence | null;
  pricing_reasoning: string | null;
  generated_title: string | null;
  title_alternatives: string[] | null;
  generated_description: string | null;
  short_description: string | null;
  olx_content: string | null;
  marketplace_content: string | null;
  whatsapp_content: string | null;
  whatsapp_status_content: string | null;
  selling_points: string[] | null;
  key_features: string[] | null;
  faqs: { question: string; answer: string }[] | null;
  negotiation_replies: Record<string, string> | null;
  keywords: string[] | null;
  selling_tips: string[] | null;
  negotiation_uses: number;
  sale_price: number | null;
  pricing_feedback: PricingFeedback | null;
  detection_confidence: number | null;
  created_at: string;
  updated_at: string;
  sold_at: string | null;
}

export interface AdImage {
  id: string;
  ad_id: string;
  storage_path: string;
  position: number;
  analysis_data: ProductDetection | null;
  created_at: string;
  signed_url?: string;
}

export interface ProductDetection {
  category: string;
  product_name: string;
  brand: string;
  model: string;
  color: string;
  visible_condition: string;
  visible_accessories: string[];
  visible_features: string[];
  confidence: number;
  uncertainties: string[];
  is_prohibited: boolean;
  prohibited_reason?: string;
}

export interface PricingAnalysis {
  suggested_listing_price: number;
  expected_sale_min: number;
  expected_sale_max: number;
  recommended_minimum: number;
  confidence: PricingConfidence;
  reasoning_summary: string;
}

export interface GeneratedListing {
  title: string;
  title_alternatives: string[];
  description: string;
  short_description: string;
  olx_content: string;
  marketplace_content: string;
  whatsapp_content: string;
  whatsapp_status_content: string;
  selling_points: string[];
  key_features: string[];
  faqs: { question: string; answer: string }[];
  negotiation_replies: {
    lowest_price: string;
    counter_offer: string;
    accepts_trade: string;
    still_available: string;
    any_defects: string;
  };
  keywords: string[];
  selling_tips: string[];
}

export interface NegotiationSuggestion {
  firm: string;
  balanced: string;
  quick_close: string;
}

export interface MarketPriceResult {
  source: string;
  title: string;
  price: number;
  condition?: string;
  url?: string;
  currency: "BRL";
}

export interface Purchase {
  id: string;
  user_id: string | null;
  provider: string;
  external_transaction_id: string;
  product_id: string | null;
  plan_id: string | null;
  amount: number | null;
  status: PurchaseStatus;
  raw_payload: unknown;
  created_at: string;
  updated_at: string;
}

export interface PendingEntitlement {
  id: string;
  email: string;
  plan_id: string;
  credits: number;
  external_transaction_id: string;
  claimed: boolean;
  claimed_by: string | null;
  created_at: string;
}
