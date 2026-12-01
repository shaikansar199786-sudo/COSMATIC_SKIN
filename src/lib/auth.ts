// Placeholder configuration for authentication helpers / sessions
export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export async function getSession(): Promise<{ user: SessionUser } | null> {
  // Placeholder: wire with NextAuth or JWT session verification
  return null;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getSession();
  return session?.user ?? null;
}

