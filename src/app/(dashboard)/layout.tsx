"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardLayoutShell } from "@/features/layout/components/DashboardLayoutShell";
import { Toaster } from "@/components/ui/sonner";
import { useClientRole } from "@/features/layout/hooks/useClientRole";
import { useLayoutSession } from "@/features/layout/hooks/useLayoutSession";
import { canAccessPath } from "@/lib/route-access";

function DashboardAccessGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const role = useClientRole();
  const { user } = useLayoutSession();

  useEffect(() => {
    if (!role) return;
    if (!canAccessPath(role, pathname, user?.cargo)) {
      router.replace("/menu_principal");
    }
  }, [role, pathname, router, user?.cargo]);

  if (!role) return null;
  if (!canAccessPath(role, pathname, user?.cargo)) return null;

  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DashboardAccessGuard>
        <DashboardLayoutShell>{children}</DashboardLayoutShell>
      </DashboardAccessGuard>
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}