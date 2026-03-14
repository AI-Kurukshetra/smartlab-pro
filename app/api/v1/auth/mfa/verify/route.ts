import { withPublicRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { completeMfaEnrollment } from "@/lib/modules/users/mfa-service";
import { findUserByEmail } from "@/lib/modules/users/service";

export const POST = withPublicRoute(async ({ request }) => {
  const body = (await request.json()) as Partial<{ email: string; enrollmentToken: string; code: string }>;

  if (!body.email || !body.enrollmentToken || !body.code) {
    throw new ApiError(400, "VALIDATION_ERROR", "email, enrollmentToken and code are required");
  }

  const user = findUserByEmail(body.email);
  if (!user || user.status !== "active") {
    throw new ApiError(404, "NOT_FOUND", "Active user not found");
  }

  const factor = completeMfaEnrollment(user.id, body.enrollmentToken, body.code);
  return ok({ enrolled: true, method: factor.method, enabledAt: factor.enabledAt });
});