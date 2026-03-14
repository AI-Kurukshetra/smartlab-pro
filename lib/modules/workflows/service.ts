import { ApiError } from "@/lib/core/api/errors";

export type WorkflowDefinition = {
  id: string;
  name: string;
  department: string;
  testType: string;
  stages: string[];
  enabled: boolean;
  createdAt: string;
};

export type WorkflowRun = {
  id: string;
  workflowId: string;
  orderId: string;
  currentStage: string;
  status: "running" | "completed";
  startedAt: string;
  completedAt?: string;
};

const workflowDefinitions: WorkflowDefinition[] = [];
const workflowRuns: WorkflowRun[] = [];

export function findWorkflowDefinitionById(id: string): WorkflowDefinition | null {
  return workflowDefinitions.find((d) => d.id === id) ?? null;
}

export function listWorkflowDefinitions(): WorkflowDefinition[] {
  return [...workflowDefinitions];
}

export function createWorkflowDefinition(input: {
  name: string;
  department: string;
  testType: string;
  stages: string[];
}): WorkflowDefinition {
  if (input.stages.length < 2) {
    throw new ApiError(400, "VALIDATION_ERROR", "Workflow must define at least two stages");
  }

  const definition: WorkflowDefinition = {
    id: crypto.randomUUID(),
    name: input.name,
    department: input.department,
    testType: input.testType,
    stages: input.stages,
    enabled: true,
    createdAt: new Date().toISOString(),
  };

  workflowDefinitions.push(definition);
  return definition;
}

export function startWorkflowRun(input: { workflowId: string; orderId: string }): WorkflowRun {
  const definition = workflowDefinitions.find((item) => item.id === input.workflowId && item.enabled);
  if (!definition) {
    throw new ApiError(404, "NOT_FOUND", "Workflow definition not found or disabled");
  }

  const run: WorkflowRun = {
    id: crypto.randomUUID(),
    workflowId: definition.id,
    orderId: input.orderId,
    currentStage: definition.stages[0],
    status: "running",
    startedAt: new Date().toISOString(),
  };

  workflowRuns.push(run);
  return run;
}

export function advanceWorkflowRun(runId: string): WorkflowRun {
  const run = workflowRuns.find((item) => item.id === runId);
  if (!run) {
    throw new ApiError(404, "NOT_FOUND", "Workflow run not found");
  }

  if (run.status === "completed") {
    return run;
  }

  const definition = workflowDefinitions.find((item) => item.id === run.workflowId);
  if (!definition) {
    throw new ApiError(404, "NOT_FOUND", "Workflow definition not found");
  }

  const stageIndex = definition.stages.findIndex((stage) => stage === run.currentStage);
  const next = definition.stages[stageIndex + 1];

  if (!next) {
    run.status = "completed";
    run.completedAt = new Date().toISOString();
    return run;
  }

  run.currentStage = next;
  return run;
}

export function listWorkflowRuns(orderId?: string): WorkflowRun[] {
  return workflowRuns.filter((run) => !orderId || run.orderId === orderId);
}
