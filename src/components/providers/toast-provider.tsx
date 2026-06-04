"use client";

import { CheckCircle2, WifiOff, XCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";

export type ToastVariant = "success" | "error" | "network";

export type ToastInput = {
  variant: ToastVariant;
  message: string;
  durationMs?: number;
};

type ToastItem = ToastInput & { id: string };

const PENDING_TOAST_KEY = "admin-toast";
export const ADMIN_TOAST_PENDING_EVENT = "admin-toast-pending";

const ToastContext = createContext<{
  showToast: (toast: ToastInput) => void;
} | null>(null);

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return <CheckCircle2 className="admin-toast-icon admin-toast-icon--success" aria-hidden />;
  }
  if (variant === "network") {
    return <WifiOff className="admin-toast-icon admin-toast-icon--network" aria-hidden />;
  }
  return <XCircle className="admin-toast-icon admin-toast-icon--error" aria-hidden />;
}

function readPendingToast(): ToastInput | null {
  try {
    const raw = sessionStorage.getItem(PENDING_TOAST_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_TOAST_KEY);
    const parsed = JSON.parse(raw) as ToastInput;
    if (parsed?.variant && parsed?.message) return parsed;
  } catch {
    sessionStorage.removeItem(PENDING_TOAST_KEY);
  }
  return null;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [portalReady, setPortalReady] = useState(false);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ variant, message, durationMs = 4500 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, variant, message, durationMs }]);

      const timer = setTimeout(() => dismiss(id), durationMs);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  const drainPendingToast = useCallback(() => {
    const pending = readPendingToast();
    if (pending) {
      showToast(pending);
    }
  }, [showToast]);

  useEffect(() => {
    setPortalReady(true);
    drainPendingToast();
  }, [drainPendingToast]);

  useEffect(() => {
    drainPendingToast();
  }, [pathname, drainPendingToast]);

  useEffect(() => {
    const onPending = () => drainPendingToast();
    window.addEventListener(ADMIN_TOAST_PENDING_EVENT, onPending);
    return () => window.removeEventListener(ADMIN_TOAST_PENDING_EVENT, onPending);
  }, [drainPendingToast]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const viewport = (
    <div className="admin-toast-viewport" aria-live="polite" aria-relevant="additions">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`admin-toast admin-toast--${toast.variant}`}
          role="status"
        >
          <ToastIcon variant={toast.variant} />
          <p className="admin-toast-message">{toast.message}</p>
          <button
            type="button"
            className="admin-toast-dismiss"
            aria-label="Dismiss"
            onClick={() => dismiss(toast.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {portalReady && typeof document !== "undefined"
        ? createPortal(viewport, document.body)
        : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

export function queueToastAfterNavigation(toast: ToastInput) {
  try {
    sessionStorage.setItem(PENDING_TOAST_KEY, JSON.stringify(toast));
  } catch {
    /* ignore quota / private mode */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(ADMIN_TOAST_PENDING_EVENT));
  }
}
