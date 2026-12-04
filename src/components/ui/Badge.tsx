import * as React from "react";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

export type BadgeProps = {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    "border-[var(--border)] bg-[var(--secondary)]/80 text-[var(--muted-foreground)]",
  success:
    "border-[color-mix(in_oklab,var(--moss)_40%,transparent)] bg-[color-mix(in_oklab,var(--moss)_14%,transparent)] text-[var(--moss)]",
  warning:
    "border-[color-mix(in_oklab,var(--copper)_40%,transparent)] bg-[color-mix(in_oklab,var(--copper)_14%,transparent)] text-[var(--copper)]",
  danger:
    "border-[color-mix(in_oklab,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-[#FCA5A5]",
  info:
    "border-[var(--glass-border)] bg-[color-mix(in_oklab,var(--copper)_12%,transparent)] text-[var(--copper)]",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[5px] border px-2 py-0.5 text-[11px] font-semibold tracking-[0.03em] whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
