import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { getTemperatureSummary, listTemperatures, recordTemperature } from "@/lib/modules/equipment/service";

export const GET = withProtectedRoute(
  {
    permission: "equipment:read",
    auditAction: "equipment.temperature.list",
    auditEntityType: "equipment",
  },
  async ({ request }) => {
    const equipmentId = request.nextUrl.searchParams.get("equipmentId") ?? undefined;
    const outOfRange = request.nextUrl.searchParams.get("outOfRange") === "true" ? true : undefined;

    return ok({
      summary: getTemperatureSummary(),
      readings: listTemperatures({ equipmentId, ...(outOfRange ? { inRange: false } : {}) }),
    });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "equipment:write",
    requireMfa: true,
    auditAction: "equipment.temperature.record",
    auditEntityType: "equipment",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      equipmentId: string;
      location: string;
      celsius: number;
      minCelsius: number;
      maxCelsius: number;
      recordedAt: string;
    }>;

    if (
      !body.equipmentId ||
      !body.location ||
      body.celsius === undefined ||
      body.minCelsius === undefined ||
      body.maxCelsius === undefined
    ) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "equipmentId, location, celsius, minCelsius and maxCelsius are required",
      );
    }

    return ok(
      recordTemperature({
        equipmentId: body.equipmentId,
        location: body.location,
        celsius: body.celsius,
        minCelsius: body.minCelsius,
        maxCelsius: body.maxCelsius,
        ...(body.recordedAt ? { recordedAt: body.recordedAt } : {}),
      }),
      { status: 201 },
    );
  },
);
