import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { importInstrumentResult } from "@/lib/modules/integration/service";

export const POST = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "integration.instrument.import",
    auditEntityType: "instrument_message",
  },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{
      connectorId: string;
      orderId: string;
      specimenId: string;
      analyteCode: string;
      value: string;
      unit: string;
      referenceRange: string;
    }>;

    if (!body.connectorId || !body.orderId || !body.specimenId || !body.analyteCode || !body.value) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "connectorId, orderId, specimenId, analyteCode and value are required",
      );
    }

    return ok(
      importInstrumentResult({
        connectorId: body.connectorId,
        orderId: body.orderId,
        specimenId: body.specimenId,
        analyteCode: body.analyteCode,
        value: body.value,
        ...(body.unit ? { unit: body.unit } : {}),
        ...(body.referenceRange ? { referenceRange: body.referenceRange } : {}),
        operatorUserId: session.userId,
      }),
      { status: 201 },
    );
  },
);
