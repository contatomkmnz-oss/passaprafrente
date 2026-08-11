import { redirect } from "next/navigation";

import { SettingsClient } from "@/features/ads/SettingsClient";
import { getDemoProfile, getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { demoCredits } from "@/lib/dev/demo-store";
import { getCreditTransactions, getUserCredits } from "@/lib/credits/service";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export default async function ConfiguracoesPage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const credits = demoCredits();
    return (
      <SettingsClient
        profile={getDemoProfile(session)}
        credits={credits.balance}
        transactions={credits.transactions}
      />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const credits = await getUserCredits(user.id);
  const transactions = await getCreditTransactions(user.id, 10);

  const profileData: Profile = profile ?? {
    id: user.id,
    email: user.email ?? "",
    full_name: user.user_metadata?.full_name ?? null,
    onboarding_category: null,
    onboarding_completed: false,
    created_at: user.created_at,
    updated_at: user.created_at,
  };

  return (
    <SettingsClient
      profile={profileData}
      credits={credits}
      transactions={transactions}
    />
  );
}
