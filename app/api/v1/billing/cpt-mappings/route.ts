import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listCptMappings, upsertCptMapping } from "@/lib/modules/billing/service";

export const GET = withProtectedRoute(
  {
    permission: "billing:read",
    auditAction: "billing.cpt_mappings.list",
    auditEntityType: "billing_cpt_mapping",
  },
  async ({ request }) => {
    const activeOnly = request.nextUrl.searchParams.get("activeOnly") === "true";
    return ok(listCptMappings(activeOnly));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "billing:write",
    requireMfa: true,
    auditAction: "billing.cpt_mappings.upsert",
    auditEntityType: "billing_cpt_mapping",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      testCode: string;
      cptCode: string;
      description: string;
      unitPrice: number;
      active: boolean;
    }>;

    if (!body.testCode || !body.cptCode || !body.description || body.unitPrice === undefined) {
      throw new ApiError(400, "VALIDATION_ERROR", "testCode, cptCode, description, and unitPrice are required");
    }

    return ok(
      upsertCptMapping({
        testCode: body.testCode,
        cptCode: body.cptCode,
        description: body.description,
        unitPrice: body.unitPrice,
        ...(body.active !== undefined ? { active: body.active } : {}),
      }),
      { status: 201 },
    );
  },
);
