"use client";

import React from "react";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, Clock, Wrench } from "lucide-react";
import type { Bano } from "@/types/bano.types";
import type { LayoutRole } from "@/features/layout/types/layout.types";

interface BanoCardProps {
  bano: Bano;
  role: LayoutRole;
  currentUserName?: string;
  onOcupar?: (banoId: string, userName: string) => void;
  onLiberar?: (banoId: string) => void;
  onMaintenance?: (banoId: string) => void;
  onEdit?: (banoId: string) => void;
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
    bgClass: "bg-red-50 dark:bg-red-950/20",
    borderClass: "border-red-200 dark:border-red-900/50",
    textClass: "text-red-700 dark:text-red-400",
  },
  desocupado: {
    badge: "default",
    icon: CheckCircle2,
    bgClass: "bg-green-50 dark:bg-green-950/20",
    borderClass: "border-green-200 dark:border-green-900/50",
    textClass: "text-green-700 dark:text-green-400",
  },
  mantenimiento: {
    badge: "secondary",
    icon: Wrench,
    bgClass: "bg-gray-100 dark:bg-gray-800/50",
    borderClass: "border-gray-300 dark:border-gray-700",
    textClass: "text-gray-600 dark:text-gray-400",
  },
};

export function BanoCard({
  bano,
  role,
  currentUserName,
  onOcupar,
  onLiberar,
  onMaintenance,
  onEdit,
  editComponent,
  hideActions = false,
  selectable = false,
  isSelected = false,
  onSelect,
}: BanoCardProps) {
  const config = estadoConfig[bano.estado];
  const IconComponent = config.icon;
  
  const isCurrentUserOccupyingBano = bano.estado === "ocupado" && bano.usuarioActual === currentUserName;
  const canInteract = role === "empleado" && bano.estado !== "mantenimiento";

  return (
    <Card
      className={`overflow-hidden transition-all duration-300 shadow-sm flex flex-col h-full ${config.bgClass} ${config.borderClass} border-2 ${selectable ? 'cursor-pointer hover:shadow-xl' : ''} ${isSelected ? 'ring-2 ring-teal-500' : ''}`}
      onClick={selectable ? onSelect : undefined}
    >
      {/* IMAGEN */}
      <div className="relative h-32 w-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex-shrink-0">
        <Image
          src={bano.imagenUrl}
          alt={bano.nombre}
          fill
          className="object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e2e8f0' width='100' height='100'/%3E%3Ctext x='50' y='50' font-size='14' fill='%23475569' text-anchor='middle' dominant-baseline='middle'%3EBaño%3C/text%3E%3C/svg%3E";
          }}
        />
        
        {/* BADGE ESTADO */}
        <div className="absolute top-2 right-2">
          <Badge variant={config.badge as any} className="flex items-center gap-1">
            <IconComponent size={14} />
            {bano.estado.charAt(0).toUpperCase() + bano.estado.slice(1)}
          </Badge>
        </div>

        {/* PISO */}
        {bano.piso !== undefined && (
          <div className="absolute top-2 left-2">
            <Badge variant="outline" className="bg-white/80 dark:bg-gray-900/80">
              Piso {bano.piso}
            </Badge>
          </div>
        )}
      </div>

      {/* CONTENIDO */}
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{bano.nombre}</CardTitle>
        <CardDescription className="flex items-center gap-1">
          <Clock size={14} />
          Limpieza: {bano.ultimaLimpieza || "No registrada"}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* USUARIO ACTUAL */}
        {bano.estado === "ocupado" && bano.usuarioActual && (
          <div className={`p-2 rounded-md ${config.bgClass} ${config.textClass}`}>
            <p className="text-sm font-medium">
              Ocupado por: <span className="font-bold">{bano.usuarioActual}</span>
            </p>
          </div>
        )}

        {/* MENSAJES DE ESTADO */}
        {bano.estado === "mantenimiento" && (
          <div className="p-2 rounded-md bg-yellow-50 dark:bg-yellow-950/20 text-yellow-700 dark:text-yellow-400">
            <p className="text-sm font-medium">En mantenimiento - No disponible</p>
          </div>
        )}

        {/* BOTONES - EMPLEADO */}
        {!hideActions && role === "empleado" && (
          <div className="flex gap-2 pt-2">
            {bano.estado === "desocupado" && (
              <Button
                onClick={() => onOcupar?.(bano.id, currentUserName || "Empleado")}
                className="w-full bg-green-600 hover:bg-green-700"
                size="sm"
              >
                Ir al Baño
              </Button>
            )}

            {isCurrentUserOccupyingBano && (
              <Button
                onClick={() => onLiberar?.(bano.id)}
                className="w-full bg-orange-600 hover:bg-orange-700"
                size="sm"
              >
                Liberar Baño
              </Button>
            )}

            {bano.estado === "ocupado" && !isCurrentUserOccupyingBano && (
              <Button disabled className="w-full" size="sm">
                Ocupado
              </Button>
            )}

            {bano.estado === "mantenimiento" && (
              <Button disabled className="w-full" size="sm">
                En Mantenimiento
              </Button>
            )}
          </div>
        )}

        {/* BOTONES - ADMINISTRADOR */}
        {!hideActions && role === "admin" && (
          <div className="space-y-2 pt-2">
            <div className="flex gap-2">
              {editComponent ? (
                <div className="flex-1">{editComponent}</div>
              ) : (
                <Button
                  onClick={() => onEdit?.(bano.id)}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                >
                  Editar
                </Button>
              )}
              <Button
                onClick={() => onMaintenance?.(bano.id)}
                variant={bano.estado === "mantenimiento" ? "default" : "outline"}
                size="sm"
                className="flex-1"
              >
                {bano.estado === "mantenimiento" ? "En Mant." : "Mant."}
              </Button>
            </div>

            {(bano.estado === "ocupado" || bano.estado === "mantenimiento") && (
              <Button
                onClick={() => onLiberar?.(bano.id)}
                variant="destructive"
                size="sm"
                className="w-full"
              >
                Liberar
              </Button>
            )}
          </div>
        )}

        {/* BOTONES - SUPERVISOR */}
        {!hideActions && role === "supervisor" && (
          <div className="flex gap-2 pt-2">
            {(bano.estado === "ocupado" || bano.estado === "mantenimiento") && (
              <Button
                onClick={() => onLiberar?.(bano.id)}
                variant="destructive"
                size="sm"
                className="w-full"
              >
                Liberar
              </Button>
            )}

            <Button
              onClick={() => onMaintenance?.(bano.id)}
              variant={bano.estado === "mantenimiento" ? "default" : "outline"}
              size="sm"
              className="w-full"
            >
              {bano.estado === "mantenimiento" ? "Mant. Activo" : "Marcar Mant."}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
