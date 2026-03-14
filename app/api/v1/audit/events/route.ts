import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { listAuditEvents } from "@/lib/modules/audit/service";

export const GET = withProtectedRoute(
  {
    permission: "audit:read",
    requireMfa: true,
    auditAction: "audit.list",
    auditEntityType: "audit_event",
  },
  async () => {
    return ok(listAuditEvents(250));
  },
);
