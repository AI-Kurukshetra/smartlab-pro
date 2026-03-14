import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { findClaimById } from "@/lib/modules/billing/service";

export const GET = withProtectedRoute(
  {
    permission: "billing:read",
    auditAction: "billing.claims.read",
    auditEntityType: "billing_claim",
  },
  async ({ request }) => {
    const segments = request.nextUrl.pathname.split("/");
    const id = segments[segments.length - 1];
    if (!id) throw new ApiError(400, "VALIDATION_ERROR", "Claim id is required");

    const claim = findClaimById(id);
    if (!claim) throw new ApiError(404, "NOT_FOUND", "Claim not found");
    return ok(claim);
  },
);
