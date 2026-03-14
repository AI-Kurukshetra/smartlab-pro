import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { createPatient, listPatients } from "@/lib/modules/patients/service";

export const GET = withProtectedRoute(
  {
    permission: "patients:read",
    auditAction: "patients.list",
    auditEntityType: "patient",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const all = listPatients();
    const start = (page - 1) * pageSize;
    const data = all.slice(start, start + pageSize);

    return ok(data, {
      meta: {
        page,
        pageSize,
        total: all.length,
      },
    });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "patients:write",
    requireMfa: true,
    auditAction: "patients.create",
    auditEntityType: "patient",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      fullName: string;
      dateOfBirth: string;
      medicalRecordNumber: string;
    }>;

    if (!body.fullName || !body.dateOfBirth || !body.medicalRecordNumber) {
      throw new ApiError(400, "VALIDATION_ERROR", "fullName, dateOfBirth, and medicalRecordNumber are required");
    }

    const created = createPatient({
      fullName: body.fullName,
      dateOfBirth: body.dateOfBirth,
      medicalRecordNumber: body.medicalRecordNumber,
    });

    return ok(created, { status: 201 });
  },
);
