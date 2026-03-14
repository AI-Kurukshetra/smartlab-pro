"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type DocumentRecord = {
  id: string;
  title: string;
  category: string;
  version: string;
  status: "active" | "archived";
  fileUrl: string;
  createdAt: string;
  updatedAt: string;
};

export default function DocumentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [doc, setDoc] = useState<DocumentRecord | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiRequest<DocumentRecord>(`/api/v1/documents/${params.id}`)
      .then((res) => setDoc(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const remove = async () => {
    try {
      await apiRequest(`/api/v1/documents/${params.id}`, { method: "DELETE" });
      push("Document deleted", "Document has been permanently removed.", "success");
      router.push("/documents");
    } catch (e) {
      push("Delete failed", (e as Error).message, "error");
    } finally {
      setConfirmDelete(false);
    }
  };

  if (loading) {
    return (
      <PageSection title="Document Details" subtitle="Loading document…">
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      </PageSection>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Document Details</p>
        <p className="mt-1 text-xs text-blue-700">View document metadata, access the file, or manage this record.</p>
      </div>

      <PageSection
        title="Document Details"
        subtitle="View and manage this document record."
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push("/documents")}>
            ← Back
          </Button>
        }
      >
        <ErrorText message={error} />

        {doc && (
          <>
            <Card className="p-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Title</p>
                  <p className="font-medium">{doc.title}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Category</p>
                  <Badge tone="info">{doc.category}</Badge>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Version</p>
                  <p className="font-medium font-mono text-sm">{doc.version}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Status</p>
                  <Badge tone={doc.status === "active" ? "success" : "default"}>{doc.status}</Badge>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">File</p>
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 underline break-all"
                  >
                    {doc.fileUrl}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Created</p>
                  <p className="text-sm">{new Date(doc.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--color-muted)]">Updated</p>
                  <p className="text-sm">{new Date(doc.updatedAt).toLocaleString()}</p>
                </div>
              </div>
            </Card>

            <div className="mt-4 flex gap-2">
              <Link href={`/documents/${params.id}/edit`}>
                <Button>Edit</Button>
              </Link>
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                Delete
              </Button>
            </div>

            <Modal
              open={confirmDelete}
              title="Delete document"
              description="This action cannot be undone. The document record will be permanently removed."
              onClose={() => setConfirmDelete(false)}
              onConfirm={remove}
              confirmLabel="Delete"
            />
          </>
        )}
      </PageSection>
    </div>
  );
}
