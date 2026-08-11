export const DEMO_AUTH_COOKIE = "ppf_demo_session";

export const DEMO_USER = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "maciel@passaprafrente.com",
  password: "passa123",
  full_name: "Maciel",
  credits: 30,
} as const;

export function isDemoAuthEnabled(): boolean {
  return (
    process.env.DEMO_AUTH === "true" ||
    process.env.NEXT_PUBLIC_DEMO_AUTH === "true" ||
    process.env.DEV_MODE === "true" ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL
  );
}

export type DemoSession = {
  id: string;
  email: string;
  full_name: string;
  credits: number;
};

export function parseDemoSession(
  raw: string | undefined | null,
): DemoSession | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as DemoSession;
    if (!data?.id || !data?.email) return null;
    return data;
  } catch {
    return null;
  }
}

export function createDemoSessionPayload(): string {
  const payload: DemoSession = {
    id: DEMO_USER.id,
    email: DEMO_USER.email,
    full_name: DEMO_USER.full_name,
    credits: DEMO_USER.credits,
  };
  return JSON.stringify(payload);
}

export function validateDemoCredentials(
  email: string,
  password: string,
): boolean {
  return (
    email.trim().toLowerCase() === DEMO_USER.email &&
    password === DEMO_USER.password
  );
}
