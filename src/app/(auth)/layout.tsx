import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-background px-4 py-12">
      <div className="mb-8">
        <Logo href="/" variant="brand" priority />
      </div>

      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}