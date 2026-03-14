import { Session } from "@/lib/core/auth/types";

export type StoredAuth = {
  session: Session;
  sessionHeader: string;
};

export type ApiSuccess<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export type ApiFailure = {
  error: {
    code: string;
    message: string;
    details?: unknown;
    correlationId?: string;
  };
};

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly details?: unknown;

  constructor(status: number, message: string, code?: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
