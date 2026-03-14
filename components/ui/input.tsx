import { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--foreground)] outline-none transition-all duration-[var(--transition-fast)] placeholder:text-[var(--color-muted-foreground)] hover:border-[var(--color-muted-foreground)] focus:border-[var(--color-primary)] focus:shadow-[var(--shadow-glow)] ${className}`.trim()}
    />
  );
}
