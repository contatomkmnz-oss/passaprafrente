"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loginSchema } from "@/validations";

const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO_AUTH === "true";
const DEMO_EMAIL = "maciel@passaprafrente.com";
const DEMO_PASSWORD = "passa123";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/app";

  const [email, setEmail] = useState(DEMO_ENABLED ? DEMO_EMAIL : "");
  const [password, setPassword] = useState(DEMO_ENABLED ? DEMO_PASSWORD : "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        toast.error(issue.message);
      }
      return;
    }

    setLoading(true);

    try {
      if (DEMO_ENABLED) {
        const res = await fetch("/api/auth/demo-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          toast.error(data.error ?? "Nao foi possivel entrar.");
          return;
        }
      } else {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error(
            error.message === "Invalid login credentials"
              ? "E-mail ou senha incorretos."
              : error.message,
          );
          return;
        }
      }

      toast.success("Login realizado.");
      router.push(redirectTo);
      router.refresh();
    } catch {
      toast.error("Nao foi possivel entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entrar</CardTitle>
        <CardDescription>
          Acesse sua conta para criar e gerenciar anuncios.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {DEMO_ENABLED && (
            <div className="rounded-xl border border-red-800 bg-red-950/50 p-3 text-xs text-red-300">
              <p className="font-medium text-red-200">Conta demo pronta</p>
              <p className="mt-1">E-mail: {DEMO_EMAIL}</p>
              <p>Senha: {DEMO_PASSWORD}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="********"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={loading}
              required
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>

          <Button type="button" variant="outline" className="w-full" disabled>
            Google — Em breve
          </Button>

          <p className="text-center text-sm text-muted">
            Nao tem conta?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-muted">Carregando...</div>}>
      <LoginForm />
    </Suspense>
  );
}
