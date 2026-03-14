import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createInstrument, listInstruments } from "@/lib/modules/instruments/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "instruments.list",
    auditEntityType: "instrument",
  },
  async ({ request }) => {
    const status =
      (request.nextUrl.searchParams.get("status") as "active" | "maintenance" | "inactive" | null) ??
      undefined;
    const department = request.nextUrl.searchParams.get("department") ?? undefined;
    return ok(listInstruments({ status, department }));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "instruments.create",
    auditEntityType: "instrument",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      code: string;
      name: string;
      department: string;
      model: string;
      vendor: string;
      status: "active" | "maintenance" | "inactive";
      bidirectional: boolean;
    }>;

    if (!body.code || !body.name || !body.department || !body.model || !body.vendor) {
      throw new ApiError(400, "VALIDATION_ERROR", "code, name, department, model and vendor are required");
    }

    return ok(
      createInstrument({
        code: body.code,
        name: body.name,
        department: body.department,
        model: body.model,
        vendor: body.vendor,
        ...(body.status ? { status: body.status } : {}),
        ...(body.bidirectional !== undefined ? { bidirectional: body.bidirectional } : {}),
      }),
      { status: 201 },
    );
  },
);