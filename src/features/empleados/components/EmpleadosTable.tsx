import * as React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Eye, Edit, BookOpen, Trash2, RotateCcw } from "lucide-react";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type { Empleado } from "@/types/empleado.types";
import { TablePagination } from "@/components/shared/TablePagination";

const PAGE_SIZE = 10;

interface EmpleadosTableProps {
  filteredEmployees: Empleado[];
  onEdit: (e: Empleado) => void;
  onView: (e: Empleado) => void;
  onBook: (e: Empleado) => void;
  onDelete: (id: number) => void;
  onReactivate?: (id: number) => void;
}

export function EmpleadosTable({ filteredEmployees, onEdit, onView, onBook, onDelete, onReactivate }: EmpleadosTableProps) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / PAGE_SIZE));
  const pageEmployees = filteredEmployees.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  React.useEffect(() => {
    setCurrentPage(1);
  }, [filteredEmployees]);

  return (
    <div className="border border-slate-200 overflow-x-auto bg-white shadow-sm mt-4 rounded-xl overflow-hidden dark:border-slate-700 dark:bg-slate-900">
      <Table>
        <TableHeader className="bg-[#d1d5db] dark:bg-slate-800">
          <TableRow className="border-b-0 hover:bg-[#d1d5db] dark:hover:bg-slate-800">
            <TableHead className="w-20 font-bold text-slate-800 dark:text-slate-200 text-xs pl-6">FOTO</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs">ROL</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs">TIPO DE EMPLEADO</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs">NOMBRE</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs">ORIGEN</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs">CREADO POR</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs">HORARIO</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs text-center">ESTADO</TableHead>
            <TableHead className="font-bold text-slate-800 dark:text-slate-200 text-xs text-right pr-6">ACCIONES</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredEmployees.length > 0 ? (
            pageEmployees.map((employee) => (
              <EmployeeRow
                key={employee.id}
                employee={employee}
                onEdit={() => onEdit(employee)}
                onView={() => onView(employee)}
                onBook={() => onBook(employee)}
                onDelete={() => onDelete(employee.id)}
                onReactivate={() => onReactivate?.(employee.id)}
              />
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-8 text-slate-500 font-medium text-sm">
                No se encontraron empleados con los filtros actuales.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredEmployees.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

function EmployeeRow({
  employee,
  onEdit,
  onView,
  onBook,
  onDelete,
  onReactivate,
}: {
  employee: Empleado;
  onEdit: () => void;
  onView: () => void;
  onBook: () => void;
  onDelete: () => void;
  onReactivate: () => void;
}) {
  const isInactive = employee.status === "Inactivo";
  const creadoPor = (employee as any).creadoPor ?? null;
  const avatarSrc = getAvatarUrl(employee.photo) ?? undefined;
  const initials = getInitials(employee.name || employee.apellidos || "Empleado");
  return (
    <TableRow className="hover:bg-slate-50 transition-colors border-b border-slate-100 dark:border-slate-800 dark:hover:bg-slate-800/60">
      <TableCell className="pl-6 py-3">
        <Avatar className="h-10 w-10 shadow-sm border border-slate-100">
          {avatarSrc ? (
            <AvatarImage src={avatarSrc} alt={employee.name} className="object-cover" />
          ) : null}
          <AvatarFallback className="bg-[#004a99] text-xs font-black text-white">
            {initials}
          </AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell className="text-slate-700 dark:text-slate-300 text-sm font-medium">{employee.type}</TableCell>
      <TableCell className="text-slate-600 dark:text-slate-400 text-sm">{employee.role}</TableCell>
      <TableCell className="text-slate-900 dark:text-slate-100 text-sm font-semibold">{employee.name}</TableCell>
      <TableCell>
        <Badge className={`rounded-full border px-2 py-0.5 text-[10px] font-black uppercase shadow-none hover:bg-inherit ${employee.origenRegistro === "auto_registro" ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-slate-50 text-slate-600"}`}>
          {employee.origenRegistro === "auto_registro" ? "Auto-registro" : "Admin"}
        </Badge>
      </TableCell>
      <TableCell className="text-sm font-medium text-slate-600 dark:text-slate-300">
        {creadoPor ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#004a99]"></span>
            {creadoPor}
          </span>
        ) : (
          <span className="text-slate-400 dark:text-slate-500">—</span>
        )}
      </TableCell>
      <TableCell className="text-sm font-medium text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          {employee.horario}
        </div>
      </TableCell>
      <TableCell className="text-center">
        <Badge
          className={`border px-3 py-0.5 text-xs font-semibold rounded-full shadow-none hover:opacity-100 cursor-default transition-colors ${isInactive
              ? "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700"
              : "bg-green-50 text-green-600 border-green-200 hover:bg-green-50 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800"
            }`}
        >
          {employee.status}
          {!isInactive && <span className="ml-1 text-[10px]">▼</span>}
        </Badge>
      </TableCell>
      <TableCell className="text-right pr-6">
        <div className="flex justify-end gap-2">
          <ActionButton ariaLabel="Ver detalle" icon={<Eye className="w-3.5 h-3.5" />} color="bg-[#3b82f6]" onClick={onView} />
          <ActionButton ariaLabel="Editar empleado" icon={<Edit className="w-3.5 h-3.5" />} color="bg-[#f59e0b]" onClick={onEdit} />
          <ActionButton ariaLabel="Ver asistencia" icon={<BookOpen className="w-3.5 h-3.5" />} color="bg-[#a855f7]" onClick={onBook} />
          {/* ✅ INACTIVO → Reactivar (verde) | ACTIVO → Eliminar (rojo) */}
          {isInactive ? (
            <ActionButton ariaLabel="Reactivar empleado" icon={<RotateCcw className="w-3.5 h-3.5" />} color="bg-[#22c55e]" onClick={onReactivate} />
          ) : (
            <ActionButton ariaLabel="Eliminar empleado" icon={<Trash2 className="w-3.5 h-3.5" />} color="bg-[#ef4444]" onClick={onDelete} />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

import type { ReactNode } from "react";
function ActionButton({ icon, color, onClick, ariaLabel }: { icon: ReactNode; color: string; onClick?: () => void; ariaLabel?: string }) {
  return (
    <Button aria-label={ariaLabel || "Acción"} title={ariaLabel || "Acción"} size="icon" onClick={onClick} className={`h-7 w-7 text-white ${color} border-none rounded-md shadow-sm hover:opacity-90 transition-opacity`}>
      {icon}
    </Button>
  );
}