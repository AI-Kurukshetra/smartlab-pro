import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listConnectors, registerConnector } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.connectors.list",
    auditEntityType: "integration_connector",
  },
  async ({ request }) => {
    const type =
      (request.nextUrl.searchParams.get("type") as "fhir" | "instrument" | "reference_lab" | "notification" | null) ??
      undefined;

    return ok(listConnectors(type));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "integration.connector.register",
    auditEntityType: "integration_connector",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      name: string;
      type: "fhir" | "instrument" | "reference_lab" | "notification";
      vendor: string;
      status: "active" | "inactive";
    }>;

    if (!body.name || !body.type || !body.vendor) {
      throw new ApiError(400, "VALIDATION_ERROR", "name, type and vendor are required");
    }

    return ok(
      registerConnector({
        name: body.name,
        type: body.type,
        vendor: body.vendor,
        ...(body.status ? { status: body.status } : {}),
      }),
      { status: 201 },
    );
  },
);
