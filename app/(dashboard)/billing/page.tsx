"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { PageSection } from "@/components/domain/page-section";
import { DataTable } from "@/components/ui/table";
import { Field } from "@/components/domain/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/domain/error-text";
import { Badge } from "@/components/ui/badge";

type Mapping = { id: string; testCode: string; cptCode: string; description: string; unitPrice: number; active: boolean };
type Invoice = { id: string; orderId: string; patientId: string; locationId: string; totalAmount: number; status: string };
type Claim = { id: string; invoiceId: string; payer: string; status: string };
type Patient = { id: string; fullName: string };

const invoiceStatusTone: Record<string, "default" | "info" | "success"> = {
  draft: "default",
  issued: "info",
  paid: "success",
};

const claimStatusTone: Record<string, "default" | "info" | "success" | "error"> = {
  queued: "default",
  submitted: "info",
  accepted: "success",
  rejected: "error",
};

export default function BillingPage() {
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [patientMap, setPatientMap] = useState<Map<string, string>>(new Map());
  const [error, setError] = useState<string>();
  const [mappingForm, setMappingForm] = useState({ testCode: "", cptCode: "", description: "", unitPrice: "" });
  const [invoiceForm, setInvoiceForm] = useState({ orderId: "", patientId: "", locationId: "HQ", testCodes: "" });
  const [claimForm, setClaimForm] = useState({ invoiceId: "", payer: "" });

  const load = async () => {
    try {
      const [mappingsRes, invoicesRes, claimsRes, patientRes] = await Promise.all([
        apiRequest<Mapping[]>("/api/v1/billing/cpt-mappings"),
        apiRequest<Invoice[]>("/api/v1/billing/invoices", { query: { page: 1, pageSize: 100 } }),
        apiRequest<Claim[]>("/api/v1/billing/claims", { query: { page: 1, pageSize: 100 } }),
        apiRequest<Patient[]>("/api/v1/patients", { query: { page: 1, pageSize: 100 } }),
      ]);
      setMappings(mappingsRes.data);
      setInvoices(invoicesRes.data);
      setClaims(claimsRes.data);
      setPatientMap(new Map(patientRes.data.map((p) => [p.id, p.fullName])));
      if (!claimForm.invoiceId && invoicesRes.data[0]) {
        setClaimForm((prev) => ({ ...prev, invoiceId: invoicesRes.data[0].id }));
      }
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const upsertMapping = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/billing/cpt-mappings", {
        method: "POST",
        body: {
          testCode: mappingForm.testCode,
          cptCode: mappingForm.cptCode,
          description: mappingForm.description,
          unitPrice: Number(mappingForm.unitPrice),
        },
      });
      setMappingForm({ testCode: "", cptCode: "", description: "", unitPrice: "" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const createInvoice = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/billing/invoices", {
        method: "POST",
        body: {
          orderId: invoiceForm.orderId,
          patientId: invoiceForm.patientId,
          locationId: invoiceForm.locationId,
          testCodes: invoiceForm.testCodes.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      setInvoiceForm({ orderId: "", patientId: "", locationId: "HQ", testCodes: "" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const createClaim = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/billing/claims", { method: "POST", body: claimForm });
      setClaimForm((prev) => ({ ...prev, payer: "" }));
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const submitClaim = async (claimId: string) => {
    try {
      await apiRequest(`/api/v1/billing/claims/${claimId}/submit`, { method: "PATCH" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">Billing &amp; Claims</p>
        <p className="mt-1 text-xs text-blue-700">Map laboratory tests to CPT codes, generate patient invoices, and manage insurance claims. Streamline the revenue cycle from test completion to payment reconciliation.</p>
      </div>

      <PageSection title="CPT Mapping" subtitle="Map test codes to claimable CPT codes.">
        <form className="grid gap-3 md:grid-cols-4" onSubmit={upsertMapping}>
          <Field label="Test Code"><Input value={mappingForm.testCode} onChange={(e) => setMappingForm((p) => ({ ...p, testCode: e.target.value }))} required /></Field>
          <Field label="CPT Code"><Input value={mappingForm.cptCode} onChange={(e) => setMappingForm((p) => ({ ...p, cptCode: e.target.value }))} required /></Field>
          <Field label="Description"><Input value={mappingForm.description} onChange={(e) => setMappingForm((p) => ({ ...p, description: e.target.value }))} required /></Field>
          <Field label="Unit Price"><Input type="number" step="0.01" value={mappingForm.unitPrice} onChange={(e) => setMappingForm((p) => ({ ...p, unitPrice: e.target.value }))} required /></Field>
          <div className="md:col-span-4"><Button type="submit">Save Mapping</Button></div>
        </form>
        <div className="mt-3">
          <DataTable columns={["Test", "CPT", "Description", "Unit Price", "Active"]} rows={mappings.map((m) => [m.testCode, m.cptCode, m.description, `$${m.unitPrice.toFixed(2)}`, m.active ? "yes" : "no"])} emptyMessage="No CPT mappings available." />
        </div>
      </PageSection>

      <PageSection title="Invoices" subtitle="Create invoices from mapped test codes.">
        <form className="grid gap-3 md:grid-cols-4" onSubmit={createInvoice}>
          <Field label="Order ID"><Input value={invoiceForm.orderId} onChange={(e) => setInvoiceForm((p) => ({ ...p, orderId: e.target.value }))} required /></Field>
          <Field label="Patient ID"><Input value={invoiceForm.patientId} onChange={(e) => setInvoiceForm((p) => ({ ...p, patientId: e.target.value }))} required /></Field>
          <Field label="Location ID"><Input value={invoiceForm.locationId} onChange={(e) => setInvoiceForm((p) => ({ ...p, locationId: e.target.value }))} required /></Field>
          <Field label="Test Codes (comma)"><Input value={invoiceForm.testCodes} onChange={(e) => setInvoiceForm((p) => ({ ...p, testCodes: e.target.value }))} required /></Field>
          <div className="md:col-span-4"><Button type="submit">Create Invoice</Button></div>
        </form>
        <div className="mt-3">
          <DataTable
            columns={["Patient", "Location", "Total", "Status", "Actions"]}
            rows={invoices.map((i) => [
              patientMap.get(i.patientId) ?? "Unknown",
              i.locationId,
              `$${i.totalAmount.toFixed(2)}`,
              <Badge key={`is-${i.id}`} tone={invoiceStatusTone[i.status] ?? "default"}>
                {i.status.charAt(0).toUpperCase() + i.status.slice(1)}
              </Badge>,
              <Link key={`ia-${i.id}`} href={`/billing/invoices/${i.id}`}>
                <Button size="sm" variant="secondary">View</Button>
              </Link>,
            ])}
            emptyMessage="No invoices available."
          />
        </div>
      </PageSection>

      <PageSection title="Claims" subtitle="Create and submit payer claims.">
        <form className="grid gap-3 md:grid-cols-3" onSubmit={createClaim}>
          <Field label="Invoice ID"><Input value={claimForm.invoiceId} onChange={(e) => setClaimForm((p) => ({ ...p, invoiceId: e.target.value }))} required /></Field>
          <Field label="Payer"><Input value={claimForm.payer} onChange={(e) => setClaimForm((p) => ({ ...p, payer: e.target.value }))} required /></Field>
          <div className="flex items-end"><Button className="w-full" type="submit">Create Claim</Button></div>
        </form>
        <ErrorText message={error} />
        <div className="mt-3">
          <DataTable
            columns={["Payer", "Status", "Actions"]}
            rows={claims.map((claim) => [
              claim.payer,
              <Badge key={`cs-${claim.id}`} tone={claimStatusTone[claim.status] ?? "default"}>
                {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
              </Badge>,
              <span key={`ca-${claim.id}`} className="flex gap-2">
                <Link href={`/billing/claims/${claim.id}`}>
                  <Button size="sm" variant="secondary">View</Button>
                </Link>
                {claim.status === "queued" && (
                  <Button size="sm" onClick={() => submitClaim(claim.id)}>Submit</Button>
                )}
              </span>,
            ])}
            emptyMessage="No claims available."
          />
        </div>
      </PageSection>
    </div>
  );
}