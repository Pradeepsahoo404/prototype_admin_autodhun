export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="admin-card flex min-h-[200px] items-center justify-center p-8">
      <p className="animate-pulse text-sm text-[var(--color-muted)]">{label}</p>
    </div>
  );
}
