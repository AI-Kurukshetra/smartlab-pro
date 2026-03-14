import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { parsePagination } from "@/lib/core/api/pagination";
import { listQcMeasurements, recordQcMeasurement } from "@/lib/modules/qc/service";
import { ApiError } from "@/lib/core/api/errors";

export const GET = withProtectedRoute(
  {
    permission: "qc:read",
    auditAction: "qc.measurements.list",
    auditEntityType: "quality_control",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const analyteCode = request.nextUrl.searchParams.get("analyteCode") ?? undefined;
    const all = listQcMeasurements(analyteCode);
    const data = all.slice((page - 1) * pageSize, page * pageSize);

    return ok(data, { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "qc:write",
    requireMfa: true,
    auditAction: "qc.measurement.create",
    auditEntityType: "quality_control",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      analyteCode: string;
      value: number;
      lowerLimit: number;
      upperLimit: number;
      measuredAt: string;
      instrumentId: string;
    }>;

    if (
      !body.analyteCode ||
      body.value === undefined ||
      body.lowerLimit === undefined ||
      body.upperLimit === undefined
    ) {
      throw new ApiError(400, "VALIDATION_ERROR", "analyteCode, value, lowerLimit, and upperLimit are required");
    }

    return ok(
      recordQcMeasurement({
        analyteCode: body.analyteCode,
        value: body.value,
        lowerLimit: body.lowerLimit,
        upperLimit: body.upperLimit,
        ...(body.measuredAt ? { measuredAt: body.measuredAt } : {}),
        ...(body.instrumentId ? { instrumentId: body.instrumentId } : {}),
      }),
      { status: 201 },
    );
  },
);
