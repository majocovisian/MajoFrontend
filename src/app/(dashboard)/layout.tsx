import { DashboardLayoutShell } from "@/features/layout/components/DashboardLayoutShell";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardLayoutShell>{children}</DashboardLayoutShell>;
}
