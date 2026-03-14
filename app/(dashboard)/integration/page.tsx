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

type Connector = { id: string; name: string; type: string; vendor: string; status: string };
type Monitor = { totals: { total: number; processed: number; failed: number; deadLetter: number } };
type Sync = { id: string; resourceType: string; internalId: string; externalId: string; direction: string; status: string };
type Sendout = { id: string; orderId: string; specimenId: string; referenceLab: string; status: string; resultSummary?: string };
type Message = { id: string; interfaceType: string; status: string; attemptCount: number; createdAt: string };

export default function IntegrationPage() {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [syncs, setSyncs] = useState<Sync[]>([]);
  const [sendouts, setSendouts] = useState<Sendout[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [deadLetters, setDeadLetters] = useState<Message[]>([]);
  const [error, setError] = useState<string>();

  const [connectorForm, setConnectorForm] = useState({ name: "", type: "fhir", vendor: "", status: "active" });
  const [syncForm, setSyncForm] = useState({ resourceType: "Patient", internalId: "", direction: "outbound" });
  const [sendoutForm, setSendoutForm] = useState({ orderId: "", specimenId: "", referenceLab: "" });

  const load = async () => {
    try {
      const [connectorRes, monitorRes, syncRes, sendoutRes, messagesRes, deadLetterRes] = await Promise.all([
        apiRequest<Connector[]>("/api/v1/integration/connectors"),
        apiRequest<Monitor>("/api/v1/integration/interfaces/monitor"),
        apiRequest<Sync[]>("/api/v1/integration/fhir/sync"),
        apiRequest<Sendout[]>("/api/v1/integration/reference-labs/sendouts"),
        apiRequest<Message[]>("/api/v1/integration/interfaces/messages"),
        apiRequest<Message[]>("/api/v1/integration/interfaces/dead-letter"),
      ]);
      setConnectors(connectorRes.data);
      setMonitor(monitorRes.data);
      setSyncs(syncRes.data);
      setSendouts(sendoutRes.data);
      setMessages(messagesRes.data);
      setDeadLetters(deadLetterRes.data);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const registerConnector = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/integration/connectors", { method: "POST", body: connectorForm });
      setConnectorForm({ name: "", type: "fhir", vendor: "", status: "active" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const triggerSync = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/integration/fhir/sync", { method: "POST", body: syncForm });
      setSyncForm((prev) => ({ ...prev, internalId: "" }));
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const createSendout = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await apiRequest("/api/v1/integration/reference-labs/sendouts", { method: "POST", body: sendoutForm });
      setSendoutForm({ orderId: "", specimenId: "", referenceLab: "" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const retryMessage = async (messageId: string) => {
    try {
      await apiRequest(`/api/v1/integration/interfaces/messages/${messageId}/retry`, { method: "PATCH" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const replayDeadLetter = async (messageId: string) => {
    try {
      await apiRequest(`/api/v1/integration/interfaces/dead-letter/${messageId}/replay`, { method: "PATCH" });
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="mb-6 rounded-[var(--radius-md)] border border-blue-200 bg-blue-50 px-5 py-4">
        <p className="text-sm font-medium text-blue-900">System Integration</p>
        <p className="mt-1 text-xs text-blue-700">Manage HL7/FHIR connectors, reference lab sendouts, and interface messaging. Monitor data exchange health, retry failures, and reconcile cross-system synchronization.</p>
      </div>

      <PageSection title="Integration Health" subtitle="Connector, FHIR and interface monitoring hub.">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Messages</p><p className="text-xl font-semibold">{monitor?.totals.total ?? 0}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Processed</p><p className="text-xl font-semibold">{monitor?.totals.processed ?? 0}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Failed</p><p className="text-xl font-semibold text-[var(--color-warning)]">{monitor?.totals.failed ?? 0}</p></div>
          <div className="rounded-lg border border-[var(--color-border)] p-3"><p className="text-xs text-[var(--color-muted)]">Dead Letter</p><p className="text-xl font-semibold text-[var(--color-error)]">{monitor?.totals.deadLetter ?? 0}</p></div>
        </div>
      </PageSection>

      <PageSection title="Connectors" subtitle="Register and review integration connectors.">
        <form className="mb-3 grid gap-3 md:grid-cols-4" onSubmit={registerConnector}>
          <Field label="Name"><Input value={connectorForm.name} onChange={(e) => setConnectorForm((p) => ({ ...p, name: e.target.value }))} required /></Field>
          <Field label="Type"><Select value={connectorForm.type} onChange={(e) => setConnectorForm((p) => ({ ...p, type: e.target.value }))}><option value="fhir">fhir</option><option value="instrument">instrument</option><option value="reference_lab">reference_lab</option><option value="notification">notification</option></Select></Field>
          <Field label="Vendor"><Input value={connectorForm.vendor} onChange={(e) => setConnectorForm((p) => ({ ...p, vendor: e.target.value }))} required /></Field>
          <Field label="Status"><Select value={connectorForm.status} onChange={(e) => setConnectorForm((p) => ({ ...p, status: e.target.value }))}><option value="active">active</option><option value="inactive">inactive</option></Select></Field>
          <div className="md:col-span-4"><Button type="submit">Register Connector</Button></div>
        </form>
        <DataTable columns={["Name", "Type", "Vendor", "Status"]} rows={connectors.map((connector) => [connector.name, connector.type, connector.vendor, connector.status])} emptyMessage="No connectors found." />
      </PageSection>

      <PageSection title="FHIR Sync" subtitle="Trigger bidirectional EMR/EHR sync requests.">
        <form className="mb-3 grid gap-3 md:grid-cols-3" onSubmit={triggerSync}>
          <Field label="Resource Type"><Select value={syncForm.resourceType} onChange={(e) => setSyncForm((p) => ({ ...p, resourceType: e.target.value }))}><option value="Patient">Patient</option><option value="ServiceRequest">ServiceRequest</option><option value="Observation">Observation</option><option value="DiagnosticReport">DiagnosticReport</option></Select></Field>
          <Field label="Internal ID"><Input value={syncForm.internalId} onChange={(e) => setSyncForm((p) => ({ ...p, internalId: e.target.value }))} required /></Field>
          <Field label="Direction"><Select value={syncForm.direction} onChange={(e) => setSyncForm((p) => ({ ...p, direction: e.target.value }))}><option value="outbound">outbound</option><option value="inbound">inbound</option></Select></Field>
          <div className="md:col-span-3"><Button type="submit">Run FHIR Sync</Button></div>
        </form>
        <DataTable columns={["Resource", "Internal", "External", "Direction", "Status"]} rows={syncs.map((sync) => [sync.resourceType, sync.internalId, sync.externalId, sync.direction, sync.status])} emptyMessage="No FHIR sync records." />
      </PageSection>

      <PageSection title="Reference Lab Sendouts" subtitle="Track sendout creation and reconciliation.">
        <form className="mb-3 grid gap-3 md:grid-cols-3" onSubmit={createSendout}>
          <Field label="Order ID"><Input value={sendoutForm.orderId} onChange={(e) => setSendoutForm((p) => ({ ...p, orderId: e.target.value }))} required /></Field>
          <Field label="Specimen ID"><Input value={sendoutForm.specimenId} onChange={(e) => setSendoutForm((p) => ({ ...p, specimenId: e.target.value }))} required /></Field>
          <Field label="Reference Lab"><Input value={sendoutForm.referenceLab} onChange={(e) => setSendoutForm((p) => ({ ...p, referenceLab: e.target.value }))} required /></Field>
          <div className="md:col-span-3"><Button type="submit">Create Sendout</Button></div>
        </form>
        <DataTable columns={["Reference Lab", "Status", "Result Summary"]} rows={sendouts.map((sendout) => [sendout.referenceLab, sendout.status, sendout.resultSummary ?? "-"])} emptyMessage="No sendouts available." />
      </PageSection>

      <PageSection title="Interface Messages" subtitle="Retry failures and replay dead-letter messages.">
        <ErrorText message={error} />
        <DataTable columns={["Type", "Status", "Attempts", "Created", "Action"]} rows={messages.map((message) => [message.interfaceType, message.status, message.attemptCount, new Date(message.createdAt).toLocaleString(), message.status === "failed" || message.status === "dead_letter" ? <Button key={message.id} onClick={() => retryMessage(message.id)}>Retry</Button> : "-"])} emptyMessage="No interface messages." />
        <div className="mt-3">
          <DataTable columns={["Type", "Attempts", "Action"]} rows={deadLetters.map((message) => [message.interfaceType, message.attemptCount, <Button key={message.id} onClick={() => replayDeadLetter(message.id)}>Replay</Button>])} emptyMessage="No dead-letter messages." />
        </div>
      </PageSection>
    </div>
  );
}