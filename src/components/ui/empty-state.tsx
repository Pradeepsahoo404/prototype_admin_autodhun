export function EmptyState({
  message = "No data found",
  hint
}: {
  message?: string;
  hint?: string;
}) {
  return (
    <div className="admin-card p-10 text-center text-sm text-[var(--color-muted)]">
      <p>{message}</p>
      {hint ? <p className="mt-2 text-xs text-[var(--text-subtle)]">{hint}</p> : null}
    </div>
  );
}
