import { NextRequest } from "next/server";
import { Session } from "@/lib/core/auth/types";

const SESSION_HEADER = "x-smartlab-session";

function decodeBase64Json(value: string): Session | null {
  try {
    const json = Buffer.from(value, "base64").toString("utf8");
    const parsed = JSON.parse(json) as Session;

    if (!parsed.userId || !parsed.role || !parsed.email || !parsed.lastAuthenticatedAt) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function getSession(request: NextRequest): Session | null {
  const encoded = request.headers.get(SESSION_HEADER);
  if (!encoded) {
    return null;
  }

  return decodeBase64Json(encoded);
}

export function getSessionHeaderName(): string {
  return SESSION_HEADER;
}
