import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listDeviceEvents, recordHeartbeat } from "@/lib/modules/iot/service";

export const GET = withProtectedRoute(
  {
    permission: "iot:read",
    auditAction: "iot.devices.heartbeat.list",
    auditEntityType: "iot_event",
  },
  async ({ request }) => {
    const deviceId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!deviceId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Device id is required");
    }

    return ok(listDeviceEvents(deviceId));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "iot:write",
    requireMfa: true,
    auditAction: "iot.devices.heartbeat.record",
    auditEntityType: "iot_event",
  },
  async ({ request }) => {
    const deviceId = request.nextUrl.pathname.split("/").slice(-2, -1)[0];
    if (!deviceId) {
      throw new ApiError(400, "VALIDATION_ERROR", "Device id is required");
    }

    const body = (await request.json()) as Partial<{
      firmwareVersion: string;
      status: "online" | "offline" | "maintenance";
      payload: unknown;
    }>;

    return ok(
      recordHeartbeat({
        deviceId,
        ...(body.firmwareVersion ? { firmwareVersion: body.firmwareVersion } : {}),
        ...(body.status ? { status: body.status } : {}),
        ...(body.payload !== undefined ? { payload: body.payload } : {}),
      }),
      { status: 201 },
    );
  },
);
