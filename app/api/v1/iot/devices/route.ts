import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listDevices, registerDevice } from "@/lib/modules/iot/service";

export const GET = withProtectedRoute(
  {
    permission: "iot:read",
    auditAction: "iot.devices.list",
    auditEntityType: "iot_device",
  },
  async ({ request }) => {
    const siteId = request.nextUrl.searchParams.get("siteId") ?? undefined;
    const status = (request.nextUrl.searchParams.get("status") as "online" | "offline" | "maintenance" | null) ?? undefined;
    return ok(listDevices({ siteId, status }));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "iot:write",
    requireMfa: true,
    auditAction: "iot.devices.register",
    auditEntityType: "iot_device",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      siteId: string;
      name: string;
      type: "analyzer" | "freezer" | "incubator" | "sensor";
      firmwareVersion: string;
      status: "online" | "offline" | "maintenance";
    }>;

    if (!body.siteId || !body.name || !body.type || !body.firmwareVersion) {
      throw new ApiError(400, "VALIDATION_ERROR", "siteId, name, type, and firmwareVersion are required");
    }

    return ok(
      registerDevice({
        siteId: body.siteId,
        name: body.name,
        type: body.type,
        firmwareVersion: body.firmwareVersion,
        ...(body.status ? { status: body.status } : {}),
      }),
      { status: 201 },
    );
  },
);
