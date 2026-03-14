import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { validateAiModel } from "@/lib/modules/ai/service";

export const PATCH = withProtectedRoute(
  {
    permission: "governance:write",
    requireMfa: true,
    auditAction: "ai.governance.models.validate",
    auditEntityType: "ai_model",
  },
  async ({ request }) => {
    const modelId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!modelId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Model id is required");
    }

    const body = (await request.json()) as Partial<{ validationScore: number }>;
    if (body.validationScore === undefined) {
      throw new ApiError(400, "VALIDATION_ERROR", "validationScore is required");
    }

    return ok(validateAiModel(modelId, body.validationScore));
  },
);
