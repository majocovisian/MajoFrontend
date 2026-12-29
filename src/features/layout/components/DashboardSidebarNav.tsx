"use client";

import { enRuta } from "@/features/layout/lib";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import type { LayoutNavItem } from "@/types/layout.types";

export function DashboardSidebarNavSection({
  icon: Icon,
  label,
  items,
  isCollapsed,
  isOpen,
  isSectionActive,
  pathname,
  onOpenChange,
}: {
  icon: LucideIcon;
  label: string;
  items: LayoutNavItem[];
  isCollapsed: boolean;
  isOpen: boolean;
  isSectionActive: boolean;
  pathname: string;
  onOpenChange: () => void;
}) {
  if (isCollapsed) {
    return (
      <SidebarMenuItem className="flex w-full list-none justify-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              tooltip={label}
              className={cn(
                "mx-auto flex h-11 w-11 !justify-center rounded-md !p-0 transition-all hover:bg-[#0061bd] hover:text-white",
                isSectionActive &&
                  "bg-[#004a99] text-white shadow-md shadow-[#004a99]/20"
              )}
            >
              <Icon size={22} className="shrink-0" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="start"
            sideOffset={12}
            className="min-w-56 p-1 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <DropdownMenuLabel className="px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {label}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="dark:bg-slate-700" />
            {items.map((item) => (
              <CollapsedNavItem
                key={item.href}
                item={item}
                isActive={enRuta(pathname, item.href)}
              />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    );
  }

  return (
    <SidebarMenuItem className="flex w-full list-none justify-center">
      <Collapsible
        open={isOpen}
        onOpenChange={onOpenChange}
        asChild
        className="group/collapsible w-full"
      >
        <div className="flex w-full flex-col px-2 font-inter">
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              className={cn(
                "flex h-10 w-full gap-3 rounded-md px-3 transition-all duration-200",
                isOpen
                  ? "bg-[#004a99] text-white shadow-md shadow-[#004a99]/15 hover:bg-[#004a99] hover:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#004a99] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-100"
              )}
            >
              <Icon size={20} className="shrink-0" />
              <span className="flex-1 text-left text-[10px] font-bold uppercase tracking-wider">
                {label}
              </span>
              <ChevronRight
                className={cn(
                  "ml-auto transition-transform duration-200",
                  isOpen && "rotate-90"
                )}
                size={18}
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>

          <CollapsibleContent className="animate-in slide-in-from-top-1 duration-200">
            <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3 dark:border-slate-700">
              {items.map((item) => (
                <ExpandedNavItem
                  key={item.href}
                  item={item}
                  isActive={enRuta(pathname, item.href)}
                />
              ))}
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </SidebarMenuItem>
  );
}

function CollapsedNavItem({
  item,
  isActive,
}: {
  item: LayoutNavItem;
  isActive: boolean;
}) {
  const Icon = item.icon;

  return (
    <DropdownMenuItem
      asChild
      className={cn(
        "cursor-pointer rounded-lg transition-colors group",
        isActive
          ? "!bg-[#0061bd] !text-white dark:!bg-[#0061bd]"
          : "focus:!bg-[#0061bd] focus:!text-white dark:focus:!bg-[#0061bd]"
      )}
    >
      <Link
        href={item.href}
        className="flex w-full items-center gap-3 px-3 py-2 font-inter text-[10px] font-bold uppercase outline-none"
      >
        <Icon
          size={15}
          className={cn(
            "shrink-0 transition-colors",
            isActive
              ? "text-white"
              : "text-slate-500 group-focus:text-white dark:text-slate-400"
          )}
        />
        <span
          className={cn(
            "transition-colors group-focus:!text-white",
            isActive ? "text-white" : "text-slate-900 dark:text-slate-100"
          )}
        >
          {item.label}
        </span>
      </Link>
    </DropdownMenuItem>
  );
}

function ExpandedNavItem({
  item,
  isActive,
}: {
  item: LayoutNavItem;
  isActive: boolean;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-[10px] font-bold transition-all duration-200",
        isActive
          ? "bg-[#004a99] text-white shadow-sm shadow-[#004a99]/20 dark:bg-[#0061bd] dark:text-white"
          : "text-slate-600 hover:bg-slate-100 hover:text-[#004a99] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-200"
      )}
    >
      <Icon
        size={15}
        className={cn(
          "shrink-0",
          isActive
              ? "text-white"
              : "text-slate-500 dark:text-slate-400"
        )}
      />
          <span className="dark:text-slate-300">{item.label}</span>
    </Link>
  );
}
