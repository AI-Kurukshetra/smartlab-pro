import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { acknowledgeAlert } from "@/lib/modules/alerts/service";

export const PATCH = withProtectedRoute(
  {
    permission: "alerts:write",
    requireMfa: true,
    auditAction: "alerts.acknowledge",
    auditEntityType: "alert",
  },
  async ({ request, session }) => {
    const id = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!id) {
      throw new ApiError(400, "VALIDATION_ERROR", "Alert id is required");
    }

    return ok(acknowledgeAlert(id, session.userId));
  },
);
