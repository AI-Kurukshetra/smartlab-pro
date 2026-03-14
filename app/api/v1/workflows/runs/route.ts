import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { advanceWorkflowRun, listWorkflowRuns, startWorkflowRun } from "@/lib/modules/workflows/service";

export const GET = withProtectedRoute(
  {
    permission: "workflows:read",
    auditAction: "workflows.runs.list",
    auditEntityType: "workflow_run",
  },
  async ({ request }) => {
    const orderId = request.nextUrl.searchParams.get("orderId") ?? undefined;
    return ok(listWorkflowRuns(orderId));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "workflows:write",
    requireMfa: true,
    auditAction: "workflows.run.start",
    auditEntityType: "workflow_run",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ workflowId: string; orderId: string }>;
    if (!body.workflowId || !body.orderId) {
      throw new ApiError(400, "VALIDATION_ERROR", "workflowId and orderId are required");
    }

    return ok(startWorkflowRun({ workflowId: body.workflowId, orderId: body.orderId }), { status: 201 });
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "workflows:write",
    requireMfa: true,
    auditAction: "workflows.run.advance",
    auditEntityType: "workflow_run",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ runId: string }>;
    if (!body.runId) {
      throw new ApiError(400, "VALIDATION_ERROR", "runId is required");
    }

    return ok(advanceWorkflowRun(body.runId));
  },
);
