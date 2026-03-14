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

type ResultDetail = { id: string; analyteCode: string; value: string; status: string };

const ANALYTE_NAMES: Record<string, string> = {
  GLU: "Glucose",
  HBA1C: "Hemoglobin A1c",
  CBC: "Complete Blood Count",
  BMP: "Basic Metabolic Panel",
  CMP: "Comprehensive Metabolic Panel",
  TSH: "Thyroid Stimulating Hormone",
  LDL: "Low-Density Lipoprotein",
  HDL: "High-Density Lipoprotein",
  TG: "Triglycerides",
  CHOL: "Total Cholesterol",
  WBC: "White Blood Cell Count",
  RBC: "Red Blood Cell Count",
  HGB: "Hemoglobin",
  HCT: "Hematocrit",
  PLT: "Platelet Count",
  CRP: "C-Reactive Protein",
  ESR: "Erythrocyte Sedimentation Rate",
  ALT: "Alanine Aminotransferase",
  AST: "Aspartate Aminotransferase",
  BUN: "Blood Urea Nitrogen",
  CR: "Creatinine",
  NA: "Sodium",
  K: "Potassium",
  CL: "Chloride",
  CO2: "Carbon Dioxide",
  CA: "Calcium",
};

export default function ResultDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();
  const [item, setItem] = useState<ResultDetail | null>(null);
  const [error, setError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => { apiRequest<ResultDetail>(`/api/v1/results/${params.id}`).then((res) => setItem(res.data)).catch((e: Error) => setError(e.message)); }, [params.id]);

  const remove = async () => {
    try { await apiRequest(`/api/v1/results/${params.id}`, { method: "DELETE" }); push("Result deleted", "Result removed.", "success"); router.push("/results"); }
    catch (e) { push("Delete failed", (e as Error).message, "error"); }
  };

  return (
    <PageSection title="Result Detail" subtitle="View and delete result.">
      <ErrorText message={error} />
      {item ? <Card><p><strong>Analyte:</strong> {ANALYTE_NAMES[item.analyteCode.toUpperCase()] ?? item.analyteCode}</p><p><strong>Value:</strong> {item.value}</p><p><strong>Status:</strong> {item.status}</p></Card> : null}
      <div className="mt-3 flex gap-2"><Link href={`/results/${params.id}/edit`}><Button>Edit</Button></Link><Button className="bg-rose-700" onClick={() => setConfirmDelete(true)}>Delete</Button></div>
      <Modal open={confirmDelete} title="Delete result" description="This action cannot be undone." onClose={() => setConfirmDelete(false)} onConfirm={remove} confirmLabel="Delete" />
    </PageSection>
  );
}
