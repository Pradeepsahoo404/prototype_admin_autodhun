import { PageHeader } from "@/components/ui/page-header";
import { TeamMemberForm } from "@/components/forms/team-member-form";

export default function NewTeamPage() {
  return (
    <>
      <PageHeader title="Add portrait" backHref="/team" />
      <TeamMemberForm mode="create" />
    </>
  );
}
