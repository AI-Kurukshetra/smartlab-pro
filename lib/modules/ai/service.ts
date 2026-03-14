import { ApiError } from "@/lib/core/api/errors";
import { listResults } from "@/lib/modules/results/service";
import { listReports } from "@/lib/modules/reports/service";
import { listInventoryItems } from "@/lib/modules/inventory/service";

export type AiModelStatus = "draft" | "validated" | "retired";

export type AiModelRecord = {
  id: string;
  name: string;
  purpose:
    | "anomaly_detection"
    | "equipment_failure_prediction"
    | "inventory_forecast"
    | "nlp_coding"
    | "narrative_generation";
  version: string;
  status: AiModelStatus;
  validationScore?: number;
  createdAt: string;
  updatedAt: string;
};

export type AnomalyEvent = {
  id: string;
  resultId: string;
  severity: "low" | "medium" | "high";
  reason: string;
  score: number;
  status: "open" | "overridden" | "confirmed";
  createdAt: string;
};

export type HumanOverride = {
  id: string;
  anomalyId: string;
  actorUserId: string;
  decision: "accept" | "reject";
  rationale: string;
  createdAt: string;
};

export type PredictionRecord = {
  id: string;
  modelPurpose: "equipment_failure_prediction" | "inventory_forecast";
  targetType: "equipment" | "inventory_item";
  targetId: string;
  horizonDays: number;
  value: number;
  confidence: number;
  generatedAt: string;
};

export type NlpSuggestion = {
  id: string;
  reportId: string;
  summary: string;
  suggestedCodes: string[];
  generatedAt: string;
};

export type NarrativeDraft = {
  id: string;
  reportId: string;
  tone: "clinical" | "patient_friendly";
  draftText: string;
  generatedAt: string;
};

export type DriftReport = {
  id: string;
  modelId: string;
  driftScore: number;
  threshold: number;
  drifted: boolean;
  generatedAt: string;
};

const models: AiModelRecord[] = [
  {
    id: crypto.randomUUID(),
    name: "Result Anomaly Sentinel",
    purpose: "anomaly_detection",
    version: "0.1.0",
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    name: "Inventory Demand Forecaster",
    purpose: "inventory_forecast",
    version: "0.1.0",
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const anomalies: AnomalyEvent[] = [];
const overrides: HumanOverride[] = [];
const predictions: PredictionRecord[] = [];
const nlpSuggestions: NlpSuggestion[] = [];
const narratives: NarrativeDraft[] = [];
const driftReports: DriftReport[] = [];

export function listAiModels(status?: AiModelStatus): AiModelRecord[] {
  return models.filter((model) => !status || model.status === status);
}

export function registerAiModel(input: {
  name: string;
  purpose: AiModelRecord["purpose"];
  version: string;
}): AiModelRecord {
  const now = new Date().toISOString();
  const model: AiModelRecord = {
    id: crypto.randomUUID(),
    name: input.name,
    purpose: input.purpose,
    version: input.version,
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };

  models.push(model);
  return model;
}

export function validateAiModel(modelId: string, validationScore: number): AiModelRecord {
  const model = models.find((item) => item.id === modelId);
  if (!model) {
    throw new ApiError(404, "NOT_FOUND", "AI model not found");
  }

  if (!Number.isFinite(validationScore) || validationScore < 0 || validationScore > 1) {
    throw new ApiError(400, "VALIDATION_ERROR", "validationScore must be between 0 and 1");
  }

  model.validationScore = validationScore;
  model.status = validationScore >= 0.85 ? "validated" : "draft";
  model.updatedAt = new Date().toISOString();
  return model;
}

export function generateDriftReport(modelId: string): DriftReport {
  const model = models.find((item) => item.id === modelId);
  if (!model) {
    throw new ApiError(404, "NOT_FOUND", "AI model not found");
  }

  const driftScore = Number(Math.random().toFixed(2));
  const threshold = 0.3;
  const report: DriftReport = {
    id: crypto.randomUUID(),
    modelId,
    driftScore,
    threshold,
    drifted: driftScore > threshold,
    generatedAt: new Date().toISOString(),
  };

  driftReports.push(report);
  return report;
}

export function listDriftReports(modelId?: string): DriftReport[] {
  return driftReports.filter((item) => !modelId || item.modelId === modelId);
}

export function detectResultAnomalies(input?: { minimumScore?: number }): AnomalyEvent[] {
  const minScore = input?.minimumScore ?? 0.7;

  const candidates = listResults()
    .map((result) => {
      const score = result.critical ? 0.95 : Number((Math.random() * 0.8).toFixed(2));
      return {
        result,
        score,
      };
    })
    .filter((entry) => entry.score >= minScore);

  const created = candidates.map(({ result, score }) => {
    const existing = anomalies.find((item) => item.resultId === result.id && item.status === "open");
    if (existing) {
      return existing;
    }

    const event: AnomalyEvent = {
      id: crypto.randomUUID(),
      resultId: result.id,
      severity: score >= 0.9 ? "high" : score >= 0.8 ? "medium" : "low",
      reason: result.critical ? "Critical-result boundary exceeded" : "Pattern deviation from expected cohort",
      score,
      status: "open",
      createdAt: new Date().toISOString(),
    };

    anomalies.push(event);
    return event;
  });

  return created;
}

export function listAnomalies(status?: AnomalyEvent["status"]): AnomalyEvent[] {
  return anomalies.filter((item) => !status || item.status === status);
}

export function overrideAnomaly(input: {
  anomalyId: string;
  actorUserId: string;
  decision: "accept" | "reject";
  rationale: string;
}): { anomaly: AnomalyEvent; override: HumanOverride } {
  const anomaly = anomalies.find((item) => item.id === input.anomalyId);
  if (!anomaly) {
    throw new ApiError(404, "NOT_FOUND", "Anomaly not found");
  }

  const record: HumanOverride = {
    id: crypto.randomUUID(),
    anomalyId: anomaly.id,
    actorUserId: input.actorUserId,
    decision: input.decision,
    rationale: input.rationale,
    createdAt: new Date().toISOString(),
  };

  overrides.push(record);
  anomaly.status = input.decision === "accept" ? "confirmed" : "overridden";
  return { anomaly, override: record };
}

export function listOverrides(anomalyId?: string): HumanOverride[] {
  return overrides.filter((item) => !anomalyId || item.anomalyId === anomalyId);
}

export function generatePrediction(input: {
  modelPurpose: "equipment_failure_prediction" | "inventory_forecast";
  targetType: "equipment" | "inventory_item";
  targetId: string;
  horizonDays: number;
}): PredictionRecord {
  if (!Number.isInteger(input.horizonDays) || input.horizonDays < 1 || input.horizonDays > 180) {
    throw new ApiError(400, "VALIDATION_ERROR", "horizonDays must be between 1 and 180");
  }

  const value =
    input.modelPurpose === "equipment_failure_prediction"
      ? Number((Math.random() * 0.6).toFixed(2))
      : Number((Math.random() * 200 + 20).toFixed(2));

  const prediction: PredictionRecord = {
    id: crypto.randomUUID(),
    modelPurpose: input.modelPurpose,
    targetType: input.targetType,
    targetId: input.targetId,
    horizonDays: input.horizonDays,
    value,
    confidence: Number((0.6 + Math.random() * 0.35).toFixed(2)),
    generatedAt: new Date().toISOString(),
  };

  predictions.push(prediction);
  return prediction;
}

export function listPredictions(filters?: {
  modelPurpose?: PredictionRecord["modelPurpose"];
  targetType?: PredictionRecord["targetType"];
  targetId?: string;
}): PredictionRecord[] {
  return predictions.filter((item) => {
    if (filters?.modelPurpose && item.modelPurpose !== filters.modelPurpose) {
      return false;
    }

    if (filters?.targetType && item.targetType !== filters.targetType) {
      return false;
    }

    if (filters?.targetId && item.targetId !== filters.targetId) {
      return false;
    }

    return true;
  });
}

export function generateNlpCodingSuggestion(reportId: string): NlpSuggestion {
  const report = listReports().find((item) => item.id === reportId);
  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  const suggestion: NlpSuggestion = {
    id: crypto.randomUUID(),
    reportId,
    summary: report.summary.split("\n").slice(0, 2).join(" "),
    suggestedCodes: ["R79.9", "Z01.89"],
    generatedAt: new Date().toISOString(),
  };

  nlpSuggestions.push(suggestion);
  return suggestion;
}

export function listNlpCodingSuggestions(reportId?: string): NlpSuggestion[] {
  return nlpSuggestions.filter((item) => !reportId || item.reportId === reportId);
}

export function generateNarrativeDraft(input: {
  reportId: string;
  tone?: "clinical" | "patient_friendly";
}): NarrativeDraft {
  const report = listReports().find((item) => item.id === input.reportId);
  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }

  const tone = input.tone ?? "clinical";
  const text =
    tone === "clinical"
      ? `Clinical draft for report ${report.id}: findings correlate with submitted results and require physician interpretation.`
      : `Patient summary for report ${report.id}: your lab results are available. Please consult your doctor for final interpretation.`;

  const draft: NarrativeDraft = {
    id: crypto.randomUUID(),
    reportId: report.id,
    tone,
    draftText: text,
    generatedAt: new Date().toISOString(),
  };

  narratives.push(draft);
  return draft;
}

export function listNarrativeDrafts(reportId?: string): NarrativeDraft[] {
  return narratives.filter((item) => !reportId || item.reportId === reportId);
}

export function getAiOpsSummary() {
  return {
    models: {
      total: models.length,
      validated: models.filter((item) => item.status === "validated").length,
    },
    anomalies: {
      total: anomalies.length,
      open: anomalies.filter((item) => item.status === "open").length,
      overridden: anomalies.filter((item) => item.status === "overridden").length,
      confirmed: anomalies.filter((item) => item.status === "confirmed").length,
    },
    predictions: {
      total: predictions.length,
      inventoryForecasts: predictions.filter((item) => item.modelPurpose === "inventory_forecast").length,
      equipmentForecasts: predictions.filter((item) => item.modelPurpose === "equipment_failure_prediction").length,
    },
    inventorySignals: {
      itemCount: listInventoryItems().length,
    },
    generatedAt: new Date().toISOString(),
  };
}
