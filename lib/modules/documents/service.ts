import { ApiError } from "@/lib/core/api/errors";

export type DocumentRecord = {
  id: string;
  title: string;
  category: string;
  version: string;
  status: "active" | "archived";
  fileUrl: string;
  createdAt: string;
  updatedAt: string;
};

type UpsertDocumentInput = {
  title: string;
  category: string;
  version: string;
  fileUrl: string;
  status?: "active" | "archived";
};

const now = new Date().toISOString();
const documents: DocumentRecord[] = [
  {
    id: "81000000-0000-0000-0000-000000000001",
    title: "SOP - Sample Reception",
    category: "SOP",
    version: "v1.0",
    status: "active",
    fileUrl: "/docs/sop-sample-reception.pdf",
    createdAt: now,
    updatedAt: now,
  },
];

export function listDocuments() {
  return [...documents];
}

export function findDocumentById(id: string) {
  return documents.find((doc) => doc.id === id) ?? null;
}

export function createDocument(input: UpsertDocumentInput): DocumentRecord {
  const row: DocumentRecord = {
    id: crypto.randomUUID(),
    title: input.title,
    category: input.category,
    version: input.version,
    fileUrl: input.fileUrl,
    status: input.status ?? "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  documents.push(row);
  return row;
}

export function updateDocument(id: string, input: Partial<UpsertDocumentInput>): DocumentRecord {
  const row = findDocumentById(id);
  if (!row) {
    throw new ApiError(404, "NOT_FOUND", "Document not found");
  }

  row.title = input.title ?? row.title;
  row.category = input.category ?? row.category;
  row.version = input.version ?? row.version;
  row.fileUrl = input.fileUrl ?? row.fileUrl;
  row.status = input.status ?? row.status;
  row.updatedAt = new Date().toISOString();
  return row;
}

export function deleteDocument(id: string) {
  const index = documents.findIndex((doc) => doc.id === id);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Document not found");
  }

  documents.splice(index, 1);
  return { deleted: true, id };
}
