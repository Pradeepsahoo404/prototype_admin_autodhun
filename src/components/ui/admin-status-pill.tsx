import { cn } from "@/lib/utils";

export function AdminStatusPill({
  active,
  activeLabel = "Active",
  inactiveLabel = "Hidden"
}: {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <span
      className={cn(
        "admin-status-pill",
        active ? "admin-status-pill--on" : "admin-status-pill--off"
      )}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}
