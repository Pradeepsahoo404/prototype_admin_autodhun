import { ComplianceForm } from "@/components/forms/compliance-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewCompliancePage() {
  return (
    <>
      <PageHeader title="Add compliance document" backHref="/compliance" />
      <ComplianceForm mode="create" />
    </>
  );
}
