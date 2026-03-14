import { TestResult } from "@/lib/modules/results/service";

export type QualityControlMeasurement = {
  id: string;
  analyteCode: string;
  value: number;
  lowerLimit: number;
  upperLimit: number;
  measuredAt: string;
  instrumentId?: string;
  inControl: boolean;
};

const seedNow = new Date().toISOString();
const measurements: QualityControlMeasurement[] = [
  {
    id: "QC-001",
    analyteCode: "GLU",
    value: 98,
    lowerLimit: 90,
    upperLimit: 110,
    instrumentId: "INST-001",
    measuredAt: seedNow,
    inControl: true,
  },
  {
    id: "QC-002",
    analyteCode: "GLU",
    value: 115,
    lowerLimit: 90,
    upperLimit: 110,
    instrumentId: "INST-001",
    measuredAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    inControl: false,
  },
  {
    id: "QC-003",
    analyteCode: "WBC",
    value: 7.2,
    lowerLimit: 6.0,
    upperLimit: 8.0,
    instrumentId: "INST-002",
    measuredAt: seedNow,
    inControl: true,
  },
  {
    id: "QC-004",
    analyteCode: "HGB",
    value: 14.1,
    lowerLimit: 13.0,
    upperLimit: 15.0,
    instrumentId: "INST-002",
    measuredAt: seedNow,
    inControl: true,
  },
  {
    id: "QC-005",
    analyteCode: "CRP",
    value: 2.8,
    lowerLimit: 1.0,
    upperLimit: 3.0,
    instrumentId: "INST-001",
    measuredAt: seedNow,
    inControl: true,
  },
];

export function recordQcMeasurement(input: {
  analyteCode: string;
  value: number;
  lowerLimit: number;
  upperLimit: number;
  measuredAt?: string;
  instrumentId?: string;
}): QualityControlMeasurement {
  const inControl = input.value >= input.lowerLimit && input.value <= input.upperLimit;

  const measurement: QualityControlMeasurement = {
    id: crypto.randomUUID(),
    analyteCode: input.analyteCode,
    value: input.value,
    lowerLimit: input.lowerLimit,
    upperLimit: input.upperLimit,
    measuredAt: input.measuredAt ?? new Date().toISOString(),
    ...(input.instrumentId ? { instrumentId: input.instrumentId } : {}),
    inControl,
  };

  measurements.push(measurement);
  return measurement;
}

export function listQcMeasurements(analyteCode?: string): QualityControlMeasurement[] {
  return measurements.filter((item) => !analyteCode || item.analyteCode === analyteCode);
}

export function getQcDashboard(results: TestResult[]) {
  const total = measurements.length;
  const outOfControl = measurements.filter((item) => !item.inControl).length;
  const controlRate = total === 0 ? 1 : (total - outOfControl) / total;

  const criticalResults = results.filter((result) => result.critical).length;
  const approvedResults = results.filter((result) => result.status === "approved").length;

  const byAnalyte = measurements.reduce<Record<string, { total: number; outOfControl: number }>>((acc, item) => {
    if (!acc[item.analyteCode]) {
      acc[item.analyteCode] = { total: 0, outOfControl: 0 };
    }

    acc[item.analyteCode].total += 1;
    if (!item.inControl) {
      acc[item.analyteCode].outOfControl += 1;
    }

    return acc;
  }, {});

  return {
    summary: {
      totalMeasurements: total,
      outOfControl,
      controlRate,
      criticalResults,
      approvedResults,
    },
    analytes: byAnalyte,
    recentMeasurements: measurements.slice(-20).reverse(),
  };
}
