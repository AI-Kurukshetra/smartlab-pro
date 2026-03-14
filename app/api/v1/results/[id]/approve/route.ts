import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { approveResult } from "@/lib/modules/results/service";

export const PATCH = withProtectedRoute(
  {
    permission: "results:write",
    requireMfa: true,
    auditAction: "results.approve",
    auditEntityType: "result",
  },
  async ({ request, session }) => {
    const id = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!id) {
      throw new ApiError(400, "VALIDATION_ERROR", "Result id is required");
    }

    return ok(
      approveResult({
        resultId: id,
        approverUserId: session.userId,
        approverRole: session.role,
      }),
    );
  },
);
