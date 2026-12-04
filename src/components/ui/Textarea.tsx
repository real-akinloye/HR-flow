import * as React from "react";

export type TextareaProps =
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label: string;
    error?: string;
    hint?: string;
  };

export function Textarea({
  label,
  error,
  hint,
  id,
  required,
  className = "",
  rows = 3,
  ...props
}: TextareaProps) {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const hintId = `${textareaId}-hint`;

  const describedBy = [
    error ? errorId : null,
    hint ? hintId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={textareaId}
        className="text-[11px] font-bold tracking-[0.04em] text-[var(--muted-foreground)] uppercase"
      >
        {label}
        {required && (
          <span className="ml-1 text-[var(--copper)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`w-full rounded-[5px] border bg-[var(--card)]/70 px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]/60 transition-colors focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-[var(--destructive)] focus:border-[var(--destructive)] focus:ring-[var(--destructive)]"
            : "border-[var(--input)] focus:border-[var(--ring)] focus:ring-[var(--ring)]"
        } ${className}`}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-[11px] text-[var(--muted-foreground)]">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-[11px] font-medium text-[#F87171]">
          {error}
        </p>
      )}
    </div>
  );
}
