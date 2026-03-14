import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { detectResultAnomalies, listAnomalies } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "ai:read",
    auditAction: "ai.anomalies.list",
    auditEntityType: "ai_anomaly",
  },
  async ({ request }) => {
    const status = (request.nextUrl.searchParams.get("status") as "open" | "overridden" | "confirmed" | null) ?? undefined;
    return ok(listAnomalies(status));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "ai:write",
    requireMfa: true,
    auditAction: "ai.anomalies.detect",
    auditEntityType: "ai_anomaly",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ minimumScore: number }>;
    if (body.minimumScore !== undefined && (body.minimumScore < 0 || body.minimumScore > 1)) {
      throw new ApiError(400, "VALIDATION_ERROR", "minimumScore must be between 0 and 1");
    }

    return ok(detectResultAnomalies({ ...(body.minimumScore !== undefined ? { minimumScore: body.minimumScore } : {}) }));
  },
);
