import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getSessionHeaderName } from "@/lib/core/auth/session";
import { isSessionStale } from "@/lib/core/auth/policies";

export const GET = withProtectedRoute(
  {
    auditAction: "session.view",
    auditEntityType: "session",
  },
  async ({ session }) => {
    return ok({
      userId: session.userId,
      email: session.email,
      role: session.role,
      mfaVerified: session.mfaVerified,
      stale: isSessionStale(session.lastAuthenticatedAt),
      authHeader: getSessionHeaderName(),
    });
  },
);
