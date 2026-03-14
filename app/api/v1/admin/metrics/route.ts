import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getCounters } from "@/lib/core/observability/metrics";

export const GET = withProtectedRoute(
  {
    permission: "admin:read",
    requireMfa: true,
    auditAction: "metrics.read",
    auditEntityType: "metric",
  },
  async () => {
    return ok({ counters: getCounters() });
  },
);
