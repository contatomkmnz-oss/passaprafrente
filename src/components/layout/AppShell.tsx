"use client";

import { AppHeader } from "@/components/layout/AppHeader";
import { DesktopSidebar } from "@/components/layout/DesktopSidebar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { cn } from "@/lib/utils/cn";
import { usePathname } from "next/navigation";

type AppShellProps = {
  children: React.ReactNode;
  credits: number;
  profile: {
    name: string;
    email: string;
  };
};

export function AppShell({ children, credits, profile }: AppShellProps) {
  const pathname = usePathname();
  const isWide =
    pathname === "/app" || pathname === "/app/anuncios/novo";

  return (
    <div className="flex min-h-full bg-[#050505]">
      <DesktopSidebar credits={credits} profile={profile} />

      <div className="flex min-h-full min-w-0 flex-1 flex-col">
        <AppHeader credits={credits} />

        <main className="flex-1 pb-20 lg:pb-0">
          <div
            className={cn(
              "mx-auto px-4 py-5 sm:px-6 lg:py-6",
              isWide ? "max-w-[1400px]" : "max-w-5xl",
            )}
          >
            {children}
          </div>
        </main>

        <MobileBottomNav />
      </div>
    </div>
  );
}
