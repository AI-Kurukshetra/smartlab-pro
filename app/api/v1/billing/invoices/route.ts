import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { createInvoice, listInvoices } from "@/lib/modules/billing/service";

export const GET = withProtectedRoute(
  {
    permission: "billing:read",
    auditAction: "billing.invoices.list",
    auditEntityType: "billing_invoice",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const patientId = request.nextUrl.searchParams.get("patientId") ?? undefined;
    const orderId = request.nextUrl.searchParams.get("orderId") ?? undefined;
    const locationId = request.nextUrl.searchParams.get("locationId") ?? undefined;
    const status =
      (request.nextUrl.searchParams.get("status") as "draft" | "issued" | "paid" | null) ?? undefined;

    const all = listInvoices({ patientId, orderId, locationId, status });
    const start = (page - 1) * pageSize;
    return ok(all.slice(start, start + pageSize), { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "billing:write",
    requireMfa: true,
    auditAction: "billing.invoices.create",
    auditEntityType: "billing_invoice",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{
      orderId: string;
      patientId: string;
      locationId: string;
      testCodes: string[];
    }>;

    if (!body.orderId || !body.patientId || !body.locationId || !body.testCodes) {
      throw new ApiError(400, "VALIDATION_ERROR", "orderId, patientId, locationId, and testCodes are required");
    }

    return ok(
      createInvoice({
        orderId: body.orderId,
        patientId: body.patientId,
        locationId: body.locationId,
        testCodes: body.testCodes,
      }),
      { status: 201 },
    );
  },
);
