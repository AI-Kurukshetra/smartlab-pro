import { withPublicRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { Session } from "@/lib/core/auth/types";
import { authenticateUser } from "@/lib/modules/users/service";

function createSession(user: { id: string; email: string; role: string; fullName: string }): Session {
  return {
    userId: user.id,
    email: user.email,
    role: user.role as Session["role"],
    fullName: user.fullName,
    mfaVerified: true,
    lastAuthenticatedAt: new Date().toISOString(),
  };
}

export const POST = withPublicRoute(async ({ request }) => {
  const body = (await request.json()) as Partial<{ email: string; password: string }>;

  if (!body.email?.trim()) {
    throw new ApiError(400, "VALIDATION_ERROR", "Email is required");
  }

  if (!body.password) {
    throw new ApiError(400, "VALIDATION_ERROR", "Password is required");
  }

  const user = authenticateUser(body.email, body.password);
  const session = createSession(user);
  const sessionHeader = Buffer.from(JSON.stringify(session), "utf8").toString("base64");

  return ok({ session, sessionHeader });
});
