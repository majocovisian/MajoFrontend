import { DashboardLayoutShell } from "@/features/layout/components/DashboardLayoutShell";
import { Toaster } from "@/components/ui/sonner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DashboardLayoutShell>{children}</DashboardLayoutShell>
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}