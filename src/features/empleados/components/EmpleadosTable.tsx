import * as React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Eye, Edit, BookOpen, Trash2, RotateCcw } from "lucide-react";
import { getAvatarUrl, getInitials } from "@/lib/media";
import type { Empleado } from "@/types/empleado.types";
import { TablePagination } from "@/components/shared/TablePagination";
import type { ReactNode } from "react";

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
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
          <TableRow className="border-b border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            <TableHead className="w-20 pl-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">FOTO</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">ROL</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">TIPO DE EMPLEADO</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">NOMBRE</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">ORIGEN</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">CREADO POR</TableHead>
            <TableHead className="py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">HORARIO</TableHead>
            <TableHead className="py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">ESTADO</TableHead>
            <TableHead className="pr-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">ACCIONES</TableHead>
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
              <TableCell colSpan={9} className="text-center py-10 text-slate-400 dark:text-slate-500 font-medium text-sm">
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
    <TableRow className="group border-b border-slate-100 transition-colors hover:bg-[#004a99]/3 dark:border-slate-800 dark:hover:bg-slate-800/50">
      <TableCell className="pl-6 py-4">
        <Avatar className="h-10 w-10 shadow-sm border border-slate-100 dark:border-slate-700">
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
      <TableCell className="text-slate-900 dark:text-white text-sm font-black">{employee.name}</TableCell>
      <TableCell>
        <Badge className={`rounded-full border px-2 py-0.5 text-[10px] font-black uppercase shadow-none hover:bg-inherit ${employee.origenRegistro === "auto_registro" ? "border-[#004a99]/20 bg-[#004a99]/10 text-[#004a99] dark:border-[#5C9DFF]/30 dark:bg-[#5C9DFF]/20 dark:text-[#5C9DFF]" : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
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
          <ActionButton ariaLabel="Ver detalle" icon={<Eye className="h-4 w-4" />} hoverClasses="hover:bg-[#004a99] hover:border-[#004a99] dark:hover:bg-[#004a99] dark:hover:border-[#004a99]" onClick={onView} />
          <ActionButton ariaLabel="Editar empleado" icon={<Edit className="h-4 w-4" />} hoverClasses="hover:bg-amber-500 hover:border-amber-500 dark:hover:bg-amber-500 dark:hover:border-amber-500" onClick={onEdit} />
          <ActionButton ariaLabel="Ver asistencia" icon={<BookOpen className="h-4 w-4" />} hoverClasses="hover:bg-purple-500 hover:border-purple-500 dark:hover:bg-purple-500 dark:hover:border-purple-500" onClick={onBook} />
          {/* ✅ INACTIVO → Reactivar (verde) | ACTIVO → Eliminar (rojo) */}
          {isInactive ? (
            <ActionButton ariaLabel="Reactivar empleado" icon={<RotateCcw className="h-4 w-4" />} hoverClasses="hover:bg-emerald-600 hover:border-emerald-600 dark:hover:bg-emerald-600 dark:hover:border-emerald-600" onClick={onReactivate} />
          ) : (
            <ActionButton ariaLabel="Eliminar empleado" icon={<Trash2 className="h-4 w-4" />} hoverClasses="hover:bg-red-500 hover:border-red-500 dark:hover:bg-red-500 dark:hover:border-red-500" onClick={onDelete} />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

function ActionButton({ icon, hoverClasses, onClick, ariaLabel }: { icon: ReactNode; hoverClasses: string; onClick?: () => void; ariaLabel?: string }) {
  return (
    <button
      type="button"
      aria-label={ariaLabel || "Acción"}
      title={ariaLabel || "Acción"}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white ${hoverClasses}`}
    >
      {icon}
    </button>
  );
}