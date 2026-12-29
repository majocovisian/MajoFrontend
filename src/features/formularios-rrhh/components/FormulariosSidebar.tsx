"use client";
import * as React from "react";
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  ChevronDown,
  CreditCard,
  FileText,
  Globe,
  GraduationCap,
  IdCard,
  Landmark,
  Layers,
  ListChecks,
  Map,
  MapPin,
  Megaphone,
  MessageSquare,
  Newspaper,
  Palette,
  School,
  ShieldCheck,
  ShoppingCart,
  User,
  Users,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CATALOGOS_COLOR, type ClaveCatalogoColor } from "@/features/ventas/services/catalogoColorService";
import type { CatalogoKey, CatalogoMeta } from "@/types/catalogo.types";

const ICONOS_GRUPO: Record<string, LucideIcon> = {
  Operativo: Briefcase,
  RRHH: UsersRound,
  Financiero: Wallet,
  Comunicación: MessageSquare,
  Prácticas: GraduationCap,
  Ventas: ShoppingCart,
};

const ICONOS_CATALOGO: Record<CatalogoKey, LucideIcon> = {
  campanas: Megaphone,
  roles: ShieldCheck,
  "tipo-empleado": User,
  nacionalidad: Globe,
  "doc-identidad": IdCard,
  banco: Landmark,
  "tarea-categoria": ListChecks,
  "tipo-noticia": Newspaper,
  distrito: MapPin,
  instituto: School,
  carrera: BookOpen,
  planta: Layers,
  ciclo: CalendarDays,
  "venta-tipo-cliente": Users,
  "venta-tipo-documento": FileText,
  "venta-entidad-bancaria": CreditCard,
  "venta-provincia": Map,
};

interface Props {
  categoria: CatalogoKey;
  setCategoria: (val: CatalogoKey) => void;
  catalogosMeta: CatalogoMeta[];
  mostrarColor: boolean;
  colorActual: ClaveCatalogoColor | null;
  onElegirColor: (clave: ClaveCatalogoColor) => void;
}

export function FormulariosSidebar({
  categoria,
  setCategoria,
  catalogosMeta,
  mostrarColor,
  colorActual,
  onElegirColor,
}: Props) {
  const clavesColor = Object.keys(CATALOGOS_COLOR) as ClaveCatalogoColor[];
  const visibleCatalogos = catalogosMeta.filter((item) => item.key !== "roles");
  const groups = [...new Set(visibleCatalogos.map((item) => item.group))];
  const grupoActual = colorActual ? "Ventas" : visibleCatalogos.find((item) => item.key === categoria)?.group;
  const [elegido, setElegido] = React.useState<string | null>();
  const abierto = elegido === undefined ? grupoActual : elegido;

  return (
    <Card className="self-start rounded-3xl border border-slate-200 bg-white text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="px-3.5 py-5">
        <div className="px-2 pb-3">
          <h3 className="text-lg font-black uppercase leading-none text-slate-900 dark:text-white">
            Catálogos de formularios
          </h3>
          <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Elige un formulario para gestionar sus opciones.
          </p>
        </div>
        <nav aria-label="Catálogos de formularios" className="space-y-1">
          {groups.map((group) => {
            const items = visibleCatalogos.filter((item) => item.group === group);
            const open = group === abierto;
            const deColor = group === "Ventas" && mostrarColor ? clavesColor : [];
            const IconoGrupo = ICONOS_GRUPO[group] ?? Layers;
            return (
              <div key={group}>
                <button
                  type="button"
                  onClick={() => setElegido(open ? null : group)}
                  aria-expanded={open}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                      open || group === grupoActual
                        ? "bg-[#004a99]/10 text-[#004a99] dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
                    )}
                  >
                    <IconoGrupo size={17} />
                  </span>
                  <span className="flex-1 text-[13px] font-extrabold uppercase text-slate-900 dark:text-white">
                    {group}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {items.length + deColor.length}
                  </span>
                  <ChevronDown
                    size={16}
                    className={cn("text-slate-500 transition-transform dark:text-slate-400", open && "rotate-180")}
                  />
                </button>
                {open && (
                  <div className="mb-1.5 ml-6 mt-0.5 space-y-0.5 border-l-2 border-slate-200 pl-3.5 dark:border-slate-700">
                    {deColor.map((clave) => (
                      <Opcion
                        key={clave}
                        icono={Palette}
                        label={CATALOGOS_COLOR[clave].titulo}
                        actual={colorActual === clave}
                        onClick={() => onElegirColor(clave)}
                      />
                    ))}
                    {items.map((item) => (
                      <Opcion
                        key={item.key}
                        icono={ICONOS_CATALOGO[item.key]}
                        label={item.label}
                        actual={!colorActual && item.key === categoria}
                        onClick={() => setCategoria(item.key)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </CardContent>
    </Card>
  );
}

function Opcion({
  icono: Icono,
  label,
  actual,
  onClick,
}: {
  icono: LucideIcon;
  label: string;
  actual: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={actual ? "page" : undefined}
      className={cn(
        "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-[13px] transition-colors",
        actual
          ? "bg-[#004a99] font-extrabold text-white"
          : "font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
      )}
    >
      <Icono size={16} className="shrink-0" />
      {label}
    </button>
  );
}
