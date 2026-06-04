"use client";

import { use } from "react";

import { TeamMemberForm } from "@/components/forms/team-member-form";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { useGetTeamQuery } from "@/store/api/adminApi";

export default function EditTeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading } = useGetTeamQuery(slug);

  return (
    <>
      <PageHeader title={`Edit ${slug}`} backHref="/team" />
      {isLoading || !data ? <LoadingBlock /> : <TeamMemberForm mode="edit" initial={data.member} />}
    </>
  );
}
