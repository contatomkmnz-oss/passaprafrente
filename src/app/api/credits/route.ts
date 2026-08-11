import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth/api";
import { demoCredits } from "@/lib/dev/demo-store";
import {
  getCreditTransactions,
  getUserCredits,
} from "@/lib/credits/service";

export async function GET() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;

  try {
    if (auth.user.isDemo) {
      const data = demoCredits();
      return NextResponse.json(data);
    }

    const [balance, transactions] = await Promise.all([
      getUserCredits(auth.user.id),
      getCreditTransactions(auth.user.id),
    ]);

    return NextResponse.json({ balance, transactions });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao buscar creditos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
