"use client";
import { EtiquetaVendedorVodafone } from "@/components/shared/EtiquetaVendedorVodafone";
import { formatPiso } from "../hooks/usePlantas";
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Wrench,
  Trash2,
  RotateCcw,
} from "lucide-react";
import type { Bano } from "@/types/bano.types";
import type { LayoutRole } from "@/types/layout.types";
import { getUrlImagen } from "@/lib/imagen";

interface BanoCardProps {
  bano: Bano;
  role: LayoutRole;
  currentUserId?: string;
  currentUserName?: string;
  onOcupar?: () => void;
  onLiberar?: () => void;
  onMaintenance?: () => void;
  onEliminar?: () => void;
  onReactivar?: () => void;
  editComponent?: React.ReactNode;
  hideActions?: boolean;
  selectable?: boolean;
  isSelected?: boolean;
  onSelect?: () => void;
}

const estadoConfig = {
  ocupado: {
    badge: "destructive",
    icon: AlertCircle,
    bgClass: "bg-red-50 dark:bg-red-950/30",
    borderClass: "border-red-200 dark:border-red-900/50",
    textClass: "text-red-700 dark:text-red-400",
    cardBg: "bg-white dark:bg-slate-900",
  },
  disponible: {
    badge: "default",
    icon: CheckCircle2,
    bgClass: "bg-green-50 dark:bg-green-950/30",
    borderClass: "border-green-200 dark:border-green-900/50",
    textClass: "text-green-700 dark:text-green-400",
    cardBg: "bg-white dark:bg-slate-900",
  },
  mantenimiento: {
    badge: "secondary",
    icon: Wrench,
    bgClass: "bg-gray-100 dark:bg-gray-800/50",
    borderClass: "border-gray-300 dark:border-gray-700",
    textClass: "text-gray-600 dark:text-gray-400",
    cardBg: "bg-white dark:bg-slate-900",
  },
  inactivo: {
    badge: "outline",
    icon: Trash2,
    bgClass: "bg-slate-100 dark:bg-slate-800/50 opacity-60",
    borderClass: "border-slate-300 dark:border-slate-700",
    textClass: "text-slate-500 dark:text-slate-400",
    cardBg: "bg-slate-50 dark:bg-slate-950",
  },
};

export function BanoCard({
  bano,
  role,
  currentUserId,
  onOcupar,
  onLiberar,
  onMaintenance,
  onEliminar,
  onReactivar,
  editComponent,
  hideActions = false,
  selectable = false,
  isSelected = false,
  onSelect,
}: BanoCardProps) {
  const config = estadoConfig[bano.estado as keyof typeof estadoConfig];
  const IconComponent = config?.icon || CheckCircle2;

  const isCurrentUserOccupying =
    bano.estado === "ocupado" && bano.ocupado_por?.id === currentUserId;

  const ocupanteNombre = bano.ocupado_por
    ? `${bano.ocupado_por.nombres} ${bano.ocupado_por.apellidos}`
    : null;

  if (bano.estado === "inactivo") {
    return (
      <Card
        className={`overflow-hidden rounded-2xl shadow-sm flex flex-col h-full ${config.bgClass} ${config.borderClass} border opacity-60 ${config.cardBg}`}
      >
        <div className="relative m-3 mb-0 h-24 w-[calc(100%-1.5rem)] shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-700 dark:bg-slate-800 grayscale">
          <img
            src={getUrlImagen(bano.url_imagen) || "/images/bano-1.jpg"}
            alt={bano.nombre}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute top-2 right-2">
            <Badge
              variant="outline"
              className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm text-slate-700 dark:text-slate-300"
            >
              <IconComponent size={14} />
              Inactivo
            </Badge>
          </div>
          {bano.piso && (
            <div className="absolute top-2 left-2">
              <Badge
                variant="outline"
                className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm text-slate-700 dark:text-slate-300"
              >
                {formatPiso(bano.piso)}
              </Badge>
            </div>
          )}
        </div>
        <CardHeader className="space-y-0.5 p-3 pb-1">
          <CardTitle className="text-base text-slate-500 dark:text-slate-400">
            {bano.nombre}
          </CardTitle>
          <CardDescription className="text-slate-400 dark:text-slate-500">
            Baño desactivado
          </CardDescription>
        </CardHeader>
        <CardContent className="p-3 pt-1">
          {role === "admin" && onReactivar && (
            <Button
              onClick={onReactivar}
              className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700 text-white"
              size="sm"
            >
              <RotateCcw size={14} className="mr-2" />
              Reactivar
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={`overflow-hidden rounded-2xl transition-all duration-300 shadow-sm flex flex-col h-full ${config.bgClass} ${config.borderClass} border ${
        selectable ? "cursor-pointer hover:shadow-xl" : ""
      } ${isSelected ? "ring-2 ring-teal-500" : ""} ${config.cardBg}`}
      onClick={selectable ? onSelect : undefined}
    >
      <div className="relative m-3 mb-0 h-24 w-[calc(100%-1.5rem)] shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <img
          src={getUrlImagen(bano.url_imagen) || "/images/bano-1.jpg"}
          alt={bano.nombre}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src =
              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e2e8f0' width='100' height='100'/%3E%3Ctext x='50' y='50' font-size='14' fill='%23475569' text-anchor='middle' dominant-baseline='middle'%3EBaño%3C/text%3E%3C/svg%3E";
          }}
        />
        <div className="absolute top-2 right-2">
          <Badge
            variant={config.badge as any}
            className={`flex items-center gap-1 ${
              bano.estado === "disponible"
                ? "bg-green-600 text-white dark:bg-green-600"
                : bano.estado === "ocupado"
                  ? "bg-red-600 text-white dark:bg-red-600"
                  : "bg-gray-600 text-white dark:bg-gray-600"
            }`}
          >
            <IconComponent size={14} />
            {bano.estado.charAt(0).toUpperCase() + bano.estado.slice(1)}
          </Badge>
        </div>
        {bano.piso && (
          <div className="absolute top-2 left-2">
            <Badge
              variant="outline"
              className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm text-slate-700 dark:text-slate-300"
            >
              {formatPiso(bano.piso)}
            </Badge>
          </div>
        )}
      </div>
      <CardHeader className="space-y-0.5 p-3 pb-1">
        <CardTitle className="text-base text-slate-900 dark:text-white">
          {bano.nombre}
        </CardTitle>
        <CardDescription className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
          <Clock size={14} />
          {ocupanteNombre
            ? `Ocupado desde: ${new Date(
                bano.ocupado_por!.hora_inicio,
              ).toLocaleTimeString("es-PE", {
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : "Disponible"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 p-3 pt-1">
        {bano.estado === "ocupado" && ocupanteNombre && (
          <div
            className={`p-2 rounded-md ${config.bgClass} ${config.textClass}`}
          >
            <p className="text-sm font-medium">
              Ocupado por: <span className="font-bold">{ocupanteNombre}</span> <EtiquetaVendedorVodafone id={bano.ocupado_por?.id} />
            </p>
          </div>
        )}
        {bano.estado === "mantenimiento" && (
          <div className="p-2 rounded-md bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400">
            <p className="text-sm font-medium">
              En mantenimiento - No disponible
            </p>
          </div>
        )}
        {!hideActions && role === "empleado" && (
          <div className="flex gap-2 pt-1">
            {bano.estado === "disponible" && (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onOcupar?.();
                }}
                className="w-full rounded-full bg-green-600 hover:bg-green-700 text-white"
                size="sm"
              >
                Ir al Baño
              </Button>
            )}
            {isCurrentUserOccupying && (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onLiberar?.();
                }}
                className="w-full rounded-full bg-orange-600 hover:bg-orange-700 text-white"
                size="sm"
              >
                Liberar Baño
              </Button>
            )}
            {bano.estado === "ocupado" && !isCurrentUserOccupying && (
              <Button disabled className="w-full rounded-full" size="sm">
                Ocupado
              </Button>
            )}
            {bano.estado === "mantenimiento" && (
              <Button disabled className="w-full rounded-full" size="sm">
                En Mantenimiento
              </Button>
            )}
          </div>
        )}
        {!hideActions && role === "admin" && (
          <div className="space-y-2 pt-1">
            <div className="flex gap-2">
              {editComponent ? (
                <div className="flex flex-1 [&>button]:w-full">{editComponent}</div>
              ) : null}
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onMaintenance?.();
                }}
                size="sm"
                className={`flex-1 rounded-full ${
                  bano.estado === "mantenimiento"
                    ? "bg-gray-600 hover:bg-gray-700 text-white"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
                }`}
              >
                {bano.estado === "mantenimiento"
                  ? "Salir Mant."
                  : "Marcar Mant."}
              </Button>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onEliminar?.();
                }}
                variant="destructive"
                size="sm"
                className="shrink-0 rounded-full px-3"
              >
                <Trash2 size={14} />
              </Button>
            </div>
            {bano.estado === "ocupado" && (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onLiberar?.();
                }}
                variant="destructive"
                size="sm"
                className="w-full rounded-full"
              >
                Liberar Ocupación
              </Button>
            )}
          </div>
        )}
        {!hideActions && role === "supervisor" && (
          <div className="flex gap-2 pt-1">
            {bano.estado === "ocupado" && (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  onLiberar?.();
                }}
                variant="destructive"
                size="sm"
                className="w-full rounded-full"
              >
                Liberar Ocupación
              </Button>
            )}
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onMaintenance?.();
              }}
              size="sm"
              className={`w-full rounded-full ${
                bano.estado === "mantenimiento"
                  ? "bg-gray-600 hover:bg-gray-700 text-white"
                  : "bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
              }`}
            >
              {bano.estado === "mantenimiento" ? "Salir Mant." : "Marcar Mant."}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
