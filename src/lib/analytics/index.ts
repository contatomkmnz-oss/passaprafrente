import { isDevMode } from "@/config/env";

export const LANDING_CTA_CLICKED = "landing_cta_clicked";
export const LANDING_PRICING_CLICKED = "landing_pricing_clicked";
export const PRICING_PAGE_VIEWED = "pricing_page_viewed";
export const PLAN_SELECTED = "plan_selected";
export const SIGNUP_STARTED = "signup_started";
export const SIGNUP_COMPLETED = "signup_completed";
export const LOGIN_STARTED = "login_started";
export const LOGIN_COMPLETED = "login_completed";
export const ONBOARDING_STARTED = "onboarding_started";
export const ONBOARDING_COMPLETED = "onboarding_completed";
export const AD_DRAFT_CREATED = "ad_draft_created";
export const AD_IMAGES_UPLOADED = "ad_images_uploaded";
export const AD_GENERATED = "ad_generated";
export const AD_MARKED_SOLD = "ad_marked_sold";
export const CREDIT_CONSUMED = "credit_consumed";
export const CREDITS_PURCHASE_STARTED = "credits_purchase_started";
export const NEGOTIATION_USED = "negotiation_used";
export const UPGRADE_MODAL_OPENED = "upgrade_modal_opened";
export const COPY_CONTENT_CLICKED = "copy_content_clicked";

export type AnalyticsEvent =
  | typeof LANDING_CTA_CLICKED
  | typeof LANDING_PRICING_CLICKED
  | typeof PRICING_PAGE_VIEWED
  | typeof PLAN_SELECTED
  | typeof SIGNUP_STARTED
  | typeof SIGNUP_COMPLETED
  | typeof LOGIN_STARTED
  | typeof LOGIN_COMPLETED
  | typeof ONBOARDING_STARTED
  | typeof ONBOARDING_COMPLETED
  | typeof AD_DRAFT_CREATED
  | typeof AD_IMAGES_UPLOADED
  | typeof AD_GENERATED
  | typeof AD_MARKED_SOLD
  | typeof CREDIT_CONSUMED
  | typeof CREDITS_PURCHASE_STARTED
  | typeof NEGOTIATION_USED
  | typeof UPGRADE_MODAL_OPENED
  | typeof COPY_CONTENT_CLICKED;

type AnalyticsAdapter = (
  event: string,
  props?: Record<string, unknown>,
) => void;

let adapter: AnalyticsAdapter | null = null;

export function setAnalyticsAdapter(fn: AnalyticsAdapter): void {
  adapter = fn;
}

export function track(
  event: AnalyticsEvent | string,
  props?: Record<string, unknown>,
): void {
  if (adapter) {
    adapter(event, props);
    return;
  }

  if (isDevMode() || process.env.NODE_ENV === "development") {
    console.info("[analytics]", event, props ?? {});
  }
}

/** @deprecated Use `track` — kept for existing imports. */
export function trackEvent(
  event: AnalyticsEvent | string,
  props?: Record<string, unknown>,
): void {
  track(event, props);
}
