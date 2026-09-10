"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";
import clsx from "clsx";

export type ToastType = "success" | "warning" | "error" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextValue {
  showToast: (props: Omit<ToastItem, "id">) => void;
  toast: (props: Omit<ToastItem, "id">) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, title, message, duration = 3500 }: Omit<ToastItem, "id">) => {
      const id = Math.random().toString(36).substring(2, 9);
      const newToast: ToastItem = { id, type, title, message, duration };
      setToasts((prev) => [...prev.slice(-3), newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const success = useCallback((title: string, message?: string) => showToast({ type: "success", title, message }), [showToast]);
  const error = useCallback((title: string, message?: string) => showToast({ type: "error", title, message }), [showToast]);
  const warning = useCallback((title: string, message?: string) => showToast({ type: "warning", title, message }), [showToast]);
  const info = useCallback((title: string, message?: string) => showToast({ type: "info", title, message }), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, toast: showToast, success, error, warning, info }}>
      {children}

      {/* Floating Reactive Toast Container */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.type === "success"
              ? CheckCircle2
              : toast.type === "error"
              ? XCircle
              : toast.type === "warning"
              ? AlertTriangle
              : Info;

          return (
            <div
              key={toast.id}
              className={clsx(
                "pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl shadow-xl border backdrop-blur-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-3",
                toast.type === "success" && "bg-emerald-950/90 border-emerald-500/40 text-emerald-100 shadow-emerald-950/30",
                toast.type === "error" && "bg-rose-950/90 border-rose-500/40 text-rose-100 shadow-rose-950/30",
                toast.type === "warning" && "bg-amber-950/90 border-amber-500/40 text-amber-100 shadow-amber-950/30",
                toast.type === "info" && "bg-slate-900/90 border-slate-700/60 text-slate-100 shadow-slate-950/30"
              )}
            >
              <div
                className={clsx(
                  "p-1 rounded-lg shrink-0 mt-0.5",
                  toast.type === "success" && "bg-emerald-500/20 text-emerald-300",
                  toast.type === "error" && "bg-rose-500/20 text-rose-300",
                  toast.type === "warning" && "bg-amber-500/20 text-amber-300",
                  toast.type === "info" && "bg-blue-500/20 text-blue-300"
                )}
              >
                <Icon size={16} className="stroke-[2.5]" />
              </div>

              <div className="flex-1 min-w-0 pr-1">
                <p className="text-xs font-bold leading-tight tracking-tight">{toast.title}</p>
                {toast.message && (
                  <p className="text-[11px] opacity-80 mt-0.5 line-clamp-2 leading-relaxed font-medium">
                    {toast.message}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-md text-white/50 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                title="Dismiss"
              >
                <X size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
