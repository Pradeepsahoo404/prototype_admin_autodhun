import type { QueryStatus } from "@reduxjs/toolkit/query";

/** True only while the first request for a gated admin query is in flight. */
export function isAdminQueryPending(canFetch: boolean, status: QueryStatus): boolean {
  if (!canFetch) return false;
  return status === "pending";
}
