import { withPublicRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { Session } from "@/lib/core/auth/types";
import { registerUser } from "@/lib/modules/users/service";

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
  const body = (await request.json()) as Partial<{
    email: string;
    password: string;
    fullName: string;
    role: string;
  }>;

  if (!body.email?.trim()) {
    throw new ApiError(400, "VALIDATION_ERROR", "Email is required");
  }
  if (!body.password || body.password.length < 6) {
    throw new ApiError(400, "VALIDATION_ERROR", "Password must be at least 6 characters");
  }
  if (!body.fullName?.trim()) {
    throw new ApiError(400, "VALIDATION_ERROR", "Full name is required");
  }

  const user = registerUser({
    email: body.email,
    password: body.password,
    fullName: body.fullName,
    role: (body.role as Session["role"]) ?? undefined,
  });

  const session = createSession(user);
  const sessionHeader = Buffer.from(JSON.stringify(session), "utf8").toString("base64");

  return ok({ session, sessionHeader }, { status: 201 });
});
