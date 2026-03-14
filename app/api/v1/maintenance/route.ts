import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createMaintenance, listMaintenance } from "@/lib/modules/maintenance/service";

export const GET = withProtectedRoute({ auditAction: "maintenance.list", auditEntityType: "maintenance" }, async () => ok(listMaintenance()));

export const POST = withProtectedRoute({ requireMfa: true, auditAction: "maintenance.create", auditEntityType: "maintenance" }, async ({ request }) => {
  const body = (await request.json()) as Partial<{
    equipmentId: string;
    equipmentName: string;
    frequencyDays: number;
    lastServiceAt: string;
    nextDueAt: string;
    status: "scheduled" | "completed" | "overdue";
    notes: string;
  }>;

  if (!body.equipmentId || !body.equipmentName || !body.frequencyDays || !body.nextDueAt) {
    throw new ApiError(400, "VALIDATION_ERROR", "equipmentId, equipmentName, frequencyDays, nextDueAt are required");
  }

  return ok(createMaintenance(body as { equipmentId: string; equipmentName: string; frequencyDays: number; lastServiceAt?: string; nextDueAt: string; status?: "scheduled" | "completed" | "overdue"; notes?: string }), { status: 201 });
});
