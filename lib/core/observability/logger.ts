export type LogLevel = "info" | "error";

function log(level: LogLevel, event: string, fields: Record<string, unknown>): void {
  const entry = {
    level,
    event,
    ts: new Date().toISOString(),
    ...fields,
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
    return;
  }

  console.log(JSON.stringify(entry));
}

export function logInfo(event: string, fields: Record<string, unknown>): void {
  log("info", event, fields);
}

export function logError(event: string, fields: Record<string, unknown>): void {
  log("error", event, fields);
}
