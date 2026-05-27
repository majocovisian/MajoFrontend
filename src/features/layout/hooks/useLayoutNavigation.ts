"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  LAYOUT_NAV_SECTIONS,
} from "../constants/layout.constants";
import type { LayoutNavSection, LayoutRole } from "../types/layout.types";

function filterSectionsByRole(role: LayoutRole): LayoutNavSection[] {
  return LAYOUT_NAV_SECTIONS
    .filter((section) => section.roles.includes(role))
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.roles.includes(role)),
    }))
    .filter((section) => section.items.length > 0);
}

function getActiveSection(pathname: string, sections: LayoutNavSection[]) {
  return (
    sections.find((section) =>
      section.items.some((item) => item.href === pathname)
    )?.label ?? sections[0]?.label ?? null
  );
}

export function useLayoutNavigation(role: LayoutRole) {
  const pathname = usePathname();
  const sections = useMemo(() => filterSectionsByRole(role), [role]);
  const initialSection = getActiveSection(pathname, sections);
  const [openSection, setOpenSection] = useState<string | null>(initialSection);

  const toggleSection = (label: string) => {
    setOpenSection((current) => (current === label ? null : label));
  };

  return {
    pathname,
    sections,
    openSection,
    toggleSection,
  };
}

