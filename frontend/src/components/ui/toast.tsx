import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle, AlertCircle, Info } from "lucide-react";

type Toast = { id: string; type: "success" | "error" | "info"; message: string; hiding?: boolean };

const ToastContext = createContext<{ show: (t: Omit<Toast, "id">) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((t: Omit<Toast, "id">) => {
    const id = String(Date.now()) + Math.random().toString(36).slice(2, 8);
    setToasts((s) => [...s, { id, ...t }]);
    // schedule hide and removal
    window.setTimeout(() => {
      setToasts((s) => s.map((x) => (x.id === id ? { ...x, hiding: true } : x)));
    }, 3400);
    window.setTimeout(() => {
      setToasts((s) => s.filter((x) => x.id !== id));
    }, 4000);
  }, []);

  // clean up in case provider unmounts
  useEffect(() => {
    return () => setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="toast-viewport">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.hiding ? "toast-hide" : "toast-show"} toast--${t.type}`}>
            <div className="toast-icon">
              {t.type === "success" ? <CheckCircle size={18} /> : t.type === "error" ? <AlertCircle size={18} /> : <Info size={18} />}
            </div>
            <div className="toast-body">{t.message}</div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
