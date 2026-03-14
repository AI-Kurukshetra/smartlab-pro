import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { listFhirSyncs, syncFhirResource } from "@/lib/modules/integration/service";

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "integration.fhir.syncs.list",
    auditEntityType: "fhir_sync",
  },
  async ({ request }) => {
    const resourceType =
      (request.nextUrl.searchParams.get("resourceType") as
        | "Patient"
        | "ServiceRequest"
        | "Observation"
        | "DiagnosticReport"
        | null) ?? undefined;

    return ok(listFhirSyncs(resourceType));
  },
);

export const POST = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "integration.fhir.sync",
    auditEntityType: "fhir_sync",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      resourceType: "Patient" | "ServiceRequest" | "Observation" | "DiagnosticReport";
      internalId: string;
      externalId: string;
      direction: "inbound" | "outbound";
      payload: unknown;
    }>;

    if (!body.resourceType || !body.internalId) {
      throw new ApiError(400, "VALIDATION_ERROR", "resourceType and internalId are required");
    }

    return ok(
      syncFhirResource({
        resourceType: body.resourceType,
        internalId: body.internalId,
        ...(body.externalId ? { externalId: body.externalId } : {}),
        ...(body.direction ? { direction: body.direction } : {}),
        ...(body.payload !== undefined ? { payload: body.payload } : {}),
      }),
      { status: 201 },
    );
  },
);
