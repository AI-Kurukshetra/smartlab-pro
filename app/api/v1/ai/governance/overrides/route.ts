import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listOverrides, overrideAnomaly } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "governance:read",
    auditAction: "ai.governance.overrides.list",
    auditEntityType: "ai_override",
  },
  async ({ request }) => {
    const anomalyId = request.nextUrl.searchParams.get("anomalyId") ?? undefined;
    return ok(listOverrides(anomalyId));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "governance:write",
    requireMfa: true,
    auditAction: "ai.governance.overrides.create",
    auditEntityType: "ai_override",
  },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{
      anomalyId: string;
      decision: "accept" | "reject";
      rationale: string;
    }>;

    if (!body.anomalyId || !body.decision || !body.rationale) {
      throw new ApiError(400, "VALIDATION_ERROR", "anomalyId, decision, and rationale are required");
    }

    return ok(
      overrideAnomaly({
        anomalyId: body.anomalyId,
        actorUserId: session.userId,
        decision: body.decision,
        rationale: body.rationale,
      }),
      { status: 201 },
    );
  },
);
