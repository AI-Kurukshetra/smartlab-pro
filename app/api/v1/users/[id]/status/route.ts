import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { updateUserStatus } from "@/lib/modules/users/service";

export const PATCH = withProtectedRoute(
  {
    permission: "users:write",
    requireMfa: true,
    auditAction: "users.status.update",
    auditEntityType: "user",
  },
  async ({ request }) => {
    const userId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!userId) {
      throw new ApiError(400, "VALIDATION_ERROR", "User id is required");
    }

    const body = (await request.json()) as Partial<{ status: "active" | "disabled" }>;
    if (!body.status) {
      throw new ApiError(400, "VALIDATION_ERROR", "status is required");
    }

    return ok(updateUserStatus(userId, body.status));
  },
);
