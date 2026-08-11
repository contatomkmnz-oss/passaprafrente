import { redirect } from "next/navigation";

import { CreditsClient } from "@/features/credits/CreditsClient";
import { getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { demoCredits } from "@/lib/dev/demo-store";
import { getCreditTransactions, getUserCredits } from "@/lib/credits/service";
import { createClient } from "@/lib/supabase/server";

export default async function CreditosPage() {
  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (!session) redirect("/login");
    const data = demoCredits();
    return (
      <CreditsClient credits={data.balance} transactions={data.transactions} />
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const credits = await getUserCredits(user.id);
  const transactions = await getCreditTransactions(user.id, 30);

  return <CreditsClient credits={credits} transactions={transactions} />;
}
