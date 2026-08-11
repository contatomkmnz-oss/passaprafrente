import { getPlanById, PLANS } from "@/config/plans";
import { addCredits } from "@/lib/credits/service";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PurchaseStatus } from "@/types";

export interface KiwifyProduct {
  product_id?: string;
  product_name?: string;
  plan_id?: string;
  plan_name?: string;
  [key: string]: unknown;
}

export interface KiwifyCustomer {
  email?: string;
  full_name?: string;
  [key: string]: unknown;
}

export interface KiwifyWebhookPayload {
  order_id?: string;
  order_ref?: string;
  order_status?: string;
  status?: string;
  Product?: KiwifyProduct;
  product?: KiwifyProduct;
  Customer?: KiwifyCustomer;
  customer?: KiwifyCustomer;
  plan_id?: string;
  product_id?: string;
  Commissions?: {
    charge_amount?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

const APPROVED_STATUSES = new Set([
  "approved",
  "paid",
  "completed",
  "compra_aprovada",
]);

function normalizeStatus(payload: KiwifyWebhookPayload): string {
  const orderStatus = payload["Order_status"];
  const raw =
    payload.order_status ??
    payload.status ??
    (typeof orderStatus === "string" ? orderStatus : "");
  return String(raw).toLowerCase();
}

function extractEmail(payload: KiwifyWebhookPayload): string | null {
  const email =
    payload.Customer?.email ??
    payload.customer?.email ??
    (payload.email as string | undefined);

  return email ? email.trim().toLowerCase() : null;
}

function extractExternalId(payload: KiwifyWebhookPayload): string | null {
  const id =
    payload.order_id ??
    payload.order_ref ??
    (payload.order as { id?: string } | undefined)?.id;

  return id ? String(id) : null;
}

function extractAmount(payload: KiwifyWebhookPayload): number | null {
  const cents = payload.Commissions?.charge_amount;
  if (typeof cents === "number") {
    return cents / 100;
  }

  const amount = payload.amount;
  if (typeof amount === "number") {
    return amount;
  }

  return null;
}

function resolvePlanId(payload: KiwifyWebhookPayload): string | null {
  const product = payload.Product ?? payload.product;
  const candidates = [
    payload.plan_id,
    payload.product_id,
    product?.plan_id,
    product?.product_id,
    product?.product_name,
    product?.plan_name,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;

    const byId = getPlanById(String(candidate));
    if (byId) return byId.id;

    const normalized = String(candidate).toLowerCase();
    const byName = PLANS.find(
      (plan) =>
        plan.id === normalized ||
        plan.name.toLowerCase() === normalized ||
        normalized.includes(plan.id) ||
        normalized.includes(plan.name.toLowerCase()),
    );

    if (byName) return byName.id;
  }

  return null;
}

function verifyWebhookSignature(
  payload: KiwifyWebhookPayload,
  signature?: string,
): boolean {
  const secret = process.env.KIWIFY_WEBHOOK_SECRET;
  if (!secret) return true;

  if (!signature) return false;

  if (signature === secret) return true;

  // Placeholder for future HMAC verification.
  return signature === secret;
}

export async function processKiwifyWebhook(
  payload: KiwifyWebhookPayload,
  signature?: string,
): Promise<{ ok: boolean; message: string }> {
  if (!verifyWebhookSignature(payload, signature)) {
    return { ok: false, message: "Assinatura invalida." };
  }

  const externalId = extractExternalId(payload);
  if (!externalId) {
    return { ok: false, message: "ID de transacao ausente." };
  }

  const admin = createAdminClient();

  const { data: existingPurchase } = await admin
    .from("purchases")
    .select("id, status")
    .eq("provider", "kiwify")
    .eq("external_transaction_id", externalId)
    .maybeSingle();

  if (existingPurchase) {
    return {
      ok: true,
      message: "Transacao ja processada (idempotente).",
    };
  }

  const status = normalizeStatus(payload);
  const purchaseStatus: PurchaseStatus = APPROVED_STATUSES.has(status)
    ? "approved"
    : "pending";

  const planId = resolvePlanId(payload);
  const product = payload.Product ?? payload.product;
  const amount = extractAmount(payload);

  const { error: purchaseError } = await admin.from("purchases").insert({
    provider: "kiwify",
    external_transaction_id: externalId,
    product_id: product?.product_id ?? payload.product_id ?? null,
    plan_id: planId,
    amount,
    status: purchaseStatus,
    raw_payload: payload,
  });

  if (purchaseError) {
    return {
      ok: false,
      message: `Erro ao registrar compra: ${purchaseError.message}`,
    };
  }

  if (purchaseStatus !== "approved") {
    return { ok: true, message: "Compra registrada com status pendente." };
  }

  if (!planId) {
    return {
      ok: true,
      message: "Compra aprovada, mas plano nao identificado.",
    };
  }

  const plan = getPlanById(planId);
  if (!plan) {
    return { ok: true, message: "Compra aprovada, plano invalido." };
  }

  const email = extractEmail(payload);
  if (!email) {
    return {
      ok: true,
      message: "Compra aprovada, e-mail do cliente ausente.",
    };
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .ilike("email", email)
    .maybeSingle();

  if (profile) {
    await addCredits(
      profile.id,
      plan.credits,
      "purchase",
      `Creditos do plano ${plan.name}`,
      externalId,
    );

    await admin
      .from("purchases")
      .update({ user_id: profile.id })
      .eq("provider", "kiwify")
      .eq("external_transaction_id", externalId);

    return {
      ok: true,
      message: `Creditos adicionados para usuario ${profile.id}.`,
    };
  }

  const { error: entitlementError } = await admin
    .from("pending_entitlements")
    .insert({
      email,
      plan_id: planId,
      credits: plan.credits,
      external_transaction_id: externalId,
    });

  if (entitlementError) {
    if (entitlementError.code === "23505") {
      return { ok: true, message: "Entitlement pendente ja existe." };
    }

    return {
      ok: false,
      message: `Erro ao criar entitlement: ${entitlementError.message}`,
    };
  }

  return {
    ok: true,
    message: "Compra aprovada; creditos pendentes ate cadastro.",
  };
}
