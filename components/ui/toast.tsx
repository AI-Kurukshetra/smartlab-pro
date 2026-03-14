"use client";

import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

type ToastTone = "success" | "error" | "info";

type Toast = {
  id: string;
  title: string;
  message: string;
  tone: ToastTone;
};

type ToastApi = {
  push: (title: string, message: string, tone?: ToastTone) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const toneConfig: Record<ToastTone, { bg: string; icon: string }> = {
  success: { bg: "border-emerald-200 bg-emerald-50 text-emerald-900", icon: "✓" },
  error: { bg: "border-rose-200 bg-rose-50 text-rose-900", icon: "✕" },
  info: { bg: "border-blue-200 bg-blue-50 text-blue-900", icon: "ℹ" },
};

const iconBg: Record<ToastTone, string> = {
  success: "bg-emerald-200 text-emerald-700",
  error: "bg-rose-200 text-rose-700",
  info: "bg-blue-200 text-blue-700",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((title: string, message: string, tone: ToastTone = "info") => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, title, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4200);
  }, []);

  const value = useMemo<ToastApi>(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => {
          const cfg = toneConfig[toast.tone];
          return (
            <div
              key={toast.id}
              className={`animate-slide-in-right pointer-events-auto flex items-start gap-3 rounded-[var(--radius-md)] border px-4 py-3 shadow-[var(--shadow-lg)] ${cfg.bg}`}
            >
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${iconBg[toast.tone]}`}>
                {cfg.icon}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{toast.title}</p>
                <p className="mt-0.5 text-xs opacity-80">{toast.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return ctx;
}
