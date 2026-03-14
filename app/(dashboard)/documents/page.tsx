"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ErrorText } from "@/components/domain/error-text";
import { Spinner } from "@/components/ui/spinner";

type Document = {
  id: string;
  title: string;
  category: string;
  version: string;
  fileUrl: string;
  status: "active" | "archived";
  createdAt?: string;
};

export default function DocumentsPage() {
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Document[]>("/api/v1/documents")
      .then((res) => setDocuments(res.data))
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Document Management</p>
        <p className="mt-1 text-xs text-blue-700">Centralized repository for Standard Operating Procedures, certifications, and regulatory documents. Maintain version control and ensure staff access to current documentation.</p>
      </div>

      <PageSection
        title="Documents"
        subtitle="SOPs, certifications, and regulatory documents"
        actions={
          <Button size="sm" onClick={() => router.push("/documents/create")}>
            + New Document
          </Button>
        }
      >
        <ErrorText message={error} />

        {loading ? (
          <div className="flex items-center justify-center py-12"><Spinner /></div>
        ) : (
          <DataTable
            columns={["Title", "Category", "Version", "Status", "Actions"]}
            rows={documents.map((doc) => [
              <span key={`${doc.id}-t`} className="font-medium">{doc.title}</span>,
              <Badge key={`${doc.id}-c`} tone="info">{doc.category}</Badge>,
              <code key={`${doc.id}-v`} className="text-xs font-mono">{doc.version}</code>,
              <Badge key={`${doc.id}-s`} tone={doc.status === "active" ? "success" : "default"}>{doc.status}</Badge>,
              <span key={`${doc.id}-a`} className="flex gap-2">
                <Link href={`/documents/${doc.id}`}>
                  <Button variant="ghost" size="sm">View</Button>
                </Link>
                <Link href={`/documents/${doc.id}/edit`}>
                  <Button variant="secondary" size="sm">Edit</Button>
                </Link>
              </span>,
            ])}
            emptyMessage="No documents uploaded yet."
          />
        )}
      </PageSection>
    </div>
  );
}
