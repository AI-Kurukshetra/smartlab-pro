import { ApiError } from "@/lib/core/api/errors";

export type ReportTemplateRecord = {
  id: string;
  name: string;
  content: string;
  active: boolean;
  system: boolean;
  createdAt: string;
  updatedAt: string;
};

const templates: ReportTemplateRecord[] = [
  {
    id: "standard",
    name: "Standard",
    content: "{{patientLine}}\n{{orderLine}}\nResults:\n{{resultLines}}",
    active: true,
    system: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "detailed",
    name: "Detailed",
    content:
      "SmartLab Pro Clinical Report\n{{patientLine}}\n{{orderLine}}\nGenerated: {{generatedAt}}\nResult Details:\n{{resultLines}}\nDisclaimer: Results should be interpreted in clinical context.",
    active: true,
    system: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function listReportTemplates(activeOnly?: boolean): ReportTemplateRecord[] {
  return templates.filter((template) => (activeOnly ? template.active : true));
}

export function findReportTemplateById(id: string): ReportTemplateRecord | null {
  return templates.find((template) => template.id === id) ?? null;
}

export function createReportTemplate(input: {
  name: string;
  content: string;
  active?: boolean;
}): ReportTemplateRecord {
  const normalized = input.name.trim().toLowerCase().replace(/\s+/g, "_");
  if (!normalized) {
    throw new ApiError(400, "VALIDATION_ERROR", "Template name is required");
  }

  if (templates.some((template) => template.id === normalized)) {
    throw new ApiError(409, "CONFLICT", "Template with this name already exists");
  }

  const now = new Date().toISOString();
  const template: ReportTemplateRecord = {
    id: normalized,
    name: input.name.trim(),
    content: input.content,
    active: input.active ?? true,
    system: false,
    createdAt: now,
    updatedAt: now,
  };

  templates.push(template);
  return template;
}

export function updateReportTemplate(
  id: string,
  input: Partial<{ name: string; content: string; active: boolean }>,
): ReportTemplateRecord {
  const template = findReportTemplateById(id);
  if (!template) {
    throw new ApiError(404, "NOT_FOUND", "Report template not found");
  }

  template.name = input.name?.trim() || template.name;
  template.content = input.content ?? template.content;
  template.active = input.active ?? template.active;
  template.updatedAt = new Date().toISOString();

  return template;
}

export function deleteReportTemplate(id: string): { deleted: true; id: string } {
  const index = templates.findIndex((template) => template.id === id);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Report template not found");
  }

  if (templates[index].system) {
    throw new ApiError(400, "VALIDATION_ERROR", "System templates cannot be deleted");
  }

  templates.splice(index, 1);
  return { deleted: true, id };
}

export function renderReportTemplate(
  templateId: string,
  data: { patientLine: string; orderLine: string; resultLines: string[]; generatedAt: string },
): string {
  const template = findReportTemplateById(templateId);
  if (!template || !template.active) {
    throw new ApiError(400, "VALIDATION_ERROR", `Unknown or inactive report template: ${templateId}`);
  }

  return template.content
    .replaceAll("{{patientLine}}", data.patientLine)
    .replaceAll("{{orderLine}}", data.orderLine)
    .replaceAll("{{generatedAt}}", data.generatedAt)
    .replaceAll("{{resultLines}}", data.resultLines.join("\n"));
}