"use client";

import { CopyButton } from "@/components/CopyButton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface NegotiationResponseCardProps {
  title: string;
  text: string;
  variant?: "firm" | "balanced" | "quick_close";
  className?: string;
}

const variantStyles: Record<
  NonNullable<NegotiationResponseCardProps["variant"]>,
  string
> = {
  firm: "border-l-red-600",
  balanced: "border-l-amber-500",
  quick_close: "border-l-blue-500",
};

function NegotiationResponseCard({
  title,
  text,
  variant = "balanced",
  className,
}: NegotiationResponseCardProps) {
  return (
    <Card className={cn("border-l-4", variantStyles[variant], className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-semibold">{title}</CardTitle>
          <CopyButton text={text} size="sm" variant="ghost" />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-foreground/80">{text}</p>
      </CardContent>
    </Card>
  );
}

export { NegotiationResponseCard };
export type { NegotiationResponseCardProps };
