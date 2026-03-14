import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listAiModels, registerAiModel } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "governance:read",
    auditAction: "ai.governance.models.list",
    auditEntityType: "ai_model",
  },
  async ({ request }) => {
    const status = (request.nextUrl.searchParams.get("status") as "draft" | "validated" | "retired" | null) ?? undefined;
    return ok(listAiModels(status));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "governance:write",
    requireMfa: true,
    auditAction: "ai.governance.models.register",
    auditEntityType: "ai_model",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      name: string;
      purpose: "anomaly_detection" | "equipment_failure_prediction" | "inventory_forecast" | "nlp_coding" | "narrative_generation";
      version: string;
    }>;

    if (!body.name || !body.purpose || !body.version) {
      throw new ApiError(400, "VALIDATION_ERROR", "name, purpose, and version are required");
    }

    return ok(registerAiModel({ name: body.name, purpose: body.purpose, version: body.version }), { status: 201 });
  },
);
