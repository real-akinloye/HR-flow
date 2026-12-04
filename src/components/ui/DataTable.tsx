import * as React from "react";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  renderMobileCard,
  caption,
}: {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  renderMobileCard?: (row: T) => React.ReactNode;
  caption?: string;
}) {
  return (
    <>
      {/* Mobile stacked cards */}
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <div key={getRowKey(row)} className="hr-glass p-4">
            {renderMobileCard ? (
              renderMobileCard(row)
            ) : (
              <dl className="space-y-2 text-xs">
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-start justify-between gap-3"
                  >
                    <dt className="text-[10px] font-bold tracking-[0.05em] text-[var(--muted-foreground)] uppercase">
                      {col.header}
                    </dt>
                    <dd className="text-right text-[var(--foreground)]">
                      {col.render(row)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto border border-[var(--border)] bg-[var(--glass)] backdrop-blur-md md:block">
        <table className="min-w-full divide-y divide-[var(--border)] text-left text-xs">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-[var(--secondary)]/70">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`h-10 px-4 text-[10px] font-bold tracking-[0.06em] text-[var(--muted-foreground)] uppercase whitespace-nowrap ${col.className ?? ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {rows.map((row) => (
              <tr
                key={getRowKey(row)}
                className="transition-colors hover:bg-[var(--accent)]/40"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-[var(--foreground)] ${col.className ?? ""}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
