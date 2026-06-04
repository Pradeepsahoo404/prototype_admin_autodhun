import { cn } from "@/lib/utils";

export function AlertBanner({
  variant = "error",
  children,
  className
}: {
  variant?: "error" | "success" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    error: "admin-alert admin-alert-error",
    success: "admin-alert admin-alert-success",
    info: "admin-alert admin-alert-info"
  };
  return (
    <div className={cn(styles[variant], className)} role="alert">
      {children}
    </div>
  );
}
