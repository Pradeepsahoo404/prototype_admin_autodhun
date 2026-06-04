"use client";

import { use } from "react";

import { ComplianceForm } from "@/components/forms/compliance-form";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { useListComplianceDocumentsQuery } from "@/store/api/adminApi";

export default function EditCompliancePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading } = useListComplianceDocumentsQuery();
  const item = data?.documents.find((d) => d.slug === slug);

  return (
    <>
      <PageHeader title={`Edit ${item?.label ?? slug}`} backHref="/compliance" />
      {isLoading ? (
        <LoadingBlock />
      ) : item ? (
        <ComplianceForm mode="edit" initial={item} />
      ) : (
        <p className="text-sm text-red-400">Document not found.</p>
      )}
    </>
  );
}
