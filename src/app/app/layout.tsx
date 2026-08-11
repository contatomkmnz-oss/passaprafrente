import { AppShell } from "@/components/layout/AppShell";
import { getAppUser, getDemoSession } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/config/env";
import { getUserCredits } from "@/lib/credits/service";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let credits = 0;
  let profile = { name: "Conta", email: "" };

  if (!isSupabaseConfigured()) {
    const session = await getDemoSession();
    if (session) {
      credits = session.credits;
      profile = {
        name: session.full_name.split(" ")[0] || "Conta",
        email: session.email,
      };
    }
  } else {
    const user = await getAppUser();
    if (user) {
      profile = {
        name: user.full_name?.split(" ")[0] || "Conta",
        email: user.email,
      };
      try {
        credits = await getUserCredits(user.id);
      } catch {
        credits = 0;
      }
    }
  }

  return (
    <AppShell credits={credits} profile={profile}>
      {children}
    </AppShell>
  );
}
