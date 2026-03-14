import { withProtectedRoute } from "@/lib/core/api/route";
import { ok } from "@/lib/core/api/http";
import { ApiError } from "@/lib/core/api/errors";
import {
  chatWithAssistant,
  getChatHistory,
  clearChatHistory,
} from "@/lib/modules/ai/chatbot-service";

export const POST = withProtectedRoute(
  { auditAction: "ai.chatbot.message", auditEntityType: "chatbot" },
  async ({ request, session }) => {
    const body = (await request.json()) as Partial<{ message: string }>;

    if (!body.message?.trim()) {
      throw new ApiError(400, "VALIDATION_ERROR", "Message is required");
    }

    const result = chatWithAssistant(session.userId, body.message.trim());
    return ok(result);
  },
);

export const GET = withProtectedRoute(
  { auditAction: "ai.chatbot.history", auditEntityType: "chatbot" },
  async ({ session }) => {
    return ok({ messages: getChatHistory(session.userId) });
  },
);

export const DELETE = withProtectedRoute(
  { auditAction: "ai.chatbot.clear", auditEntityType: "chatbot" },
  async ({ session }) => {
    clearChatHistory(session.userId);
    return ok({ cleared: true });
  },
);
