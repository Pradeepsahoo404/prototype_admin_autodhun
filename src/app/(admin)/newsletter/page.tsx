"use client";

import { useCallback, useMemo, useState } from "react";
import { Copy, Mail, Trash2, Users } from "lucide-react";

import { useToast } from "@/components/providers/toast-provider";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { AdminListPagination } from "@/components/ui/admin-list-pagination";
import { AdminListSearch } from "@/components/ui/admin-list-search";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingBlock } from "@/components/ui/loading-block";
import { PageHeader } from "@/components/ui/page-header";
import { isAdminQueryPending } from "@/lib/admin-query-state";
import { isAuthenticated } from "@/lib/auth";
import { formatApiError } from "@/lib/format-api-error";
import { runWithToast } from "@/lib/mutation-toast";
import { usePaginatedList } from "@/lib/use-paginated-list";
import { useHasMounted } from "@/lib/use-has-mounted";
import type { NewsletterSubscriberAdmin } from "@/types/api";
import {
  useDeleteNewsletterSubscriberMutation,
  useListNewsletterSubscribersQuery
} from "@/store/api/adminApi";

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    });
  } catch {
    return iso;
  }
}

function formatRelative(iso: string) {
  try {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    return formatDate(iso);
  } catch {
    return iso;
  }
}

export default function NewsletterPage() {
  const { showToast } = useToast();
  const mounted = useHasMounted();
  const canFetch = mounted && isAuthenticated();
  const { data, status, isError, error, refetch } = useListNewsletterSubscribersQuery(
    undefined,
    { skip: !canFetch }
  );
  const listPending = isAdminQueryPending(canFetch, status);
  const [deleteSubscriber] = useDeleteNewsletterSubscriberMutation();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const subscribers = data?.subscribers ?? [];
  const total = data?.total ?? subscribers.length;

  const filterSubscriber = useCallback((s: NewsletterSubscriberAdmin, q: string) => {
    return s.email.toLowerCase().includes(q) || s.source.toLowerCase().includes(q);
  }, []);

  const {
    search,
    setSearch,
    page,
    pageSize,
    setPageSize,
    paginated,
    totalFiltered,
    totalPages,
    rangeStart,
    rangeEnd,
    canPrev,
    canNext,
    goPrev,
    goNext
  } = usePaginatedList(subscribers, filterSubscriber, 10);

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const thisWeek = subscribers.filter((s) => new Date(s.subscribedAt).getTime() >= weekAgo).length;
    const sources = new Set(subscribers.map((s) => s.source.toLowerCase())).size;
    return { thisWeek, sources };
  }, [subscribers]);

  async function onDelete(id: string) {
    await runWithToast(
      showToast,
      () => deleteSubscriber(id).unwrap(),
      "Subscriber removed."
    );
  }

  async function copyEmail(id: string, email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* ignore */
    }
  }

  if (!mounted) {
    return (
      <>
        <PageHeader
          title="Newsletter"
          description="Emails collected from the footer “Stay Tuned” subscribe form on the marketing site."
        />
        <LoadingBlock />
      </>
    );
  }

  if (!isAuthenticated()) {
    return (
      <>
        <PageHeader title="Newsletter" />
        <AlertBanner>
          Please{" "}
          <a href="/login?from=/newsletter" className="underline">
            sign in
          </a>
          .
        </AlertBanner>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Emails collected from the footer “Stay Tuned” subscribe form on the marketing site."
      />

      {isError ? (
        <AlertBanner className="mb-6">
          {formatApiError(error)}
          <button type="button" className="ml-3 underline" onClick={() => refetch()}>
            Retry
          </button>
        </AlertBanner>
      ) : null}

      {listPending ? (
        <LoadingBlock />
      ) : (
        <>
          <div className="admin-inquiry-stats">
            <div className="admin-inquiry-stat">
              <p className="admin-inquiry-stat-value">{total}</p>
              <p className="admin-inquiry-stat-label">Total subscribers</p>
            </div>
            <div className="admin-inquiry-stat">
              <p className="admin-inquiry-stat-value text-[var(--color-primary)]">{stats.thisWeek}</p>
              <p className="admin-inquiry-stat-label">Joined this week</p>
            </div>
            <div className="admin-inquiry-stat">
              <p className="admin-inquiry-stat-value">{stats.sources}</p>
              <p className="admin-inquiry-stat-label">Signup sources</p>
            </div>
          </div>

          {subscribers.length === 0 ? (
            <EmptyState hint="Subscribers appear when visitors use Subscribe in the site footer." />
          ) : (
            <div className="admin-card admin-card-list">
              <AdminListSearch
                value={search}
                onChange={setSearch}
                placeholder="Search by email or source…"
                matchCount={totalFiltered}
              />

              {totalFiltered === 0 ? (
                <p className="p-10 text-center text-sm text-[var(--color-muted)]">
                  No subscribers match your search.
                </p>
              ) : (
                <>
                  <div className="admin-list-body">
                    {paginated.map((s) => {
                      const initial = (s.email[0] ?? "?").toUpperCase();
                      return (
                        <div key={s.id} className="admin-subscriber-row">
                          <span className="admin-subscriber-avatar" aria-hidden>
                            {initial}
                          </span>
                          <div className="min-w-0 flex-1">
                            <a
                              href={`mailto:${s.email}`}
                              className="block truncate font-semibold text-[var(--foreground)] transition hover:text-[var(--color-primary)]"
                            >
                              {s.email}
                            </a>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <span className="admin-source-pill">{s.source}</span>
                              <span className="text-xs text-[var(--color-muted)]">
                                {formatRelative(s.subscribedAt)}
                              </span>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={copiedId === s.id ? "Copied" : "Copy email"}
                              className="admin-icon-action size-9"
                              onClick={() => copyEmail(s.id, s.email)}
                            >
                              {copiedId === s.id ? (
                                <span className="text-[10px] font-bold text-[var(--color-primary)]">
                                  OK
                                </span>
                              ) : (
                                <Copy className="size-4" />
                              )}
                            </button>
                            <a
                              href={`mailto:${s.email}`}
                              aria-label="Send email"
                              className="admin-icon-action size-9"
                            >
                              <Mail className="size-4" />
                            </a>
                            <ConfirmAction
                              description={
                                <>
                                  Remove{" "}
                                  <span className="font-semibold text-[var(--text-body)]">
                                    {s.email}
                                  </span>{" "}
                                  from the subscriber list? This can&apos;t be undone.
                                </>
                              }
                              onConfirm={() => onDelete(s.id)}
                            >
                              {(open) => (
                                <button
                                  type="button"
                                  aria-label="Delete subscriber"
                                  className="admin-icon-action admin-icon-action--danger size-9"
                                  onClick={open}
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              )}
                            </ConfirmAction>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <AdminListPagination
                    page={page}
                    totalPages={totalPages}
                    pageSize={pageSize}
                    rangeStart={rangeStart}
                    rangeEnd={rangeEnd}
                    totalFiltered={totalFiltered}
                    canPrev={canPrev}
                    canNext={canNext}
                    onPageSizeChange={setPageSize}
                    onPrev={goPrev}
                    onNext={goNext}
                  />
                </>
              )}
            </div>
          )}

          {subscribers.length > 0 ? (
            <p className="mt-4 flex items-center gap-2 text-xs text-[var(--color-muted)]">
              <Users className="size-3.5 shrink-0" />
              Subscribers are stored when visitors submit the footer newsletter form on the live site.
            </p>
          ) : null}
        </>
      )}
    </>
  );
}
