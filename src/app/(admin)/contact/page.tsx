"use client";

import { useCallback, useState } from "react";
import { ChevronDown, Mail, Phone, Trash2 } from "lucide-react";

import { useToast } from "@/components/providers/toast-provider";
import { AlertBanner } from "@/components/ui/alert-banner";
import { ConfirmAction } from "@/components/ui/confirm-action";
import { AdminSelect } from "@/components/ui/admin-select";
import { AdminListPagination } from "@/components/ui/admin-list-pagination";
import { AdminListSearch } from "@/components/ui/admin-list-search";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField } from "@/components/ui/form-field";
import { LoadingBlock } from "@/components/ui/loading-block";
import { PageHeader } from "@/components/ui/page-header";
import { isAdminQueryPending } from "@/lib/admin-query-state";
import { isAuthenticated } from "@/lib/auth";
import { formatApiError } from "@/lib/format-api-error";
import { runWithToast } from "@/lib/mutation-toast";
import { usePaginatedList } from "@/lib/use-paginated-list";
import { cn } from "@/lib/utils";
import { useHasMounted } from "@/lib/use-has-mounted";
import type { ContactInquiryAdmin } from "@/types/api";
import {
  useDeleteContactInquiryMutation,
  useListContactInquiriesQuery,
  useUpdateContactStatusMutation
} from "@/store/api/adminApi";

const STATUS_OPTIONS: { value: ContactInquiryAdmin["status"]; label: string }[] = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" }
];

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

const statusBadge: Record<ContactInquiryAdmin["status"], string> = {
  new: "admin-status-new rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
  read: "admin-status-read rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
  replied: "admin-status-replied rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
};

export default function ContactInquiriesPage() {
  const { showToast } = useToast();
  const mounted = useHasMounted();
  const canFetch = mounted && isAuthenticated();
  const { data, status, isError, error, refetch } = useListContactInquiriesQuery(undefined, {
    skip: !canFetch
  });
  const listPending = isAdminQueryPending(canFetch, status);
  const [updateStatus] = useUpdateContactStatusMutation();
  const [deleteInquiry] = useDeleteContactInquiryMutation();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const inquiries = data?.inquiries ?? [];
  const total = data?.total ?? inquiries.length;
  const newCount = inquiries.filter((i) => i.status === "new").length;
  const readCount = inquiries.filter((i) => i.status === "read").length;
  const repliedCount = inquiries.filter((i) => i.status === "replied").length;

  const filterInquiry = useCallback((i: ContactInquiryAdmin, q: string) => {
    return (
      i.name.toLowerCase().includes(q) ||
      i.email.toLowerCase().includes(q) ||
      (i.phone ?? "").toLowerCase().includes(q) ||
      i.message.toLowerCase().includes(q) ||
      i.status.toLowerCase().includes(q)
    );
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
  } = usePaginatedList(inquiries, filterInquiry, 10);

  async function onStatusChange(id: string, next: ContactInquiryAdmin["status"]) {
    await runWithToast(
      showToast,
      () => updateStatus({ id, status: next }).unwrap(),
      "Status updated."
    );
  }

  async function onDelete(id: string) {
    const ok = await runWithToast(
      showToast,
      () => deleteInquiry(id).unwrap(),
      "Submission deleted."
    );
    if (ok && expandedId === id) setExpandedId(null);
  }

  if (!mounted) {
    return (
      <>
        <PageHeader
          title="Get in Touch"
          description="Submissions from the /get-in-touch contact form on the marketing site."
        />
        <LoadingBlock />
      </>
    );
  }

  if (!isAuthenticated()) {
    return (
      <>
        <PageHeader title="Get in Touch" />
        <AlertBanner>
          Please{" "}
          <a href="/login?from=/contact" className="underline">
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
        title="Get in Touch"
        description="Submissions from the /get-in-touch contact form on the marketing site."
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
              <p className="admin-inquiry-stat-label">Total submissions</p>
            </div>
            <div className="admin-inquiry-stat">
              <p className="admin-inquiry-stat-value text-[var(--color-primary)]">{newCount}</p>
              <p className="admin-inquiry-stat-label">New</p>
            </div>
            <div className="admin-inquiry-stat">
              <p className="admin-inquiry-stat-value">{readCount + repliedCount}</p>
              <p className="admin-inquiry-stat-label">Read / replied</p>
            </div>
          </div>

          {inquiries.length === 0 ? (
            <EmptyState hint="Entries appear when someone submits the Get in Touch form on the site." />
          ) : (
            <div className="admin-card admin-card-list">
              <AdminListSearch
                value={search}
                onChange={setSearch}
                placeholder="Search by name, email, phone, message, or status…"
                matchCount={totalFiltered}
              />

              {totalFiltered === 0 ? (
                <p className="p-10 text-center text-sm text-[var(--color-muted)]">
                  No submissions match your search.
                </p>
              ) : (
                <>
                  <div className="admin-list-body-padded space-y-3">
                    {paginated.map((inquiry) => {
                      const open = expandedId === inquiry.id;
                      return (
                        <article
                          key={inquiry.id}
                          className={cn(
                            "admin-inquiry-card",
                            inquiry.status === "new" && "admin-inquiry-card--new"
                          )}
                        >
                          <button
                            type="button"
                            className="admin-inquiry-card-header"
                            onClick={() => setExpandedId(open ? null : inquiry.id)}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-[var(--foreground)]">{inquiry.name}</p>
                              <p className="mt-0.5 truncate text-sm text-[var(--color-muted)]">
                                {inquiry.email}
                                {inquiry.phone ? ` · ${inquiry.phone}` : ""}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                                statusBadge[inquiry.status]
                              )}
                            >
                              {inquiry.status}
                            </span>
                            <span className="hidden shrink-0 text-xs text-[var(--color-muted)] sm:inline">
                              {formatDate(inquiry.createdAt)}
                            </span>
                            <ChevronDown
                              className={cn(
                                "size-5 shrink-0 text-[var(--color-muted)] transition-transform duration-200",
                                open && "rotate-180"
                              )}
                              aria-hidden
                            />
                          </button>

                          {open ? (
                            <div className="border-t border-[var(--color-border)] px-4 py-5 sm:px-5">
                              <p className="mb-4 text-xs text-[var(--color-muted)] sm:hidden">
                                {formatDate(inquiry.createdAt)}
                              </p>

                              <div
                                className="mb-5 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end"
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => e.stopPropagation()}
                              >
                                <div className="w-full min-w-[200px] sm:max-w-[220px]">
                                  <FormField label="Status">
                                    <AdminSelect
                                      size="sm"
                                      aria-label="Inquiry status"
                                      value={inquiry.status}
                                      options={STATUS_OPTIONS}
                                      onChange={(v) =>
                                        onStatusChange(
                                          inquiry.id,
                                          v as ContactInquiryAdmin["status"]
                                        )
                                      }
                                    />
                                  </FormField>
                                </div>
                                {inquiry.emailSent ? (
                                  <span className="pb-1 text-xs font-medium text-[var(--color-muted)]">
                                    Notification email sent
                                  </span>
                                ) : (
                                  <span className="pb-1 text-xs font-medium text-amber-400/90">
                                    Email not sent (check SMTP)
                                  </span>
                                )}
                              </div>

                              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-muted)]">
                                Message
                              </p>
                              <p className="admin-inquiry-message">{inquiry.message}</p>

                              <div className="mt-5 flex flex-wrap items-center gap-3">
                                <a
                                  href={`mailto:${inquiry.email}`}
                                  className="admin-btn-ghost text-[13px]"
                                >
                                  <Mail className="size-4" />
                                  Reply by email
                                </a>
                                {inquiry.phone ? (
                                  <a
                                    href={`tel:${inquiry.phone.replace(/\D/g, "")}`}
                                    className="admin-btn-ghost text-[13px]"
                                  >
                                    <Phone className="size-4" />
                                    {inquiry.phone}
                                  </a>
                                ) : null}
                                <ConfirmAction
                                  description={
                                    <>
                                      Delete submission from{" "}
                                      <span className="font-semibold text-[var(--text-body)]">
                                        {inquiry.name}
                                      </span>
                                      ? This action can&apos;t be undone.
                                    </>
                                  }
                                  onConfirm={() => onDelete(inquiry.id)}
                                >
                                  {(open) => (
                                    <button
                                      type="button"
                                      className="admin-btn-ghost text-[13px] text-red-400 hover:text-red-300"
                                      onClick={open}
                                    >
                                      <Trash2 className="size-4" />
                                      Delete
                                    </button>
                                  )}
                                </ConfirmAction>
                              </div>
                            </div>
                          ) : null}
                        </article>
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
        </>
      )}
    </>
  );
}
