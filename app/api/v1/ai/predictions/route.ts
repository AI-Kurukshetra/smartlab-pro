import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { generatePrediction, listPredictions } from "@/lib/modules/ai/service";

export const GET = withProtectedRoute(
  {
    permission: "ai:read",
    auditAction: "ai.predictions.list",
    auditEntityType: "ai_prediction",
  },
  async ({ request }) => {
    const modelPurpose =
      (request.nextUrl.searchParams.get("modelPurpose") as "equipment_failure_prediction" | "inventory_forecast" | null) ??
      undefined;
    const targetType = (request.nextUrl.searchParams.get("targetType") as "equipment" | "inventory_item" | null) ?? undefined;
    const targetId = request.nextUrl.searchParams.get("targetId") ?? undefined;

    return ok(listPredictions({ modelPurpose, targetType, targetId }));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "ai:write",
    requireMfa: true,
    auditAction: "ai.predictions.generate",
    auditEntityType: "ai_prediction",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      modelPurpose: "equipment_failure_prediction" | "inventory_forecast";
      targetType: "equipment" | "inventory_item";
      targetId: string;
      horizonDays: number;
    }>;

    if (!body.modelPurpose || !body.targetType || !body.targetId || body.horizonDays === undefined) {
      throw new ApiError(400, "VALIDATION_ERROR", "modelPurpose, targetType, targetId, and horizonDays are required");
    }

    return ok(
      generatePrediction({
        modelPurpose: body.modelPurpose,
        targetType: body.targetType,
        targetId: body.targetId,
        horizonDays: body.horizonDays,
      }),
      { status: 201 },
    );
  },
);
