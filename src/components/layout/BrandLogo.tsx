import * as React from "react";

export function BrandLogo({
  compact = false,
  size = 38,
}: {
  compact?: boolean;
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="12"
          fill="#1C140F"
          stroke="var(--copper)"
          strokeWidth="2.5"
        />
        <path
          d="M16 20V44M27 20V44M16 32H27"
          stroke="#F5EFE6"
          strokeWidth="3.2"
          strokeLinecap="square"
        />
        <path
          d="M37 18L29 46"
          stroke="var(--copper)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M40 44V20H50M40 32H48"
          stroke="var(--copper)"
          strokeWidth="3.2"
          strokeLinecap="square"
        />
      </svg>
      {!compact && (
        <span>
          <span className="hr-brand-name block tracking-tight text-[var(--foreground)]">
            HR<span className="text-[var(--copper)]">/</span>FLOW
          </span>
          <span className="hr-brand-sub block">People, connected</span>
        </span>
      )}
    </span>
  );
}
