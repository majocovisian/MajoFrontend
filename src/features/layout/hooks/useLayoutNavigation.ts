"use client";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LAYOUT_NAV_SECTIONS } from "../constants/layout.constants";
import type { LayoutNavSection, LayoutRole } from "@/types/layout.types";
import { esCargoAsesor } from "@/lib/route-access";

export function puedeVerComisiones(
  role: LayoutRole | string,
  cargo?: string | null,
): boolean {
  const r = (role ?? "").toLowerCase();
  if (r.includes("admin") || r.includes("supervisor")) return true;
  if (r.includes("empleado")) return esCargoAsesor(cargo);
  return false;
}

const RUTAS_SOLO_ASESOR = ["/comisiones", "/ventas", "/bases"];

function filterSectionsByRole(
  role: LayoutRole,
  cargo?: string | null,
): LayoutNavSection[] {
  return LAYOUT_NAV_SECTIONS
    .filter((section) => section.roles.includes(role))
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!item.roles.includes(role)) return false;
        if (RUTAS_SOLO_ASESOR.includes(item.href) && role === "empleado") {
          return puedeVerComisiones(role, cargo);
        }
        return true;
      }),
    }))
    .filter((section) => section.items.length > 0);
}

function getActiveSection(pathname: string, sections: LayoutNavSection[]) {
  return (
    sections.find((section) =>
      section.items.some((item) => item.href === pathname),
    )?.label ?? sections[0]?.label ?? null
  );
}

export function useLayoutNavigation(role: LayoutRole, cargo?: string | null) {
  const pathname = usePathname();
  const sections = useMemo(
    () => filterSectionsByRole(role, cargo),
    [role, cargo],
  );
  const initialSection = getActiveSection(pathname, sections);
  const [openSection, setOpenSection] = useState<string | null>(initialSection);
  const toggleSection = (label: string) => {
    setOpenSection((current) => (current === label ? null : label));
  };
  return { pathname, sections, openSection, toggleSection };
}