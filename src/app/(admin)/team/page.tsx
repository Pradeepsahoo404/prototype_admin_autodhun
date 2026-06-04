"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { AdminManagedList } from "@/components/ui/admin-managed-list";
import { AdminStatusPill } from "@/components/ui/admin-status-pill";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { formatApiError } from "@/lib/format-api-error";
import { runWithToast } from "@/lib/mutation-toast";
import type { TeamMemberAdmin } from "@/types/api";
import { useDeleteTeamMutation, useListTeamQuery } from "@/store/api/adminApi";

export default function TeamListPage() {
  const { showToast } = useToast();
  const { data, isLoading, error } = useListTeamQuery();
  const [deleteTeam] = useDeleteTeamMutation();

  const members = data?.members ?? [];

  const stats = useMemo(
    () => [
      { label: "Total portraits", value: members.length },
      {
        label: "Live on homepage",
        value: members.filter((m) => m.isActive).length,
        highlight: true
      },
      {
        label: "Columns in use",
        value: new Set(members.map((m) => m.column)).size
      }
    ],
    [members]
  );

  const filterMember = useCallback((m: TeamMemberAdmin, q: string) => {
    return (
      m.slug.toLowerCase().includes(q) ||
      m.alt.toLowerCase().includes(q) ||
      String(m.column).includes(q) ||
      m.height.toLowerCase().includes(q)
    );
  }, []);

  const mapRow = useCallback(
    (m: TeamMemberAdmin) => ({
      id: m.slug,
      editHref: `/team/${m.slug}`,
      deleteLabel: m.slug,
      onDelete: async () => {
        await runWithToast(
          showToast,
          () => deleteTeam(m.slug).unwrap(),
          "Portrait deleted."
        );
      },
      cells: [
        <div key="name" className="admin-table-primary-cell">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.imageUrl} alt="" className="admin-table-thumb" />
          <div className="min-w-0">
            <span className="admin-table-primary-title">{m.slug}</span>
            <span className="admin-table-primary-sub">{m.alt}</span>
          </div>
        </div>,
        <span key="col" className="admin-table-mono">
          Column {m.column}
        </span>,
        <span
          key="height"
          className={
            m.height === "xl" ? "admin-height-pill admin-height-pill--xl" : "admin-height-pill"
          }
        >
          {m.height}
        </span>,
        <AdminStatusPill key="active" active={m.isActive} activeLabel="Live" inactiveLabel="Hidden" />
      ]
    }),
    [deleteTeam, showToast]
  );

  return (
    <>
      <PageHeader
        title="Faces Behind the Music"
        description="Portrait wall on the homepage (columns 1, 3–6). Column 2 is the static Preferred Provider tile."
        action={
          <Link href="/team/new" className="admin-btn-primary">
            Add portrait
          </Link>
        }
      />
      {error ? (
        <p className="mb-4 text-sm text-red-400">{formatApiError(error)}</p>
      ) : null}
      {isLoading ? (
        <LoadingBlock />
      ) : (
        <AdminManagedList
          items={members}
          filterFn={filterMember}
          getIsActive={(m) => m.isActive}
          stats={stats}
          searchPlaceholder="Search by slug, alt text, or column…"
          emptyMessage="No portraits yet"
          emptyHint="Add your first homepage portrait to get started."
          columns={[
            { key: "portrait", label: "Portrait" },
            { key: "column", label: "Column" },
            { key: "height", label: "Height" },
            { key: "status", label: "Status" }
          ]}
          mapRow={mapRow}
        />
      )}
    </>
  );
}
