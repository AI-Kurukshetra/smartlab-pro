import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import { deleteDocument, findDocumentById, updateDocument } from "@/lib/modules/documents/service";

function idFrom(pathname: string) {
  const id = pathname.split("/").pop();
  if (!id) {
    throw new ApiError(400, "VALIDATION_ERROR", "Document id is required");
  }

  return id;
}

export const GET = withProtectedRoute({ auditAction: "documents.read", auditEntityType: "document" }, async ({ request }) => {
  const row = findDocumentById(idFrom(request.nextUrl.pathname));
  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Document not found");
  }

  return ok(row);
});

export const PATCH = withProtectedRoute({ requireMfa: true, auditAction: "documents.update", auditEntityType: "document" }, async ({ request }) => {
  const body = (await request.json()) as Partial<{ title: string; category: string; version: string; fileUrl: string; status: "active" | "archived" }>;
  return ok(updateDocument(idFrom(request.nextUrl.pathname), body));
});

export const DELETE = withProtectedRoute({ requireMfa: true, auditAction: "documents.delete", auditEntityType: "document" }, async ({ request }) => ok(deleteDocument(idFrom(request.nextUrl.pathname))));
