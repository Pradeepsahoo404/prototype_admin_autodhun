/** Admin “Preview current” — open via site preview route when possible. */
export function compliancePreviewUrl(pdfUrl: string, slug?: string): string {
  if (slug) return `/compliance/${slug}`;
  return pdfUrl;
}
