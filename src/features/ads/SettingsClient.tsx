"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Coins, LogOut, Mail, User } from "lucide-react";
import { toast } from "sonner";

import { CreditBadge } from "@/components/CreditBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/utils";
import type { CreditTransaction, Profile } from "@/types";

interface SettingsClientProps {
  profile: Profile;
  credits: number;
  transactions: CreditTransaction[];
}

function SettingsClient({
  profile,
  credits,
  transactions,
}: SettingsClientProps) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState(profile.full_name ?? "");
  const [saving, setSaving] = React.useState(false);

  const handleSaveName = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName }),
      });
      if (!res.ok) throw new Error();
      toast.success("Nome atualizado.");
    } catch {
      toast.error("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (process.env.NEXT_PUBLIC_DEMO_AUTH === "true") {
        await fetch("/api/auth/demo-logout", { method: "POST" });
      } else {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } catch {
      // ignore
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Configurações
        </h1>
        <p className="mt-1 text-sm text-muted">
          Gerencie sua conta e preferências
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" />
            Perfil
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                value={profile.email}
                disabled
                className="pl-9"
              />
            </div>
          </div>
          <Button onClick={() => void handleSaveName()} disabled={saving}>
            Salvar alterações
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Coins className="h-4 w-4" />
            Créditos
          </CardTitle>
          <CardDescription>
            Cada anúncio completo consome 1 crédito
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CreditBadge credits={credits} />
          <Button variant="outline" asChild>
            <Link href="/app/creditos">Ver histórico</Link>
          </Button>
        </CardContent>
      </Card>

      {transactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico recente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between text-sm"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {tx.description ?? tx.type}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDate(tx.created_at)}
                  </p>
                </div>
                <span
                  className={
                    tx.amount > 0
                      ? "font-semibold text-red-500"
                      : "font-semibold text-muted"
                  }
                >
                  {tx.amount > 0 ? "+" : ""}
                  {tx.amount}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Separator />

      <Button
        variant="outline"
        className="w-full text-red-600 hover:text-red-700"
        onClick={() => void handleLogout()}
      >
        <LogOut className="h-4 w-4" />
        Sair da conta
      </Button>
    </div>
  );
}

export { SettingsClient };
export type { SettingsClientProps };
