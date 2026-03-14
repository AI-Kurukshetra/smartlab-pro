import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { createDocument, listDocuments } from "@/lib/modules/documents/service";

export const GET = withProtectedRoute({ auditAction: "documents.list", auditEntityType: "document" }, async () => ok(listDocuments()));

export const POST = withProtectedRoute({ requireMfa: true, auditAction: "documents.create", auditEntityType: "document" }, async ({ request }) => {
  const body = (await request.json()) as Partial<{ title: string; category: string; version: string; fileUrl: string; status: "active" | "archived" }>;
  if (!body.title || !body.category || !body.version || !body.fileUrl) {
    throw new ApiError(400, "VALIDATION_ERROR", "title, category, version and fileUrl are required");
  }

  return ok(createDocument(body as { title: string; category: string; version: string; fileUrl: string; status?: "active" | "archived" }), { status: 201 });
});
