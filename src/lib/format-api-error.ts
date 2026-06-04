import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

import type { ApiError } from "@/types/api";

export function formatApiError(error: unknown): string {
  if (!error || typeof error !== "object") return "Something went wrong";

  if ("status" in error && error.status === "CUSTOM_ERROR") {
    const data = (error as FetchBaseQueryError).data as ApiError | undefined;
    if (data?.message) return data.message;
  }

  if ("data" in error) {
    const data = (error as { data?: ApiError }).data;
    if (data?.message) return data.message;
  }

  if ("error" in error && typeof (error as { error: string }).error === "string") {
    return (error as { error: string }).error;
  }

  return "Request failed";
}
