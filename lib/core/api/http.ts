import { NextResponse } from "next/server";
import { ApiError } from "@/lib/core/api/errors";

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

export function ok<T>(data: T, init?: { status?: number; meta?: Record<string, unknown> }) {
  return NextResponse.json<ApiSuccess<T>>(
    { data, ...(init?.meta ? { meta: init.meta } : {}) },
    { status: init?.status ?? 200 },
  );
}

export function fail(error: ApiError, correlationId?: string) {
  const body: ApiFailure = {
    error: {
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
      ...(correlationId ? { correlationId } : {}),
    },
  };

  return NextResponse.json(body, { status: error.status });
}
