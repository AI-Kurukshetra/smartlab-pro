import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteInstrument, findInstrumentById, updateInstrument } from "@/lib/modules/instruments/service";

function getId(pathname: string): string {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Instrument id is required");
  }

  return id;
}

export const GET = withProtectedRoute(
  {
    permission: "integration:read",
    auditAction: "instruments.read",
    auditEntityType: "instrument",
  },
  async ({ request }) => {
    const instrument = findInstrumentById(getId(request.nextUrl.pathname));
    if (!instrument) {
      throw new ApiError(404, "NOT_FOUND", "Instrument not found");
    }

    return ok(instrument);
  },
);

export const PATCH = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "instruments.update",
    auditEntityType: "instrument",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      name: string;
      department: string;
      model: string;
      vendor: string;
      status: "active" | "maintenance" | "inactive";
      bidirectional: boolean;
      lastSeenAt: string;
    }>;

    return ok(updateInstrument(getId(request.nextUrl.pathname), body));
  },
);

export const DELETE = withProtectedRoute(
  {
    permission: "integration:write",
    requireMfa: true,
    auditAction: "instruments.delete",
    auditEntityType: "instrument",
  },
  async ({ request }) => {
    deleteInstrument(getId(request.nextUrl.pathname));
    return ok({ deleted: true });
  },
);