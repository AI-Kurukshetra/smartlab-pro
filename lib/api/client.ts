import { ApiClientError, ApiFailure, ApiSuccess } from "@/lib/api/types";
import { clearStoredAuth, readStoredAuth } from "@/lib/api/session";

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
};

function withQuery(path: string, query?: RequestOptions["query"]): string {
  if (!query) {
    return path;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const suffix = params.toString();
  return suffix ? `${path}?${suffix}` : path;
}

function onUnauthorized(): void {
  clearStoredAuth();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiSuccess<T>> {
  const auth = readStoredAuth();
  const response = await fetch(withQuery(path, options.query), {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(auth?.sessionHeader ? { "x-smartlab-session": auth.sessionHeader } : {}),
    },
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const failure = payload as ApiFailure;
    if (response.status === 401) {
      onUnauthorized();
    }

    throw new ApiClientError(
      response.status,
      failure?.error?.message ?? "Request failed",
      failure?.error?.code,
      failure?.error?.details,
    );
  }

  return payload as ApiSuccess<T>;
}
