import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { generateWorklist, listWorklists } from "@/lib/modules/batches/service";

export const GET = withProtectedRoute(
  {
    permission: "batches:read",
    auditAction: "batches.worklists.list",
    auditEntityType: "batch_worklist",
  },
  async () => {
    return ok(listWorklists());
  },
);

export const POST = withProtectedRoute(
  {
    permission: "batches:write",
    requireMfa: true,
    auditAction: "batches.worklist.generate",
    auditEntityType: "batch_worklist",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ priority: "routine" | "urgent" | "stat"; panelCode: string }>;

    return ok(
      generateWorklist({
        ...(body.priority ? { priority: body.priority } : {}),
        ...(body.panelCode ? { panelCode: body.panelCode } : {}),
      }),
      { status: 201 },
    );
  },
);
