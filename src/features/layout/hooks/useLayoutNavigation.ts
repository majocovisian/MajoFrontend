"use client";
import { enRuta } from "@/features/layout/lib";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LAYOUT_NAV_SECTIONS } from "../constants/layout.constants";
import type { LayoutNavSection, LayoutRole } from "@/types/layout.types";
import { esCargoAsesor } from "@/lib/route-access";
import { puedeUsarBase, useTablasVentas } from "@/features/ventas/hooks/useTablasVentas";
import type { TablaVentas } from "@/features/ventas/services/tablasService";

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

function permitidaPorTablas(href: string, role: LayoutRole, tablas: TablaVentas[]) {
  if (href === "/ventas") return tablas.length > 0;
  if (href === "/bases") return role !== "empleado" || puedeUsarBase(tablas);
  return null;
}

function filterSectionsByRole(
  role: LayoutRole,
  cargo: string | null | undefined,
  tablas: TablaVentas[] | null,
): LayoutNavSection[] {
  return LAYOUT_NAV_SECTIONS
    .filter((section) => section.roles.includes(role))
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!item.roles.includes(role)) return false;
        const permitida = tablas && permitidaPorTablas(item.href, role, tablas);
        if (typeof permitida === "boolean") return permitida;
        if (RUTAS_SOLO_ASESOR.includes(item.href)) {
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
      section.items.some((item) => enRuta(pathname, item.href)),
    )?.label ?? sections[0]?.label ?? null
  );
}

export function useLayoutNavigation(role: LayoutRole, cargo?: string | null) {
  const pathname = usePathname();
  const { tablas } = useTablasVentas(role !== "admin");
  const sections = useMemo(
    () => filterSectionsByRole(role, cargo, tablas),
    [role, cargo, tablas],
  );
  // undefined = aún no eligió ninguna: se abre la sección de la página actual.
  const [elegida, setElegida] = useState<string | null>();
  const openSection = elegida === undefined ? getActiveSection(pathname, sections) : elegida;
  const toggleSection = (label: string) => setElegida(openSection === label ? null : label);
  return { pathname, sections, openSection, toggleSection };
}