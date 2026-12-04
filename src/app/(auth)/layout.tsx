import { ToastProvider } from "@/components/ui";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <div className="hr-shell flex min-h-screen flex-col items-center justify-center px-4 py-10">
        <div className="mb-7 flex items-center gap-3">
          <span className="hr-brand-mark">H</span>
          <div>
            <p className="hr-brand-name text-[var(--foreground)]">HRFlow</p>
            <p className="hr-brand-sub">People, connected</p>
          </div>
        </div>
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </ToastProvider>
  );
}
