"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STEPS = [
  { id: 1, label: "Fotos" },
  { id: 2, label: "Identificação" },
  { id: 3, label: "Preço sugerido" },
  { id: 4, label: "Anúncio pronto" },
] as const;

type WizardStepperProps = {
  current: 1 | 2 | 3 | 4;
  className?: string;
};

export function WizardStepper({ current, className }: WizardStepperProps) {
  return (
    <ol
      className={cn(
        "flex flex-wrap items-center gap-2 sm:gap-3",
        className,
      )}
    >
      {STEPS.map((step, index) => {
        const done = step.id < current;
        const active = step.id === current;
        return (
          <li key={step.id} className="flex items-center gap-2 sm:gap-3">
            {index > 0 && (
              <span
                className={cn(
                  "hidden h-px w-6 sm:block sm:w-8",
                  done || active ? "bg-red-600/60" : "bg-white/10",
                )}
              />
            )}
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                  active && "bg-[#e60000] text-white shadow-lg shadow-red-950/50",
                  done && "bg-red-950 text-red-300 ring-1 ring-red-800",
                  !active && !done && "bg-white/5 text-neutral-500",
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : step.id}
              </span>
              <span
                className={cn(
                  "text-sm font-medium",
                  active ? "text-white" : done ? "text-neutral-300" : "text-neutral-500",
                )}
              >
                {step.label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
