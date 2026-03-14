import { ApiError } from "@/lib/core/api/errors";
import { createResult } from "@/lib/modules/results/service";

export type ConnectorType = "fhir" | "instrument" | "reference_lab" | "notification";
export type ConnectorStatus = "active" | "inactive";

export type IntegrationConnector = {
  id: string;
  name: string;
  type: ConnectorType;
  vendor: string;
  status: ConnectorStatus;
  createdAt: string;
};

export type InterfaceType = "fhir" | "instrument" | "reference_lab" | "notification";
export type InterfaceMessageStatus = "processed" | "failed" | "retrying" | "dead_letter";

export type InterfaceMessage = {
  id: string;
  interfaceType: InterfaceType;
  direction: "inbound" | "outbound";
  correlationId: string;
  payload: unknown;
  status: InterfaceMessageStatus;
  attemptCount: number;
  error?: string;
  createdAt: string;
  updatedAt: string;
};

export type FhirSyncRecord = {
  id: string;
  resourceType: "Patient" | "ServiceRequest" | "Observation" | "DiagnosticReport";
  internalId: string;
  externalId: string;
  direction: "outbound" | "inbound";
  status: "synced" | "failed";
  messageId: string;
  syncedAt: string;
};

export type ReferenceLabSendout = {
  id: string;
  orderId: string;
  specimenId: string;
  referenceLab: string;
  externalOrderId: string;
  status: "sent" | "received" | "reconciled";
  resultSummary?: string;
  createdAt: string;
  updatedAt: string;
};

const connectors: IntegrationConnector[] = [
  {
    id: crypto.randomUUID(),
    name: "Primary EHR FHIR Adapter",
    type: "fhir",
    vendor: "Generic FHIR",
    status: "active",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    name: "Chem Analyzer Interface",
    type: "instrument",
    vendor: "Analyzer-X",
    status: "active",
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    name: "Reference Lab Connector",
    type: "reference_lab",
    vendor: "RefLab-Co",
    status: "active",
    createdAt: new Date().toISOString(),
  },
];

const interfaceMessages: InterfaceMessage[] = [];
const fhirSyncs: FhirSyncRecord[] = [];
const sendouts: ReferenceLabSendout[] = [];

function appendInterfaceMessage(input: {
  interfaceType: InterfaceType;
  direction: "inbound" | "outbound";
  payload: unknown;
  status: InterfaceMessageStatus;
  attemptCount?: number;
  error?: string;
  correlationId?: string;
}): InterfaceMessage {
  const now = new Date().toISOString();
  const msg: InterfaceMessage = {
    id: crypto.randomUUID(),
    interfaceType: input.interfaceType,
    direction: input.direction,
    correlationId: input.correlationId ?? crypto.randomUUID(),
    payload: input.payload,
    status: input.status,
    attemptCount: input.attemptCount ?? 1,
    ...(input.error ? { error: input.error } : {}),
    createdAt: now,
    updatedAt: now,
  };

  interfaceMessages.push(msg);
  return msg;
}

export function listConnectors(type?: ConnectorType): IntegrationConnector[] {
  return connectors.filter((connector) => !type || connector.type === type);
}

export function registerConnector(input: {
  name: string;
  type: ConnectorType;
  vendor: string;
  status?: ConnectorStatus;
}): IntegrationConnector {
  const connector: IntegrationConnector = {
    id: crypto.randomUUID(),
    name: input.name,
    type: input.type,
    vendor: input.vendor,
    status: input.status ?? "active",
    createdAt: new Date().toISOString(),
  };

  connectors.push(connector);
  return connector;
}

export function syncFhirResource(input: {
  resourceType: FhirSyncRecord["resourceType"];
  internalId: string;
  direction?: "outbound" | "inbound";
  externalId?: string;
  payload?: unknown;
}): FhirSyncRecord {
  const activeConnector = connectors.find((connector) => connector.type === "fhir" && connector.status === "active");

  if (!activeConnector) {
    const msg = appendInterfaceMessage({
      interfaceType: "fhir",
      direction: input.direction ?? "outbound",
      payload: input.payload ?? input,
      status: "failed",
      error: "No active FHIR connector",
    });

    throw new ApiError(409, "CONFLICT", `FHIR sync failed: ${msg.error}`);
  }

  const externalId = input.externalId ?? `FHIR-${input.resourceType}-${Math.floor(Math.random() * 100000)}`;
  const msg = appendInterfaceMessage({
    interfaceType: "fhir",
    direction: input.direction ?? "outbound",
    payload: input.payload ?? input,
    status: "processed",
  });

  const sync: FhirSyncRecord = {
    id: crypto.randomUUID(),
    resourceType: input.resourceType,
    internalId: input.internalId,
    externalId,
    direction: input.direction ?? "outbound",
    status: "synced",
    messageId: msg.id,
    syncedAt: new Date().toISOString(),
  };

  fhirSyncs.push(sync);
  return sync;
}

export function listFhirSyncs(resourceType?: FhirSyncRecord["resourceType"]): FhirSyncRecord[] {
  return fhirSyncs.filter((item) => !resourceType || item.resourceType === resourceType);
}

export function importInstrumentResult(input: {
  connectorId: string;
  orderId: string;
  specimenId: string;
  analyteCode: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  operatorUserId: string;
}) {
  const connector = connectors.find((item) => item.id === input.connectorId);
  if (!connector || connector.type !== "instrument" || connector.status !== "active") {
    const msg = appendInterfaceMessage({
      interfaceType: "instrument",
      direction: "inbound",
      payload: input,
      status: "failed",
      error: "Instrument connector missing or inactive",
    });

    throw new ApiError(400, "VALIDATION_ERROR", `Instrument import failed: ${msg.error}`);
  }

  const result = createResult({
    orderId: input.orderId,
    specimenId: input.specimenId,
    analyteCode: input.analyteCode,
    value: input.value,
    ...(input.unit ? { unit: input.unit } : {}),
    ...(input.referenceRange ? { referenceRange: input.referenceRange } : {}),
    enteredByUserId: input.operatorUserId,
  });

  const message = appendInterfaceMessage({
    interfaceType: "instrument",
    direction: "inbound",
    payload: input,
    status: "processed",
  });

  return { result, message };
}

export function createReferenceLabSendout(input: {
  orderId: string;
  specimenId: string;
  referenceLab: string;
}): ReferenceLabSendout {
  const connector = connectors.find((item) => item.type === "reference_lab" && item.status === "active");
  if (!connector) {
    appendInterfaceMessage({
      interfaceType: "reference_lab",
      direction: "outbound",
      payload: input,
      status: "failed",
      error: "No active reference lab connector",
    });
    throw new ApiError(409, "CONFLICT", "No active reference lab connector");
  }

  const sendout: ReferenceLabSendout = {
    id: crypto.randomUUID(),
    orderId: input.orderId,
    specimenId: input.specimenId,
    referenceLab: input.referenceLab,
    externalOrderId: `REF-${Math.floor(Math.random() * 1000000)}`,
    status: "sent",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  sendouts.push(sendout);

  appendInterfaceMessage({
    interfaceType: "reference_lab",
    direction: "outbound",
    payload: sendout,
    status: "processed",
  });

  return sendout;
}

export function listReferenceLabSendouts(status?: ReferenceLabSendout["status"]): ReferenceLabSendout[] {
  return sendouts.filter((sendout) => !status || sendout.status === status);
}

export function reconcileReferenceLabSendout(input: {
  sendoutId: string;
  resultSummary: string;
  markReceived?: boolean;
}): ReferenceLabSendout {
  const sendout = sendouts.find((item) => item.id === input.sendoutId);
  if (!sendout) {
    throw new ApiError(404, "NOT_FOUND", "Reference lab sendout not found");
  }

  sendout.status = input.markReceived ? "received" : "reconciled";
  sendout.resultSummary = input.resultSummary;
  sendout.updatedAt = new Date().toISOString();

  appendInterfaceMessage({
    interfaceType: "reference_lab",
    direction: "inbound",
    payload: sendout,
    status: "processed",
  });

  return sendout;
}

export function listInterfaceMessages(filters?: {
  interfaceType?: InterfaceType;
  status?: InterfaceMessageStatus;
}): InterfaceMessage[] {
  return interfaceMessages.filter((message) => {
    if (filters?.interfaceType && message.interfaceType !== filters.interfaceType) {
      return false;
    }

    if (filters?.status && message.status !== filters.status) {
      return false;
    }

    return true;
  });
}

export function retryInterfaceMessage(messageId: string): InterfaceMessage {
  const message = interfaceMessages.find((item) => item.id === messageId);
  if (!message) {
    throw new ApiError(404, "NOT_FOUND", "Interface message not found");
  }

  if (message.status !== "failed" && message.status !== "dead_letter") {
    return message;
  }

  message.status = "retrying";
  message.attemptCount += 1;
  message.updatedAt = new Date().toISOString();

  if (message.attemptCount >= 4) {
    message.status = "dead_letter";
    message.error = "Exceeded retry attempts";
    return message;
  }

  message.status = "processed";
  message.error = undefined;
  return message;
}

export function replayDeadLetter(messageId: string): InterfaceMessage {
  const message = interfaceMessages.find((item) => item.id === messageId);
  if (!message) {
    throw new ApiError(404, "NOT_FOUND", "Dead-letter message not found");
  }

  if (message.status !== "dead_letter") {
    throw new ApiError(400, "VALIDATION_ERROR", "Message is not in dead-letter state");
  }

  message.status = "processed";
  message.attemptCount += 1;
  message.error = undefined;
  message.updatedAt = new Date().toISOString();
  return message;
}

export function getInterfaceDashboard() {
  const total = interfaceMessages.length;
  const failed = interfaceMessages.filter((message) => message.status === "failed").length;
  const deadLetter = interfaceMessages.filter((message) => message.status === "dead_letter").length;
  const processed = interfaceMessages.filter((message) => message.status === "processed").length;

  return {
    totals: { total, processed, failed, deadLetter },
    byType: ["fhir", "instrument", "reference_lab", "notification"].reduce<Record<string, number>>((acc, type) => {
      acc[type] = interfaceMessages.filter((message) => message.interfaceType === type).length;
      return acc;
    }, {}),
    recentFailures: interfaceMessages
      .filter((message) => message.status === "failed" || message.status === "dead_letter")
      .slice(-20)
      .reverse(),
  };
}

export function getConformanceChecklist() {
  const activeFhir = connectors.some((connector) => connector.type === "fhir" && connector.status === "active");
  const activeInstrument = connectors.some(
    (connector) => connector.type === "instrument" && connector.status === "active",
  );
  const hasBidirectionalFhir = fhirSyncs.some((sync) => sync.direction === "inbound") && fhirSyncs.some((sync) => sync.direction === "outbound");
  const hasRetryFlow = interfaceMessages.some((message) => message.attemptCount > 1);
  const recoverableFailures = interfaceMessages
    .filter((message) => message.status === "dead_letter")
    .every((message) => message.attemptCount >= 4);

  return {
    checks: [
      { id: "fhir-connector", name: "Active FHIR connector", passed: activeFhir },
      { id: "instrument-connector", name: "Active instrument connector", passed: activeInstrument },
      { id: "fhir-bidirectional", name: "FHIR bidirectional sync evidence", passed: hasBidirectionalFhir },
      { id: "retry-flow", name: "Retry flow exercised", passed: hasRetryFlow },
      { id: "dead-letter-governance", name: "Dead-letter governance in place", passed: recoverableFailures },
    ],
    generatedAt: new Date().toISOString(),
  };
}
