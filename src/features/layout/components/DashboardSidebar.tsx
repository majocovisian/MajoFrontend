"use client";
import { enRuta } from "@/features/layout/lib";
import { useState, useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { useLayoutNavigation } from "../hooks/useLayoutNavigation";
import { useLayoutSession } from "../hooks/useLayoutSession";
import { cn } from "@/lib/utils";
import { DashboardSidebarAccount } from "./DashboardSidebarAccount";
import { DashboardSidebarBrand } from "./DashboardSidebarBrand";
import { DashboardSidebarNavSection } from "./DashboardSidebarNav";
import { DashboardSidebarProfile } from "./DashboardSidebarProfile";

export function DashboardSidebar() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const { role, user, logout, goToProfile, goToChat } = useLayoutSession();

  const { pathname, sections, openSection, toggleSection } =
    useLayoutNavigation(role, user?.cargo);

  const hasVisibleItems = sections.some((section) => section.items.length > 0);

  if (!hasVisibleItems && pathname !== "/login") {
    return null;
  }

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsMounted(true);
    }, 0);
    return () => clearTimeout(timeoutId);
  }, []);

  const safeUser = isMounted ? user : null;

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-slate-200 bg-sidebar font-inter shadow-xl shadow-slate-950/5 transition-all duration-300 dark:border-slate-700"
    >
      <SidebarHeader className="p-0">
        <DashboardSidebarBrand isCollapsed={isCollapsed} />
      </SidebarHeader>
      <SidebarSeparator className="mx-3 opacity-60 dark:opacity-30" />
      <SidebarContent className="px-3">
        {safeUser ? (
          <DashboardSidebarProfile isCollapsed={isCollapsed} user={safeUser} />
        ) : (
          <div className="flex h-[52px] w-full items-center px-2 animate-pulse">
            <div className="h-10 w-10 shrink-0 rounded-full bg-slate-200 dark:bg-slate-800" />
            {!isCollapsed && (
              <div className="ml-3 flex flex-col gap-2">
                <div className="h-3 w-24 rounded-md bg-slate-200 dark:bg-slate-800" />
                <div className="h-2 w-16 rounded-md bg-slate-200 dark:bg-slate-800" />
              </div>
            )}
          </div>
        )}
        <SidebarSeparator className="mx-1 opacity-60 dark:opacity-30" />
        <div className="mt-3 flex flex-col gap-1.5">
          {sections.map((section) => (
            <DashboardSidebarNavSection
              key={section.label}
              label={section.label}
              icon={section.icon}
              items={section.items}
              pathname={pathname}
              isCollapsed={isCollapsed}
              isOpen={openSection === section.label}
              isSectionActive={section.items.some(
                (item) => enRuta(pathname, item.href),
              )}
              onOpenChange={() => toggleSection(section.label)}
            />
          ))}
        </div>
      </SidebarContent>
      <SidebarFooter className={cn("mt-auto transition-all", isCollapsed ? "p-2" : "p-4")}>
        <DashboardSidebarAccount
          isCollapsed={isCollapsed}
          onProfile={goToProfile}
          onChat={goToChat}
          onLogout={logout}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}