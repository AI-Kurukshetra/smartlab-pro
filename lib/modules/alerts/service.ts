import { ApiError } from "@/lib/core/api/errors";

export type AlertSeverity = "critical" | "high" | "medium";
export type AlertStatus = "open" | "acknowledged";

export type AlertRecord = {
  id: string;
  resultId: string;
  patientId: string;
  message: string;
  severity: AlertSeverity;
  status: AlertStatus;
  escalationLevel: number;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedByUserId?: string;
};

const seedNow = new Date().toISOString();
const alerts: AlertRecord[] = [
  {
    id: "ALERT-001",
    patientId: "10000000-0000-0000-0000-000000000005",
    resultId: "40000000-0000-0000-0000-000000000006",
    message: "CRP value 12.5 mg/L exceeds critical threshold (>10 mg/L)",
    severity: "critical",
    status: "open",
    escalationLevel: 1,
    createdAt: seedNow,
  },
  {
    id: "ALERT-002",
    patientId: "10000000-0000-0000-0000-000000000004",
    resultId: "40000000-0000-0000-0000-000000000005",
    message: "TSH value 4.8 mIU/L above reference range (0.4-4.0)",
    severity: "medium",
    status: "open",
    escalationLevel: 0,
    createdAt: seedNow,
  },
];

export function createCriticalAlert(input: {
  resultId: string;
  patientId: string;
  message: string;
  severity?: AlertSeverity;
}): AlertRecord {
  const alert: AlertRecord = {
    id: crypto.randomUUID(),
    resultId: input.resultId,
    patientId: input.patientId,
    message: input.message,
    severity: input.severity ?? "critical",
    status: "open",
    escalationLevel: 1,
    createdAt: new Date().toISOString(),
  };

  alerts.push(alert);
  return alert;
}

export function listAlerts(filters?: { status?: AlertStatus; severity?: AlertSeverity }): AlertRecord[] {
  return alerts.filter((alert) => {
    if (filters?.status && alert.status !== filters.status) {
      return false;
    }

    if (filters?.severity && alert.severity !== filters.severity) {
      return false;
    }

    return true;
  });
}

export function acknowledgeAlert(alertId: string, userId: string): AlertRecord {
  const alert = alerts.find((item) => item.id === alertId);
  if (!alert) {
    throw new ApiError(404, "NOT_FOUND", "Alert not found");
  }

  if (alert.status === "acknowledged") {
    return alert;
  }

  alert.status = "acknowledged";
  alert.acknowledgedAt = new Date().toISOString();
  alert.acknowledgedByUserId = userId;
  return alert;
}

export function escalateOpenAlerts(): AlertRecord[] {
  const now = Date.now();

  return alerts
    .filter((alert) => alert.status === "open")
    .map((alert) => {
      const ageMinutes = Math.floor((now - new Date(alert.createdAt).getTime()) / (1000 * 60));
      if (ageMinutes >= 30 && alert.escalationLevel < 3) {
        alert.escalationLevel += 1;
      }

      return alert;
    });
}
