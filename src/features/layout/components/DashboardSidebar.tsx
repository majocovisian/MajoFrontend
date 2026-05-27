"use client";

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
import { DashboardSidebarAccount } from "./DashboardSidebarAccount";
import { DashboardSidebarBrand } from "./DashboardSidebarBrand";
import { DashboardSidebarNavSection } from "./DashboardSidebarNav";
import { DashboardSidebarProfile } from "./DashboardSidebarProfile";

export function DashboardSidebar() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const { role, user, logout, goToProfile } = useLayoutSession();
  const { pathname, sections, openSection, toggleSection } =
    useLayoutNavigation(role);

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-slate-200 bg-white font-inter shadow-xl shadow-slate-950/5 transition-all duration-300 dark:border-slate-800 dark:bg-[#111827]"
    >
      <SidebarHeader className="p-0">
        <DashboardSidebarBrand isCollapsed={isCollapsed} />
      </SidebarHeader>

      <SidebarSeparator className="mx-3 opacity-60 dark:opacity-30" />

      <SidebarContent className="px-3">
        <DashboardSidebarProfile isCollapsed={isCollapsed} user={user} />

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
              isSectionActive={section.items.some((item) => item.href === pathname)}
              onOpenChange={() => toggleSection(section.label)}
            />
          ))}
        </div>
      </SidebarContent>

      <SidebarFooter className="mt-auto p-4">
        <DashboardSidebarAccount
          isCollapsed={isCollapsed}
          onProfile={goToProfile}
          onLogout={logout}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
