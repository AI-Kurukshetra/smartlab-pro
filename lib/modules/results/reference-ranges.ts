export type AnalyteReferenceRange = {
  analyteCode: string;
  displayName: string;
  unit: string;
  referenceRange: string;
};

const ranges: AnalyteReferenceRange[] = [
  { analyteCode: "GLU", displayName: "Glucose", unit: "mg/dL", referenceRange: "70-110" },
  { analyteCode: "WBC", displayName: "White Blood Cell", unit: "10^9/L", referenceRange: "4.5-11.0" },
  { analyteCode: "HGB", displayName: "Hemoglobin", unit: "g/dL", referenceRange: "12-16" },
  { analyteCode: "PLT", displayName: "Platelets", unit: "10^9/L", referenceRange: "150-450" },
  { analyteCode: "CRP", displayName: "C-Reactive Protein", unit: "mg/L", referenceRange: "0-5" },
];

export function listReferenceRanges(analyteCode?: string): AnalyteReferenceRange[] {
  if (!analyteCode) {
    return ranges;
  }

  const normalized = analyteCode.trim().toUpperCase();
  return ranges.filter((range) => range.analyteCode.toUpperCase().includes(normalized));
}

export function findReferenceRange(analyteCode: string): AnalyteReferenceRange | null {
  const normalized = analyteCode.trim().toUpperCase();
  return ranges.find((range) => range.analyteCode.toUpperCase() === normalized) ?? null;
}