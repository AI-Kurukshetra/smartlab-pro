import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteSpecimen, findSpecimenById, SpecimenStatus, updateSpecimen } from "@/lib/modules/specimens/service";

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Specimen id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  { permission: "specimens:read", auditAction: "specimens.read", auditEntityType: "specimen" },
  async ({ request }) => {
    const specimen = findSpecimenById(getId(request.nextUrl.pathname));
    if (!specimen) {
      throw new ApiError(404, "NOT_FOUND", "Specimen not found");
    }

    return ok(specimen);
  },
);

export const PATCH = withProtectedRoute(
  { permission: "specimens:write", requireMfa: true, auditAction: "specimens.update", auditEntityType: "specimen" },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{
      patientId: string;
      orderId: string;
      barcode: string;
      specimenType: string;
      collectedAt: string;
      status: SpecimenStatus;
      note: string;
    }>;

    return ok(
      updateSpecimen({
        specimenId: getId(request.nextUrl.pathname),
        actorUserId: session.userId,
        ...body,
      }),
    );
  },
);

export const DELETE = withProtectedRoute(
  { permission: "specimens:write", requireMfa: true, auditAction: "specimens.delete", auditEntityType: "specimen" },
  async ({ request }) => ok(deleteSpecimen(getId(request.nextUrl.pathname))),
);
