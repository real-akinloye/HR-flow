import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  SearchX,
  UploadCloud,
} from "lucide-react";
import { Button } from "./Button";

export function LoadingState({
  label = "Loading records...",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="hr-glass flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
    >
      <div
        aria-hidden="true"
        className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--copper)] border-t-transparent"
      />
      <p className="text-[11px] font-bold tracking-[0.08em] text-[var(--muted-foreground)] uppercase">
        {label}
      </p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="hr-glass flex min-h-[190px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center border border-[var(--border)] text-[var(--copper)]">
        <Inbox className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
      </div>
      <div className="max-w-xs space-y-1">
        <h3 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
          {title}
        </h3>
        <p className="text-xs text-[var(--muted-foreground)]">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button onClick={onAction} size="sm" className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function NoSearchResultsState({
  query,
  onClear,
}: {
  query?: string;
  onClear?: () => void;
}) {
  return (
    <div className="hr-glass flex min-h-[190px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center border border-[var(--border)] text-[var(--copper)]">
        <SearchX className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
      </div>
      <div className="max-w-xs space-y-1">
        <h3 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
          No matching results
        </h3>
        <p className="text-xs text-[var(--muted-foreground)]">
          {query
            ? `Nothing matched "${query}". Try adjusting your search or filters.`
            : "Try adjusting your search or filters."}
        </p>
      </div>
      {onClear && (
        <Button variant="outline" size="sm" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Unable to complete request",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="hr-glass flex flex-col items-center justify-center gap-3 border-[color-mix(in_oklab,var(--destructive)_45%,transparent)] px-6 py-10 text-center"
    >
      <div className="flex h-10 w-10 items-center justify-center border border-[color-mix(in_oklab,var(--destructive)_45%,transparent)] bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-[#FCA5A5]">
        <AlertCircle className="h-5 w-5" strokeWidth={1.65} aria-hidden="true" />
      </div>
      <div className="max-w-sm space-y-1">
        <h3 className="font-display text-xl font-bold text-[var(--foreground)] uppercase">
          {title}
        </h3>
        <p className="text-xs text-[var(--muted-foreground)]">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function SuccessBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 border-l-2 border-l-[var(--moss)] bg-[color-mix(in_oklab,var(--moss)_12%,var(--card))] px-4 py-3 text-xs text-[var(--foreground)]"
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2
          className="h-4 w-4 shrink-0 text-[var(--moss)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[11px] font-bold text-[var(--moss)] uppercase hover:underline"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export function UploadProgress({
  fileName,
  progress,
}: {
  fileName: string;
  progress: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Uploading ${fileName}`}
      className="border border-[var(--border)] bg-[var(--secondary)]/60 p-3"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 truncate font-medium text-[var(--foreground)]">
          <UploadCloud
            className="h-4 w-4 shrink-0 text-[var(--copper)]"
            strokeWidth={1.65}
            aria-hidden="true"
          />
          <span className="truncate">{fileName}</span>
        </span>
        <span className="shrink-0 font-semibold text-[var(--copper)]">
          {clamped}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden bg-[var(--background)]">
        <div
          className="h-full bg-[var(--copper)] transition-all duration-200"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
