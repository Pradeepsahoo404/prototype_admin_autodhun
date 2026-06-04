import type { ToastInput } from "@/components/providers/toast-provider";
import { formatApiErrorMessage, getApiErrorKind } from "@/lib/api-error-kind";

type ShowToast = (toast: ToastInput) => void;

export function toastFromError(error: unknown, fallback = "Something went wrong."): ToastInput {
  const kind = getApiErrorKind(error);
  return {
    variant: kind === "network" ? "network" : "error",
    message: formatApiErrorMessage(error) || fallback
  };
}

function scheduleToast(showToast: ShowToast, toast: ToastInput) {
  queueMicrotask(() => showToast(toast));
}

export async function runWithToast<T>(
  showToast: ShowToast,
  action: () => Promise<T>,
  successMessage: string
): Promise<T | undefined> {
  try {
    const result = await action();
    scheduleToast(showToast, { variant: "success", message: successMessage });
    return result;
  } catch (error) {
    scheduleToast(showToast, toastFromError(error));
    return undefined;
  }
}

export async function runWithToastThenNavigate(
  showToast: ShowToast,
  action: () => Promise<unknown>,
  successMessage: string,
  navigate: () => void
): Promise<boolean> {
  try {
    await action();
    scheduleToast(showToast, { variant: "success", message: successMessage });
    navigate();
    return true;
  } catch (error) {
    scheduleToast(showToast, toastFromError(error));
    return false;
  }
}
