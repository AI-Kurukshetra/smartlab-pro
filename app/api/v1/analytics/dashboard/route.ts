import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getEnterpriseAnalytics } from "@/lib/modules/analytics/service";

export const GET = withProtectedRoute(
  {
    permission: "analytics:read",
    auditAction: "analytics.dashboard.read",
    auditEntityType: "analytics_snapshot",
  },
  async ({ request }) => {
    const locationId = request.nextUrl.searchParams.get("locationId") ?? undefined;
    return ok(getEnterpriseAnalytics({ ...(locationId ? { locationId } : {}) }));
  },
);
