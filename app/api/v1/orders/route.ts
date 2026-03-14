import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { createOrder, listOrders } from "@/lib/modules/orders/service";
import { findPatientById } from "@/lib/modules/patients/service";

export const GET = withProtectedRoute(
  {
    permission: "orders:read",
    auditAction: "orders.list",
    auditEntityType: "order",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const patientId = request.nextUrl.searchParams.get("patientId") ?? undefined;
    const all = listOrders({ patientId });
    const start = (page - 1) * pageSize;
    const data = all.slice(start, start + pageSize);

    return ok(data, { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "orders:write",
    requireMfa: true,
    auditAction: "orders.create",
    auditEntityType: "order",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      patientId: string;
      orderingPhysician: string;
      priority: "routine" | "urgent" | "stat";
      panelCode: string;
      notes: string;
    }>;

    if (!body.patientId || !body.orderingPhysician || !body.priority || !body.panelCode) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "patientId, orderingPhysician, priority, and panelCode are required",
      );
    }

    const patient = findPatientById(body.patientId);
    if (!patient) {
      throw new ApiError(404, "NOT_FOUND", "Patient not found");
    }

    const created = createOrder({
      patientId: body.patientId,
      orderingPhysician: body.orderingPhysician,
      priority: body.priority,
      panelCode: body.panelCode,
      ...(body.notes ? { notes: body.notes } : {}),
    });

    return ok(created, { status: 201 });
  },
);
