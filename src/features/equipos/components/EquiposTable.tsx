import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Trash2, CheckCircle2, AlertCircle, Users2, Users } from "lucide-react";
import type { EmpleadoEquipo } from "@/types/equipo.types";

interface EquiposTableProps {
  filteredData: EmpleadoEquipo[];
  selectedSupervisor: string;
  onView: (emp: EmpleadoEquipo) => void;
  onEdit: (emp: EmpleadoEquipo) => void;
  onDelete: (emp: EmpleadoEquipo) => void;
  onChangeSupervisor: (emp: EmpleadoEquipo) => void;
}

export function EquiposTable({
  filteredData,
  selectedSupervisor,
  onView,
  onEdit,
  onDelete,
  onChangeSupervisor,
}: EquiposTableProps) {
  if (!selectedSupervisor) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="border-2 border-dashed border-slate-200 rounded-[32px] py-24 flex flex-col items-center justify-center space-y-4 bg-slate-50/50">
          <div className="bg-white p-4 rounded-full shadow-sm">
            <Users className="w-12 h-12 text-slate-400" />
          </div>
          <p className="text-slate-500 font-medium text-lg text-center px-10">
            Por favor, selecciona un supervisor para gestionar su equipo.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-500">
      <Table>
        <TableHeader className="bg-[#104886]">
          <TableRow className="hover:bg-transparent border-none">
            <TableHead className="text-white font-bold w-20 text-center uppercase text-[10px]">N°</TableHead>
            <TableHead className="text-white font-bold uppercase text-[10px]">EMPLEADO</TableHead>
            {selectedSupervisor === "todos_supervisores" && (
              <TableHead className="text-white font-bold uppercase text-[10px]">SUPERVISOR</TableHead>
            )}
            <TableHead className="text-white font-bold text-right px-8 uppercase text-[10px]">ACCIONES</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredData.length > 0 ? (
            filteredData.map((row) => (
              <TableRow key={row.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50">
                <TableCell className="text-center font-medium text-slate-400">#{row.id}</TableCell>
                <TableCell className="font-black text-slate-700 text-[11px] uppercase tracking-wider">{row.name}</TableCell>
                {selectedSupervisor === "todos_supervisores" && (
                  <TableCell>
                    <Badge className="bg-blue-50 text-blue-700 border-none font-bold text-[10px] rounded-full px-3 py-0.5 shadow-none">
                      {row.supervisor}
                    </Badge>
                  </TableCell>
                )}
                <TableCell className="py-4 px-8">
                  <div className="flex items-center justify-end gap-6">
                    <div className="flex justify-center min-w-[140px]">
                      {row.status === "asignar" && (
                        <Badge className="bg-[#bbf7d0] text-[#166534] px-3 py-1 rounded-full font-black border-none shadow-sm text-[9px] uppercase">
                          <CheckCircle2 size={12} className="mr-1.5" /> Asignar
                        </Badge>
                      )}
                      {row.status === "otro_equipo" && (
                        <Badge className="bg-[#dbeafe] text-[#1e40af] px-3 py-1 rounded-full font-black border-none shadow-sm text-[9px] uppercase">
                          <Users2 size={12} className="mr-1.5" /> Otro equipo
                        </Badge>
                      )}
                      {row.status === "designar" && (
                        <Badge className="bg-[#fef08a] text-[#854d0e] px-3 py-1 rounded-full font-black border-none shadow-sm text-[9px] uppercase">
                          <AlertCircle size={12} className="mr-1.5" /> Designar
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 border-l pl-4 border-slate-200">
                      <Button aria-label="Ver empleado" variant="ghost" size="icon" onClick={() => onView(row)} className="h-8 w-8 text-blue-500 hover:bg-blue-100 rounded-full transition-colors">
                        <Eye size={18} />
                      </Button>
                      <Button aria-label="Editar empleado" variant="ghost" size="icon" onClick={() => onEdit(row)} className="h-8 w-8 text-amber-500 hover:bg-amber-100 rounded-full transition-colors">
                        <Edit size={18} />
                      </Button>
                      <Button aria-label="Eliminar empleado" variant="ghost" size="icon" onClick={() => onDelete(row)} className="h-8 w-8 text-red-500 hover:bg-red-100 rounded-full transition-colors">
                        <Trash2 size={18} />
                      </Button>
                    </div>

                    <div className="min-w-[140px] flex justify-end">
                      <Button
                        onClick={() => onChangeSupervisor(row)}
                        className={`h-8 text-[10px] font-black rounded-lg px-4 shadow-md transition-all hover:scale-105 uppercase tracking-tighter text-white ${row.status === "designar"
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-[#2563eb] hover:bg-[#1d4ed8]"
                          }`}
                      >
                        {row.status === "designar" ? "Asignar equipo" : "Cambiar equipo"}
                      </Button>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={selectedSupervisor === "todos_supervisores" ? 4 : 3} className="h-24 text-center text-slate-400 font-medium">
                No se encontraron empleados.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
