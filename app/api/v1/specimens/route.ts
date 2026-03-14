import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { findOrderById } from "@/lib/modules/orders/service";
import { findPatientById } from "@/lib/modules/patients/service";
import { createSpecimen, listSpecimens } from "@/lib/modules/specimens/service";

export const GET = withProtectedRoute(
  {
    permission: "specimens:read",
    auditAction: "specimens.list",
    auditEntityType: "specimen",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const patientId = request.nextUrl.searchParams.get("patientId") ?? undefined;
    const orderId = request.nextUrl.searchParams.get("orderId") ?? undefined;
    const all = listSpecimens({ patientId, orderId });
    const start = (page - 1) * pageSize;
    const data = all.slice(start, start + pageSize);

    return ok(data, {
      meta: { page, pageSize, total: all.length },
    });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "specimens:write",
    requireMfa: true,
    auditAction: "specimens.create",
    auditEntityType: "specimen",
  },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{
      patientId: string;
      orderId: string;
      barcode: string;
      specimenType: string;
      collectedAt: string;
    }>;

    if (!body.patientId || !body.orderId || !body.barcode || !body.specimenType || !body.collectedAt) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "patientId, orderId, barcode, specimenType, and collectedAt are required",
      );
    }

    const patient = findPatientById(body.patientId);
    if (!patient) {
      throw new ApiError(404, "NOT_FOUND", "Patient not found");
    }

    const order = findOrderById(body.orderId);
    if (!order) {
      throw new ApiError(404, "NOT_FOUND", "Order not found");
    }

    if (order.patientId !== patient.id) {
      throw new ApiError(400, "VALIDATION_ERROR", "Order does not belong to provided patient");
    }

    const created = createSpecimen({
      patientId: body.patientId,
      orderId: body.orderId,
      barcode: body.barcode,
      specimenType: body.specimenType,
      collectedAt: body.collectedAt,
      actorUserId: session.userId,
    });

    return ok(created, { status: 201 });
  },
);
