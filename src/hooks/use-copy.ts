"use client";

import { useCallback, useState } from "react";

interface UseCopyOptions {
  successDurationMs?: number;
}

interface UseCopyResult {
  copied: boolean;
  copy: (text: string) => Promise<boolean>;
}

export function useCopy(options?: UseCopyOptions): UseCopyResult {
  const successDurationMs = options?.successDurationMs ?? 2000;
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), successDurationMs);
        return true;
      } catch {
        setCopied(false);
        return false;
      }
    },
    [successDurationMs],
  );

  return { copied, copy };
}
