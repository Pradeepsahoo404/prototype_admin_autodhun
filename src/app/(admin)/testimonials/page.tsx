"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { AdminManagedList } from "@/components/ui/admin-managed-list";
import { AdminStatusPill } from "@/components/ui/admin-status-pill";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { runWithToast } from "@/lib/mutation-toast";
import type { TestimonialAdmin } from "@/types/api";
import { useDeleteTestimonialMutation, useListTestimonialsQuery } from "@/store/api/adminApi";

export default function TestimonialsListPage() {
  const { showToast } = useToast();
  const { data, isLoading } = useListTestimonialsQuery();
  const [deleteItem] = useDeleteTestimonialMutation();

  const testimonials = data?.testimonials ?? [];

  const stats = useMemo(
    () => [
      { label: "Total quotes", value: testimonials.length },
      {
        label: "In carousel",
        value: testimonials.filter((t) => t.isActive).length,
        highlight: true
      },
      {
        label: "Hidden",
        value: testimonials.filter((t) => !t.isActive).length
      }
    ],
    [testimonials]
  );

  const filterTestimonial = useCallback((t: TestimonialAdmin, q: string) => {
    return (
      t.name.toLowerCase().includes(q) ||
      t.role.toLowerCase().includes(q) ||
      t.quote.toLowerCase().includes(q) ||
      t.slug.toLowerCase().includes(q)
    );
  }, []);

  const mapRow = useCallback(
    (t: TestimonialAdmin) => {
      const initial = (t.name[0] ?? "?").toUpperCase();
      return {
        id: t.slug,
        editHref: `/testimonials/${t.slug}`,
        deleteLabel: t.name,
        onDelete: async () => {
          await runWithToast(
            showToast,
            () => deleteItem(t.slug).unwrap(),
            "Testimonial deleted."
          );
        },
        cells: [
          <div key="person" className="admin-table-primary-cell">
            <span className="admin-table-avatar">
              {t.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.avatarUrl} alt="" />
              ) : (
                initial
              )}
            </span>
            <div className="min-w-0">
              <span className="admin-table-primary-title">{t.name}</span>
              <span className="admin-table-primary-sub">{t.role}</span>
            </div>
          </div>,
          <p key="quote" className="admin-table-quote">
            {t.quote}
          </p>,
          <AdminStatusPill key="active" active={t.isActive} activeLabel="Live" inactiveLabel="Hidden" />
        ]
      };
    },
    [deleteItem, showToast]
  );

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Trusted by Creators carousel on the homepage."
        action={
          <Link href="/testimonials/new" className="admin-btn-primary">
            Add testimonial
          </Link>
        }
      />
      {isLoading ? (
        <LoadingBlock />
      ) : (
        <AdminManagedList
          items={testimonials}
          filterFn={filterTestimonial}
          getIsActive={(t) => t.isActive}
          stats={stats}
          searchPlaceholder="Search by name, role, or quote…"
          emptyMessage="No testimonials yet"
          emptyHint="Add quotes from artists or partners for the homepage carousel."
          columns={[
            { key: "person", label: "Creator" },
            { key: "quote", label: "Quote" },
            { key: "status", label: "Status" }
          ]}
          mapRow={mapRow}
        />
      )}
    </>
  );
}
