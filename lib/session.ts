import { cookies } from "next/headers";
import { randomUUID } from "crypto";

const SESSION_COOKIE = "session_id";

export function getOrCreateSessionId(): string {
  const cookieStore = cookies();
  const existing = cookieStore.get(SESSION_COOKIE)?.value;
  if (existing) {
    return existing;
  }

  const sessionId = randomUUID();
  cookieStore.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return sessionId;
}
