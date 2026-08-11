import { PROHIBITED_KEYWORDS } from "@/config/constants";

export function isProhibitedProduct(text: string): boolean {
  const normalized = text.toLowerCase();

  return PROHIBITED_KEYWORDS.some((keyword) =>
    normalized.includes(keyword.toLowerCase()),
  );
}
