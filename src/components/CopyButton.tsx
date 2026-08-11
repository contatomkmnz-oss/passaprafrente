"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

interface CopyButtonProps
  extends Omit<React.ComponentProps<typeof Button>, "onClick"> {
  text: string;
  successMessage?: string;
  showIcon?: boolean;
  onCopied?: () => void;
}

function CopyButton({
  text,
  successMessage = "Copiado.",
  showIcon = true,
  onCopied,
  className,
  variant = "outline",
  size = "icon",
  children,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(successMessage);
      onCopied?.();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar.");
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={children ? "default" : size}
      className={cn(className)}
      onClick={handleCopy}
      aria-label={copied ? "Copiado" : "Copiar"}
      {...props}
    >
      {children ?? (
        <>
          {showIcon &&
            (copied ? (
              <Check className="h-4 w-4 text-red-500" />
            ) : (
              <Copy className="h-4 w-4" />
            ))}
        </>
      )}
    </Button>
  );
}

export { CopyButton };
export type { CopyButtonProps };
