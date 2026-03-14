import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { reconcileReferenceLabSendout } from "@/lib/modules/integration/service";

export const PATCH = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "integration.reference_lab.sendout.reconcile",
    auditEntityType: "reference_lab_sendout",
  },
  async ({ request }) => {
    const sendoutId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!sendoutId) {
      throw new ApiError(400, "VALIDATION_ERROR", "sendout id is required");
    }

    const body = (await request.json()) as Partial<{ resultSummary: string; markReceived: boolean }>;
    if (!body.resultSummary) {
      throw new ApiError(400, "VALIDATION_ERROR", "resultSummary is required");
    }

    return ok(
      reconcileReferenceLabSendout({
        sendoutId,
        resultSummary: body.resultSummary,
        ...(body.markReceived !== undefined ? { markReceived: body.markReceived } : {}),
      }),
    );
  },
);
