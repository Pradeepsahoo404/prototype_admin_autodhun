import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

import { formatApiError } from "@/lib/format-api-error";

export type ApiErrorKind = "network" | "api";

export function getApiErrorKind(error: unknown): ApiErrorKind {
  if (!error || typeof error !== "object" || !("status" in error)) {
    return "api";
  }

  const status = (error as FetchBaseQueryError).status;
  if (
    status === "FETCH_ERROR" ||
    status === "TIMEOUT_ERROR" ||
    status === "PARSING_ERROR"
  ) {
    return "network";
  }

  return "api";
}

export function formatApiErrorMessage(error: unknown): string {
  if (getApiErrorKind(error) === "network") {
    return "Network error. Check your connection and try again.";
  }
  return formatApiError(error);
}
