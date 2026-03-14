import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteMaintenance, findMaintenanceById, updateMaintenance } from "@/lib/modules/maintenance/service";

function idFrom(pathname: string) {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Maintenance id is required");
  }

  return id;
}

export const GET = withProtectedRoute({ auditAction: "maintenance.read", auditEntityType: "maintenance" }, async ({ request }) => {
  const row = findMaintenanceById(idFrom(request.nextUrl.pathname));
  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Maintenance record not found");
  }

  return ok(row);
});

export const PATCH = withProtectedRoute({ requireMfa: true, auditAction: "maintenance.update", auditEntityType: "maintenance" }, async ({ request }) => {
  const body = (await request.json()) as Partial<{
    equipmentId: string;
    equipmentName: string;
    frequencyDays: number;
    lastServiceAt: string;
    nextDueAt: string;
    status: "scheduled" | "completed" | "overdue";
    notes: string;
  }>;

  return ok(updateMaintenance(idFrom(request.nextUrl.pathname), body));
});

export const DELETE = withProtectedRoute({ requireMfa: true, auditAction: "maintenance.delete", auditEntityType: "maintenance" }, async ({ request }) => ok(deleteMaintenance(idFrom(request.nextUrl.pathname))));
