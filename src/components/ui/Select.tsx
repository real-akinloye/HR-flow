import * as React from "react";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
};

export function Select({
  label,
  options,
  placeholder,
  error,
  hint,
  id,
  required,
  className = "",
  ...props
}: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const hintId = `${selectId}-hint`;

  const describedBy = [
    error ? errorId : null,
    hint ? hintId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={selectId}
        className="text-[11px] font-bold tracking-[0.04em] text-[var(--muted-foreground)] uppercase"
      >
        {label}
        {required && (
          <span className="ml-1 text-[var(--copper)]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <select
        id={selectId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`h-9 w-full rounded-[5px] border bg-[var(--card)] px-3 text-sm text-[var(--foreground)] transition-colors focus:outline-none focus:ring-1 disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-[var(--destructive)] focus:border-[var(--destructive)] focus:ring-[var(--destructive)]"
            : "border-[var(--input)] focus:border-[var(--ring)] focus:ring-[var(--ring)]"
        } ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            disabled={opt.disabled}
            className="bg-[var(--popover)] text-[var(--popover-foreground)]"
          >
            {opt.label}
          </option>
        ))}
      </select>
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
