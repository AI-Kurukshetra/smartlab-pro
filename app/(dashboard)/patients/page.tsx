"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { ErrorText } from "@/components/domain/error-text";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type Patient = {
  id: string;
  fullName: string;
  dateOfBirth: string;
  medicalRecordNumber: string;
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } })
      .then((res) => setPatients(res.data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? patients.filter(
        (p) =>
          p.fullName.toLowerCase().includes(search.toLowerCase()) ||
          p.medicalRecordNumber.toLowerCase().includes(search.toLowerCase()),
      )
    : patients;

  return (
    <PageSection
      title="Patients"
      subtitle="Manage patient demographics and records"
      actions={
        <Link href="/patients/create">
          <Button size="sm">+ New Patient</Button>
        </Link>
      }
    >
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Patient Registry</p>
        <p className="mt-1 text-xs text-blue-700">Central repository for patient demographic information. Manage patient records including medical record numbers, ensuring accurate identification throughout the testing workflow.</p>
      </div>

      <div className="mb-5 max-w-sm">
        <Input
          placeholder="Search by name or MRN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <ErrorText message={error} />

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <DataTable
          columns={["Patient Name", "Date of Birth", "MRN", "Actions"]}
          rows={filtered.map((patient) => [
            <span key={`${patient.id}-n`} className="font-medium text-[var(--foreground)]">{patient.fullName}</span>,
            <span key={`${patient.id}-d`} className="text-[var(--color-muted)]">{new Date(patient.dateOfBirth).toLocaleDateString()}</span>,
            <code key={`${patient.id}-m`} className="text-xs font-mono text-[var(--color-muted)]">{patient.medicalRecordNumber}</code>,
            <div key={patient.id} className="flex gap-2">
              <Link href={`/patients/${patient.id}`}><Button variant="secondary" size="sm">View</Button></Link>
              <Link href={`/patients/${patient.id}/edit`}><Button variant="ghost" size="sm">Edit</Button></Link>
            </div>,
          ])}
          emptyMessage="No patients found. Register your first patient to get started."
        />
      )}
    </PageSection>
  );
}
