export function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-5 w-5";

  return (
    <span
      className={`inline-block ${sizeClass} animate-spin rounded-full border-2 border-[var(--color-primary-muted)] border-t-[var(--color-primary)]`}
      role="status"
      aria-label="Loading"
    />
  );
}
