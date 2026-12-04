"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastTone = "success" | "error" | "info";

type ToastItem = {
  id: string;
  tone: ToastTone;
  message: string;
};

type ToastContextValue = {
  toast: (message: string, tone?: ToastTone) => void;
};

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = React.useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => [...prev, { id, tone, message }]);
      window.setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );

  const value = React.useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-3 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2 sm:right-5 sm:bottom-5"
      >
        {items.map((item) => {
          const Icon =
            item.tone === "success"
              ? CheckCircle2
              : item.tone === "error"
                ? AlertCircle
                : Info;
          const accentClass =
            item.tone === "success"
              ? "border-l-2 border-l-[var(--moss)] text-[var(--foreground)]"
              : item.tone === "error"
                ? "border-l-2 border-l-[var(--destructive)] text-[#FCA5A5]"
                : "border-l-2 border-l-[var(--copper)] text-[var(--foreground)]";

          return (
            <div
              key={item.id}
              role="status"
              className={`hr-glass pointer-events-auto flex items-center justify-between gap-3 bg-[var(--popover)] px-3.5 py-2.5 text-xs ${accentClass}`}
            >
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{item.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="p-0.5 opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return ctx;
}
