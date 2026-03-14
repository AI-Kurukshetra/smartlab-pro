import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deletePatient, findPatientById, updatePatient } from "@/lib/modules/patients/service";

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Patient id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  { permission: "patients:read", auditAction: "patients.read", auditEntityType: "patient" },
  async ({ request }) => {
    const patient = findPatientById(getId(request.nextUrl.pathname));
    if (!patient) {
      throw new ApiError(404, "NOT_FOUND", "Patient not found");
    }

    return ok(patient);
  },
);

export const PATCH = withProtectedRoute(
  { permission: "patients:write", requireMfa: true, auditAction: "patients.update", auditEntityType: "patient" },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ fullName: string; dateOfBirth: string; medicalRecordNumber: string }>;
    return ok(updatePatient(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  { permission: "patients:write", requireMfa: true, auditAction: "patients.delete", auditEntityType: "patient" },
  async ({ request }) => ok(deletePatient(getId(request.nextUrl.pathname))),
);
