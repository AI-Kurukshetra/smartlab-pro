import { NextRequest } from "next/server";
import { ApiError, isApiError } from "@/lib/core/api/errors";
import { fail } from "@/lib/core/api/http";
import { isSessionStale } from "@/lib/core/auth/policies";
import { Session } from "@/lib/core/auth/types";
import { getQcDashboard } from "@/lib/modules/qc/service";
import { listResults } from "@/lib/modules/results/service";
import { listAlerts } from "@/lib/modules/alerts/service";

export const dynamic = "force-dynamic";

function decodeSessionToken(value: string): Session | null {
  try {
    const json = Buffer.from(value, "base64").toString("utf8");
    const parsed = JSON.parse(json) as Session;
    if (!parsed.userId || !parsed.email || !parsed.role || !parsed.lastAuthenticatedAt) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function sseEvent(name: string, data: unknown): string {
  return `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const token = request.nextUrl.searchParams.get("session");
    if (!token) {
      throw new ApiError(401, "UNAUTHORIZED", "session token is required");
    }

    const session = decodeSessionToken(token);
    if (!session || isSessionStale(session.lastAuthenticatedAt)) {
      throw new ApiError(401, "UNAUTHORIZED", "Invalid or expired session token");
    }

    const encoder = new TextEncoder();
    let timer: NodeJS.Timeout | null = null;

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        const sendSnapshot = () => {
          controller.enqueue(encoder.encode(sseEvent("qc", getQcDashboard(listResults()))));
          controller.enqueue(encoder.encode(sseEvent("alerts", { alerts: listAlerts() })));
          controller.enqueue(encoder.encode(sseEvent("heartbeat", { at: new Date().toISOString() })));
        };

        sendSnapshot();
        timer = setInterval(sendSnapshot, 15000);
      },
      cancel() {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const apiError = isApiError(error) ? error : new ApiError(500, "INTERNAL_ERROR", "Unexpected server error");
    return fail(apiError);
  }
}