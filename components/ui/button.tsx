import { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "success";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)] hover:bg-[var(--color-primary-hover)] hover:shadow-[var(--shadow-md)] active:scale-[0.97]",
  secondary:
    "bg-[var(--color-surface)] text-[var(--foreground)] border border-[var(--color-border)] shadow-[var(--shadow-xs)] hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-muted-foreground)] active:scale-[0.97]",
  ghost:
    "text-[var(--color-muted)] hover:text-[var(--foreground)] hover:bg-[var(--color-surface-hover)]",
  danger:
    "bg-[var(--color-error)] text-white shadow-[var(--shadow-sm)] hover:bg-[#b91c1c] hover:shadow-[var(--shadow-md)] active:scale-[0.97]",
  outline:
    "border border-[var(--color-primary)] text-[var(--color-primary)] bg-transparent hover:bg-[var(--color-primary-soft)] active:scale-[0.97]",
  success:
    "bg-[var(--color-success)] text-white shadow-[var(--shadow-sm)] hover:bg-[#047857] hover:shadow-[var(--shadow-md)] active:scale-[0.97]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-6 py-2.5 text-base gap-2",
  icon: "p-2",
};

export function Button({
  className = "",
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-[var(--radius-sm)] font-medium transition-all duration-[var(--transition-fast)] select-none disabled:pointer-events-none disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`.trim()}
    />
  );
}
