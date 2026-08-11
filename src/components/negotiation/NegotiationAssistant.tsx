"use client";

import * as React from "react";
import { MessageSquare, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { NegotiationResponseCard } from "@/components/negotiation/NegotiationResponseCard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { NEGOTIATION_USED } from "@/lib/analytics";
import { track } from "@/lib/analytics";
import type { NegotiationSuggestion } from "@/types";

interface NegotiationAssistantProps {
  adId: string;
  className?: string;
}

function NegotiationAssistant({ adId, className }: NegotiationAssistantProps) {
  const [message, setMessage] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [suggestions, setSuggestions] =
    React.useState<NegotiationSuggestion | null>(null);

  const handleGenerate = async () => {
    if (!message.trim()) {
      toast.error("Cole a mensagem do comprador.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ai/negotiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adId, buyerMessage: message.trim() }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Não foi possível gerar respostas.");
      }

      const data = (await res.json()) as {
        suggestions: NegotiationSuggestion;
      };
      setSuggestions(data.suggestions);
      track(NEGOTIATION_USED, { adId });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao gerar respostas.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-red-500" />
          <CardTitle className="text-base">Assistente de negociação</CardTitle>
        </div>
        <CardDescription>
          Cole a mensagem do comprador e receba sugestões de resposta
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder="Ex: Aceita R$ 1.500? Preciso para amanhã..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />
          <Button
            type="button"
            className="w-full"
            onClick={handleGenerate}
            disabled={loading}
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Gerando..." : "Me ajude a responder"}
          </Button>
        </div>

        {suggestions && (
          <div className="space-y-3">
            <NegotiationResponseCard
              title="Firme"
              text={suggestions.firm}
              variant="firm"
            />
            <NegotiationResponseCard
              title="Equilibrada"
              text={suggestions.balanced}
              variant="balanced"
            />
            <NegotiationResponseCard
              title="Fechar rápido"
              text={suggestions.quick_close}
              variant="quick_close"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { NegotiationAssistant };
export type { NegotiationAssistantProps };
