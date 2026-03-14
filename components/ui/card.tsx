import { ReactNode } from "react";

export function Card({
  children,
  className = "",
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div
      className={`rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] transition-all duration-[var(--transition-base)] ${
        hover ? "hover:shadow-[var(--shadow-md)] hover:border-[var(--color-muted-foreground)] hover:-translate-y-0.5 cursor-pointer" : ""
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
}
