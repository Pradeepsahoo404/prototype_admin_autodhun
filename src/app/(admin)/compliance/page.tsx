"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";

import { useToast } from "@/components/providers/toast-provider";
import { AdminManagedList } from "@/components/ui/admin-managed-list";
import { AdminStatusPill } from "@/components/ui/admin-status-pill";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { runWithToast } from "@/lib/mutation-toast";
import type { ComplianceDocumentAdmin } from "@/types/api";
import {
  useDeleteComplianceDocumentMutation,
  useListComplianceDocumentsQuery
} from "@/store/api/adminApi";

export default function ComplianceListPage() {
  const { showToast } = useToast();
  const { data, isLoading } = useListComplianceDocumentsQuery();
  const [deleteDoc] = useDeleteComplianceDocumentMutation();

  const documents = data?.documents ?? [];

  const stats = useMemo(
    () => [
      { label: "Documents", value: documents.length },
      {
        label: "In footer",
        value: documents.filter((d) => d.isActive).length,
        highlight: true
      },
      {
        label: "PDF ready",
        value: documents.filter((d) => Boolean(d.pdfUrl)).length
      }
    ],
    [documents]
  );

  const filterDoc = useCallback((d: ComplianceDocumentAdmin, q: string) => {
    return (
      d.label.toLowerCase().includes(q) ||
      d.slug.toLowerCase().includes(q) ||
      d.fileName.toLowerCase().includes(q)
    );
  }, []);

  const mapRow = useCallback(
    (d: ComplianceDocumentAdmin) => ({
      id: d.slug,
      editHref: `/compliance/${d.slug}`,
      deleteLabel: d.label,
      onDelete: async () => {
        await runWithToast(
          showToast,
          () => deleteDoc(d.slug).unwrap(),
          "Compliance document deleted."
        );
      },
      cells: [
        <div key="label" className="min-w-0">
          <span className="admin-table-primary-title block">{d.label}</span>
          <span className="admin-table-primary-sub">{d.slug}</span>
        </div>,
        <span key="pdf" className="admin-table-mono">
          {d.pdfUrl ? "Uploaded" : "Missing"}
        </span>,
        <AdminStatusPill
          key="active"
          active={d.isActive}
          activeLabel="In footer"
          inactiveLabel="Hidden"
        />
      ]
    }),
    [deleteDoc, showToast]
  );

  return (
    <>
      <PageHeader
        title="Compliance"
        description="Footer legal PDFs — each item has a public preview and download page."
        action={
          <Link href="/compliance/new" className="admin-btn-primary">
            Add document
          </Link>
        }
      />
      {isLoading ? (
        <LoadingBlock />
      ) : (
        <AdminManagedList
          items={documents}
          filterFn={filterDoc}
          getIsActive={(d) => d.isActive}
          stats={stats}
          searchPlaceholder="Search by label or slug…"
          emptyMessage="No documents yet"
          emptyHint="Upload legal PDFs for the marketing site footer."
          columns={[
            { key: "label", label: "Document" },
            { key: "pdf", label: "PDF" },
            { key: "status", label: "Footer" }
          ]}
          mapRow={mapRow}
        />
      )}
    </>
  );
}
