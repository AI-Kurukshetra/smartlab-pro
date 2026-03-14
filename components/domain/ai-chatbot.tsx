"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { Button } from "@/components/ui/button";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

function formatMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, '<code class="rounded bg-[var(--color-surface-subtle)] px-1 py-0.5 text-xs font-mono">$1</code>')
    .replace(/\n/g, "<br />");
}

export function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open && messages.length === 0) {
      apiRequest<{ messages: ChatMessage[] }>("/api/v1/ai/chatbot")
        .then((res) => {
          if (res.data.messages.length > 0) {
            setMessages(res.data.messages);
          }
        })
        .catch(() => {});
    }
  }, [open, messages.length]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setLoading(true);

    const optimisticUser: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await apiRequest<{ messages: ChatMessage[]; latestReply: ChatMessage }>(
        "/api/v1/ai/chatbot",
        { method: "POST", body: { message: userMessage } },
      );
      setMessages(res.data.messages);
    } catch {
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: "Sorry, I encountered an error processing your request. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    try {
      await apiRequest("/api/v1/ai/chatbot", { method: "DELETE" });
      setMessages([]);
    } catch {}
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-[var(--shadow-xl)] transition-all duration-[var(--transition-base)] hover:scale-105 active:scale-95 ${
          open
            ? "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)]"
            : "bg-gradient-to-br from-[var(--color-primary)] to-indigo-700 text-white"
        }`}
        aria-label={open ? "Close assistant" : "Open AI assistant"}
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a8 8 0 0 0-8 8c0 3.4 2.1 6.3 5 7.4V20a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-2.6c2.9-1.1 5-4 5-7.4a8 8 0 0 0-8-8z" />
            <circle cx="9" cy="10" r="1" fill="currentColor" />
            <circle cx="15" cy="10" r="1" fill="currentColor" />
            <path d="M9 14c.5.5 1.5 1 3 1s2.5-.5 3-1" />
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 flex w-[min(26rem,calc(100vw-3rem))] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xl)] animate-slide-in-up"
          style={{ height: "min(580px, calc(100vh - 8rem))" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-gradient-to-r from-[var(--color-primary)] to-indigo-700 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-sm">
                🤖
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Lab Assistant</h3>
                <p className="text-[11px] text-white/60">AI-powered laboratory guide</p>
              </div>
            </div>
            <button
              onClick={clearChat}
              className="rounded-[var(--radius-sm)] px-2 py-1 text-[11px] font-medium text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              title="Clear chat"
            >
              Clear
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center animate-fade-in">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xl">
                  🧪
                </div>
                <h4 className="text-sm font-semibold text-[var(--foreground)]">SmartLab AI Assistant</h4>
                <p className="mt-1 max-w-xs text-xs text-[var(--color-muted)]">
                  Ask me about lab procedures, QC rules, reference ranges, compliance, or how to use SmartLab Pro.
                </p>
                <div className="mt-4 grid gap-2 w-full">
                  {[
                    "What is the order of draw?",
                    "Explain Westgard rules",
                    "CBC reference ranges",
                    "How do I navigate SmartLab?",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setInput(suggestion);
                        inputRef.current?.focus();
                      }}
                      className="rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-left text-xs text-[var(--color-muted)] transition-colors hover:border-[var(--color-primary-muted)] hover:text-[var(--foreground)]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[var(--radius-md)] px-4 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[var(--color-primary)] text-white rounded-br-sm"
                      : "border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--foreground)] rounded-bl-sm"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div
                      className="prose-sm [&_strong]:font-semibold [&_code]:text-[var(--color-primary)] [&_table]:text-xs [&_table]:w-full [&_th]:text-left [&_th]:pr-3 [&_td]:pr-3 [&_th]:py-0.5 [&_td]:py-0.5"
                      dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }}
                    />
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-[var(--radius-md)] rounded-bl-sm border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-[var(--color-muted-foreground)] animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 rounded-full bg-[var(--color-muted-foreground)] animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 rounded-full bg-[var(--color-muted-foreground)] animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={send} className="border-t border-[var(--color-border)] p-3">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about lab procedures..."
                className="flex-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-all placeholder:text-[var(--color-muted-foreground)] focus:border-[var(--color-primary)] focus:shadow-[var(--shadow-glow)]"
                disabled={loading}
              />
              <Button type="submit" size="sm" disabled={loading || !input.trim()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
