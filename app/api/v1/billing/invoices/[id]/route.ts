import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { findInvoiceById } from "@/lib/modules/billing/service";

export const GET = withProtectedRoute(
  {
    permission: "billing:read",
    auditAction: "billing.invoices.read",
    auditEntityType: "billing_invoice",
  },
  async ({ request }) => {
    const segments = request.nextUrl.pathname.split("/");
    const id = segments[segments.length - 1];
    if (!id) throw new ApiError(400, "VALIDATION_ERROR", "Invoice id is required");

    const invoice = findInvoiceById(id);
    if (!invoice) throw new ApiError(404, "NOT_FOUND", "Invoice not found");
    return ok(invoice);
  },
);
