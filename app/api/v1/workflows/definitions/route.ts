import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createWorkflowDefinition, listWorkflowDefinitions } from "@/lib/modules/workflows/service";

export const GET = withProtectedRoute(
  {
    permission: "workflows:read",
    auditAction: "workflows.definitions.list",
    auditEntityType: "workflow",
  },
  async () => {
    return ok(listWorkflowDefinitions());
  },
);

export const POST = withProtectedRoute(
  {
    permission: "workflows:write",
    requireMfa: true,
    auditAction: "workflows.definition.create",
    auditEntityType: "workflow",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      name: string;
      department: string;
      testType: string;
      stages: string[];
    }>;

    if (!body.name || !body.department || !body.testType || !body.stages || body.stages.length < 2) {
      throw new ApiError(400, "VALIDATION_ERROR", "name, department, testType and at least two stages are required");
    }

    return ok(
      createWorkflowDefinition({
        name: body.name,
        department: body.department,
        testType: body.testType,
        stages: body.stages,
      }),
      { status: 201 },
    );
  },
);
