"use client";

import { use } from "react";

import { TestimonialForm } from "@/components/forms/testimonial-form";
import { PageHeader } from "@/components/ui/page-header";
import { LoadingBlock } from "@/components/ui/loading-block";
import { useListTestimonialsQuery } from "@/store/api/adminApi";

export default function EditTestimonialPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading } = useListTestimonialsQuery();
  const item = data?.testimonials.find((t) => t.slug === slug);

  return (
    <>
      <PageHeader title={`Edit ${slug}`} backHref="/testimonials" />
      {isLoading ? (
        <LoadingBlock />
      ) : item ? (
        <TestimonialForm mode="edit" initial={item} />
      ) : (
        <p className="text-sm text-red-400">Testimonial not found.</p>
      )}
    </>
  );
}
