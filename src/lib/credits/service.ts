import { createAdminClient } from "@/lib/supabase/admin";
import type { CreditTransaction, CreditTransactionType } from "@/types";

export async function getUserCredits(userId: string): Promise<number> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("user_credits")
    .select("balance")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch credits: ${error.message}`);
  }

  return data?.balance ?? 0;
}

export async function hasEnoughCredits(
  userId: string,
  amount = 1,
): Promise<boolean> {
  const balance = await getUserCredits(userId);
  return balance >= amount;
}

export async function consumeCredit(
  userId: string,
  referenceId: string,
  description: string,
): Promise<{ success: boolean; balance: number; error?: string }> {
  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("credit_transactions")
    .select("id")
    .eq("user_id", userId)
    .eq("reference_id", referenceId)
    .maybeSingle();

  if (existing) {
    const balance = await getUserCredits(userId);
    return { success: true, balance };
  }

  const balance = await getUserCredits(userId);

  if (balance < 1) {
    return {
      success: false,
      balance,
      error: "Creditos insuficientes.",
    };
  }

  const { data: updated, error: updateError } = await admin
    .from("user_credits")
    .update({ balance: balance - 1 })
    .eq("user_id", userId)
    .gte("balance", 1)
    .select("balance")
    .maybeSingle();

  if (updateError || !updated) {
    return {
      success: false,
      balance,
      error: updateError?.message ?? "Nao foi possivel debitar credito.",
    };
  }

  const { error: insertError } = await admin.from("credit_transactions").insert({
    user_id: userId,
    amount: -1,
    type: "usage",
    description,
    reference_id: referenceId,
  });

  if (insertError) {
    await admin
      .from("user_credits")
      .update({ balance: balance })
      .eq("user_id", userId);

    if (insertError.code === "23505") {
      return { success: true, balance: await getUserCredits(userId) };
    }

    return {
      success: false,
      balance,
      error: insertError.message,
    };
  }

  return { success: true, balance: updated.balance };
}

export async function addCredits(
  userId: string,
  amount: number,
  type: CreditTransactionType,
  description: string,
  referenceId?: string,
): Promise<void> {
  const admin = createAdminClient();

  const { data: credits, error: fetchError } = await admin
    .from("user_credits")
    .select("balance")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to fetch credits: ${fetchError.message}`);
  }

  const currentBalance = credits?.balance ?? 0;
  const newBalance = currentBalance + amount;

  if (credits) {
    const { error: updateError } = await admin
      .from("user_credits")
      .update({ balance: newBalance })
      .eq("user_id", userId);

    if (updateError) {
      throw new Error(`Failed to update credits: ${updateError.message}`);
    }
  } else {
    const { error: insertCreditsError } = await admin
      .from("user_credits")
      .insert({ user_id: userId, balance: newBalance });

    if (insertCreditsError) {
      throw new Error(
        `Failed to create credits row: ${insertCreditsError.message}`,
      );
    }
  }

  const { error: transactionError } = await admin
    .from("credit_transactions")
    .insert({
      user_id: userId,
      amount,
      type,
      description,
      reference_id: referenceId ?? null,
    });

  if (transactionError) {
    throw new Error(`Failed to record transaction: ${transactionError.message}`);
  }
}

export async function getCreditTransactions(
  userId: string,
  limit = 20,
): Promise<CreditTransaction[]> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("credit_transactions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch transactions: ${error.message}`);
  }

  return (data ?? []) as CreditTransaction[];
}
