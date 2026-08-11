"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pricingHref?: string;
}

function UpgradeModal({
  open,
  onOpenChange,
  pricingHref = "/precos",
}: UpgradeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-red-950 ring-1 ring-red-900 sm:mx-0">
            <Sparkles className="h-6 w-6 text-red-500" />
          </div>
          <DialogTitle>Você ficou sem anúncios disponíveis</DialogTitle>
          <DialogDescription>
            Adquira mais créditos para continuar gerando anúncios completos com
            preço sugerido e respostas para negociação.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Agora não
          </Button>
          <Button asChild>
            <Link href={pricingHref}>Ver planos</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { UpgradeModal };
export type { UpgradeModalProps };
