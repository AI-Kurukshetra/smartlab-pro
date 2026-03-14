import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { submitClaim } from "@/lib/modules/billing/service";

export const PATCH = withProtectedRoute(
  {
    permission: "billing:write",
    requireMfa: true,
    auditAction: "billing.claims.submit",
    auditEntityType: "billing_claim",
  },
  async ({ request }) => {
    const claimId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!claimId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Claim id is required");
    }

    return ok(submitClaim(claimId));
  },
);
