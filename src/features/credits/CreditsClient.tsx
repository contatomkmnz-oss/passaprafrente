"use client";

import Link from "next/link";
import { Coins, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { CreditTransaction } from "@/types";

interface CreditsClientProps {
  credits: number;
  transactions: CreditTransaction[];
}

function CreditsClient({ credits, transactions }: CreditsClientProps) {
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Créditos
        </h1>
        <p className="mt-1 text-sm text-muted">
          Acompanhe seu saldo e histórico de uso
        </p>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-br from-red-950 to-card">
          <CardTitle className="flex items-center gap-2 text-base">
            <Coins className="h-5 w-5 text-red-500" />
            Saldo disponível
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="text-4xl font-bold text-red-400">{credits}</p>
          <p className="mt-1 text-sm text-muted">
            anúncio{credits !== 1 ? "s" : ""} disponíve{credits !== 1 ? "is" : "l"}
          </p>
          <Button className="mt-4 w-full" asChild>
            <Link href="/precos">
              <ExternalLink className="h-4 w-4" />
              Comprar créditos
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Histórico</CardTitle>
          <CardDescription>Últimas movimentações de créditos</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted">
              Nenhuma movimentação registrada.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {transactions.map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {tx.description ?? tx.type}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDate(tx.created_at)}
                    </p>
                  </div>
                  <span
                    className={
                      tx.amount > 0
                        ? "text-sm font-semibold text-red-500"
                        : "text-sm font-semibold text-muted"
                    }
                  >
                    {tx.amount > 0 ? "+" : ""}
                    {tx.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { CreditsClient };
export type { CreditsClientProps };
