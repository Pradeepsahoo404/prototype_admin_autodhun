import { TestimonialForm } from "@/components/forms/testimonial-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewTestimonialPage() {
  return (
    <>
      <PageHeader title="Add testimonial" backHref="/testimonials" />
      <TestimonialForm mode="create" />
    </>
  );
}
