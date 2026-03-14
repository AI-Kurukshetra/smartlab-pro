import { withPublicRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { beginMfaEnrollment, getMfaFactorStatus } from "@/lib/modules/users/mfa-service";
import { findUserByEmail } from "@/lib/modules/users/service";

export const POST = withPublicRoute(async ({ request }) => {
  const body = (await request.json()) as Partial<{ email: string }>;
  if (!body.email) {
    throw new ApiError(400, "VALIDATION_ERROR", "email is required");
  }

  const user = findUserByEmail(body.email);
  if (!user || user.status !== "active") {
    throw new ApiError(404, "NOT_FOUND", "Active user not found");
  }

  const status = getMfaFactorStatus(user.id);
  if (status.enrolled) {
    throw new ApiError(409, "CONFLICT", "MFA is already enrolled for this user");
  }

  return ok(beginMfaEnrollment(user.id, user.email), { status: 201 });
});