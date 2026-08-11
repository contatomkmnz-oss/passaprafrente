import Link from "next/link";
import { Coins } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

interface CreditBadgeProps {
  credits: number;
  href?: "/precos" | "/app/creditos";
  className?: string;
  showIcon?: boolean;
}

function CreditBadge({
  credits,
  href = "/app/creditos",
  className,
  showIcon = true,
}: CreditBadgeProps) {
  const label =
    credits === 1
      ? "1 anúncio disponível"
      : `${credits} anúncios disponíveis`;

  const isLow = credits <= 1;

  return (
    <Link href={href} className={cn("inline-flex", className)}>
      <Badge
        variant={isLow ? "warning" : "success"}
        className="gap-1.5 px-3 py-1 transition-colors hover:opacity-90"
      >
        {showIcon && <Coins className="h-3.5 w-3.5" />}
        <span>{label}</span>
      </Badge>
    </Link>
  );
}

export { CreditBadge };
export type { CreditBadgeProps };
