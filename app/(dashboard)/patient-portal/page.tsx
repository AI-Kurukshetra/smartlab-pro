"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";

type Release = { id: string; reportId: string; patientId: string; siteId: string; status: string; releaseAt: string; blockedReason?: string };
type Patient = { id: string; fullName: string };
type Site = { id: string; code: string; name: string };

export default function PatientPortalPage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [patientMap, setPatientMap] = useState<Map<string, string>>(new Map());
  const [siteMap, setSiteMap] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState<string>();
  const [form, setForm] = useState({ reportId: "", siteId: "", clinicalReviewCompleted: false });

  const load = async () => {
    try {
      const [releaseRes, patientRes, siteRes] = await Promise.all([
        apiRequest<Release[]>("/api/v1/patient-portal/releases", { query: { page: 1, pageSize: 100 } }),
        apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
        apiRequest<Site[]>("/api/v1/sites"),
      ]);
      setReleases(releaseRes.data);
      setPatientMap(new Map(patientRes.data.map((p) => [p.id, p.fullName])));
      setSiteMap(new Map(siteRes.data.map((s) => [s.id, `${s.name} (${s.code})`])));
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const schedule = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/patient-portal/releases", { method: "POST", body: form });
      setForm((prev) => ({ ...prev, reportId: "" }));
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const publish = async (id: string) => {
    try {
      await apiRequest(`/api/v1/patient-portal/releases/${id}/publish`, { method: "PATCH" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
    <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
      <p className="text-sm font-medium text-blue-900">Patient Portal</p>
      <p className="mt-1 text-xs text-blue-700">Schedule and manage the release of laboratory reports to patients. Configure release delays, enforce clinical review requirements for critical results, and track publication status.</p>
    </div>

    <PageSection title="Patient Portal Releases" subtitle="Schedule and publish patient-facing report releases.">
      <form className="mb-3 grid gap-3 md:grid-cols-4" onSubmit={schedule}>
        <Field label="Report ID"><Input value={form.reportId} onChange={(e) => setForm((p) => ({ ...p, reportId: e.target.value }))} required /></Field>
        <Field label="Site ID"><Input value={form.siteId} onChange={(e) => setForm((p) => ({ ...p, siteId: e.target.value }))} required /></Field>
        <Field label="Clinical Review"><Select value={String(form.clinicalReviewCompleted)} onChange={(e) => setForm((p) => ({ ...p, clinicalReviewCompleted: e.target.value === "true" }))}><option value="false">false</option><option value="true">true</option></Select></Field>
        <div className="flex items-end"><Button className="w-full" type="submit">Schedule Release</Button></div>
      </form>
      <ErrorText message={error} />
      <DataTable
        columns={["Patient", "Site", "Status", "Release At", "Action"]}
        rows={releases.map((release) => [
          patientMap.get(release.patientId) ?? "Unknown",
          siteMap.get(release.siteId) ?? release.siteId,
          release.status,
          new Date(release.releaseAt).toLocaleString(),
          release.status === "scheduled" ? <Button key={release.id} onClick={() => publish(release.id)}>Publish</Button> : release.blockedReason ?? "-",
        ])}
        emptyMessage="No portal releases found."
      />
    </PageSection>
    </div>
  );
}