import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { parsePagination } from "@/lib/core/api/pagination";
import { createClaim, listClaims } from "@/lib/modules/billing/service";

export const GET = withProtectedRoute(
  {
    permission: "billing:read",
    auditAction: "billing.claims.list",
    auditEntityType: "billing_claim",
  },
  async ({ request }) => {
    const { page, pageSize } = parsePagination(request.nextUrl.searchParams);
    const invoiceId = request.nextUrl.searchParams.get("invoiceId") ?? undefined;
    const payer = request.nextUrl.searchParams.get("payer") ?? undefined;
    const status =
      (request.nextUrl.searchParams.get("status") as "queued" | "submitted" | "accepted" | "rejected" | null) ??
      undefined;

    const all = listClaims({ invoiceId, payer, status });
    const start = (page - 1) * pageSize;
    return ok(all.slice(start, start + pageSize), { meta: { page, pageSize, total: all.length } });
  },
);

export const POST = withProtectedRoute(
  {
    permission: "billing:write",
    requireMfa: true,
    auditAction: "billing.claims.create",
    auditEntityType: "billing_claim",
  },
  async ({ request }) => {
    const body = (await request.json()) as Partial<{ invoiceId: string; payer: string }>;

    if (!body.invoiceId || !body.payer) {
      throw new ApiError(400, "VALIDATION_ERROR", "invoiceId and payer are required");
    }

    return ok(createClaim({ invoiceId: body.invoiceId, payer: body.payer }), { status: 201 });
  },
);
