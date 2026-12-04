import { BrandLogo } from "@/components/layout/BrandLogo";
import { ToastProvider } from "@/components/ui";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <div className="hr-shell flex min-h-screen flex-col items-center justify-center px-4 py-10">
        <div className="mb-7">
          <BrandLogo size={40} />
        </div>
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </ToastProvider>
  );
}
