"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ONBOARDING_CATEGORIES } from "@/config/constants";
import {
  ONBOARDING_COMPLETED,
  ONBOARDING_STARTED,
} from "@/lib/analytics";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface OnboardingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

function OnboardingDialog({
  open,
  onOpenChange,
  onComplete,
}: OnboardingDialogProps) {
  const [selected, setSelected] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      track(ONBOARDING_STARTED);
    }
  }, [open]);

  const submit = async (category: string | null) => {
    setLoading(true);
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      });
      track(ONBOARDING_COMPLETED, { category });
      onComplete?.();
      onOpenChange(false);
    } catch {
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>O que você costuma vender?</DialogTitle>
          <DialogDescription>
            Isso nos ajuda a personalizar sugestões de preço e anúncio.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2 py-2">
          {ONBOARDING_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              disabled={loading}
              onClick={() => setSelected(category)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                selected === category
                  ? "border-red-600 bg-red-950 text-red-300"
                  : "border-border bg-card text-foreground/80 hover:border-border",
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="ghost"
            disabled={loading}
            onClick={() => void submit(null)}
          >
            Pular
          </Button>
          <Button
            disabled={!selected || loading}
            onClick={() => selected && void submit(selected)}
          >
            Continuar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { OnboardingDialog };
export type { OnboardingDialogProps };
