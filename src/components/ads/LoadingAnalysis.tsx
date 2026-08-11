"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const DEFAULT_STEPS = [
  "Analisando fotos...",
  "Identificando produto...",
  "Calculando preço...",
  "Preparando anúncio...",
];

interface LoadingAnalysisProps {
  step?: number;
  autoAdvance?: boolean;
  intervalMs?: number;
  steps?: string[];
  className?: string;
}

function LoadingAnalysis({
  step: controlledStep,
  autoAdvance = true,
  intervalMs = 1800,
  steps = DEFAULT_STEPS,
  className,
}: LoadingAnalysisProps) {
  const [internalStep, setInternalStep] = React.useState(0);
  const step =
    controlledStep !== undefined ? controlledStep : internalStep;

  React.useEffect(() => {
    if (!autoAdvance || controlledStep !== undefined) return;

    const timer = window.setInterval(() => {
      setInternalStep((prev) =>
        prev < steps.length - 1 ? prev + 1 : prev,
      );
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [autoAdvance, controlledStep, intervalMs, steps.length]);

  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-12 text-center shadow-sm",
        className,
      )}
    >
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-950 ring-1 ring-red-900">
        <Loader2 className="h-7 w-7 animate-spin text-red-500" />
      </div>

      <h3 className="text-lg font-semibold text-foreground">
        Aguarde um momento
      </h3>
      <p className="mt-2 text-sm text-muted">
        Estamos preparando tudo para você
      </p>

      <div className="mt-8 w-full max-w-xs space-y-4">
        <Progress value={progress} className="h-1.5" />

        <ul className="space-y-2 text-left">
          {steps.map((label, index) => {
            const isDone = index < step;
            const isCurrent = index === step;

            return (
              <li
                key={label}
                className={cn(
                  "flex items-center gap-2 text-sm transition-colors",
                  isDone && "text-red-400",
                  isCurrent && "font-medium text-foreground",
                  !isDone && !isCurrent && "text-muted-foreground",
                )}
              >
                {isDone ? (
                  <Check className="h-4 w-4 shrink-0 text-red-500" />
                ) : isCurrent ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-red-500" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-border" />
                )}
                {label}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export { LoadingAnalysis, DEFAULT_STEPS };
export type { LoadingAnalysisProps };
