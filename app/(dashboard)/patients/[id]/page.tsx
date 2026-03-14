"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { useToast } from "@/components/ui/toast";
import { PageSection } from "@/components/domain/page-section";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type Patient = {
  id: string;
  fullName: string;
  dateOfBirth: string;
  medicalRecordNumber: string;
  createdAt: string;
  updatedAt: string;
};

export default function PatientDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<Patient | null>(null);
  const [error, setError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    apiRequest<Patient>(`/api/v1/patients/${params.id}`)
      .then((res) => setItem(res.data))
      .catch((e: Error) => setError(e.message));
  }, [params.id]);

  const remove = async () => {
    try {
      await apiRequest(`/api/v1/patients/${params.id}`, { method: "DELETE" });
      push("Patient deleted", "Patient record removed.", "success");
      router.push("/patients");
    } catch (e) {
      push("Delete failed", (e as Error).message, "error");
    } finally {
      setConfirmDelete(false);
    }
  };

  return (
    <PageSection title="Patient Detail" subtitle="View and delete patient record.">
      <ErrorText message={error} />
      {item ? (
        <Card>
          <p><strong>Name:</strong> {item.fullName}</p>
          <p><strong>DOB:</strong> {item.dateOfBirth}</p>
          <p><strong>MRN:</strong> {item.medicalRecordNumber}</p>
        </Card>
      ) : null}
      <div className="mt-3 flex gap-2">
        <Link href={`/patients/${params.id}/edit`}><Button>Edit</Button></Link>
        <Button className="bg-rose-700" onClick={() => setConfirmDelete(true)}>Delete</Button>
      </div>
      <Modal open={confirmDelete} title="Delete patient" description="This action cannot be undone." onClose={() => setConfirmDelete(false)} onConfirm={remove} confirmLabel="Delete" />
    </PageSection>
  );
}
