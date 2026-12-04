import { AppShell } from "@/components/layout/AppShell";
import { DevRoleProvider } from "@/components/layout/DevRoleContext";
import { ToastProvider } from "@/components/ui";
import { requireUser } from "@/lib/auth/session";
import { getDevRolePresets } from "@/modules/auth/queries";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const presets = await getDevRolePresets();

  if (process.env.DATABASE_URL) {
    await requireUser();
  }

  return (
    <DevRoleProvider presets={presets}>
      <ToastProvider>
        <AppShell>{children}</AppShell>
      </ToastProvider>
    </DevRoleProvider>
  );
}
