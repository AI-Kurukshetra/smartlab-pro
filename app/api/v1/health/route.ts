import { withPublicRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { getHealthReport } from "@/lib/core/observability/health";

export const GET = withPublicRoute(async () => {
  return ok(getHealthReport());
});
