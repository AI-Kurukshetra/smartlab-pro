import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { retryInterfaceMessage } from "@/lib/modules/integration/service";

export const PATCH = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "integration.interfaces.message.retry",
    auditEntityType: "interface_message",
  },
  async ({ request }) => {
    const messageId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!messageId) {
      throw new ApiError(400, "VALIDATION_ERROR", "message id is required");
    }

    return ok(retryInterfaceMessage(messageId));
  },
);
