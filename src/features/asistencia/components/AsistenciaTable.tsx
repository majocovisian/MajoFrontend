import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { RegistroAsistencia } from "@/types/asistencia.types";

interface Props {
  registros: RegistroAsistencia[];
}

export function AsistenciaTable({ registros }: Props) {
  return (
    <Card className="shadow-md rounded-md border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-card border-b border-border/50 sticky top-0 z-10">
            <tr className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
              <th className="px-8 py-5">EMPLEADO</th>
              <th className="px-4 py-5 text-center">ESTADO</th>
              <th className="px-4 py-5 text-center uppercase">Entrada</th>
              <th className="px-4 py-5 text-center uppercase">Break</th>
              <th className="px-4 py-5 text-center uppercase">Almuerzo</th>
              <th className="px-4 py-4 text-center uppercase">Baño</th>
              <th className="px-4 py-5 text-center uppercase">Salida</th>
              <th className="px-8 py-5 text-right uppercase">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {registros.map((r, i) => (
              <tr key={r.id || i} className="group hover:bg-muted/30 transition-all">
                <td className="px-8 py-3.5 flex items-center gap-4">
                  <Avatar className="h-9 w-9 shadow-sm border border-border/50">
                    <AvatarFallback className="text-[11px] font-black bg-muted text-muted-foreground">{r.empleadoNombre[0]}</AvatarFallback>
                  </Avatar>
                  <div className="leading-tight text-left">
                    <p className="text-xs font-black text-foreground">{r.empleadoNombre}</p>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">
                      {r.cargo ?? "Sin cargo"} · {r.area ?? "Sin área"} · ID: {r.id}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-center">
                  <Badge className={`rounded-full px-4 py-1 text-[9px] font-black border-none uppercase shadow-sm
                    ${r.estado === 'presente' ? 'bg-green-100/50 text-green-700' : ''}
                    ${r.estado === 'tarde' ? 'bg-amber-100/50 text-amber-700' : ''}
                    ${r.estado === 'ausente' ? 'bg-destructive/10 text-destructive' : ''}`}>
                    ● {r.estado}
                  </Badge>
                </td>
                <td className={`px-4 py-3.5 text-center text-xs font-black tabular-nums ${r.estado === 'tarde' ? 'text-destructive' : 'text-foreground'}`}>{r.horaEntrada}</td>
                <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">--:-- / --:--</td>
                <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">--:-- / --:--</td>
                <td className="px-4 py-3.5 text-xs font-bold text-muted-foreground/60 text-center tabular-nums">--:--:--</td>
                <td className="px-4 py-3.5 text-xs font-black text-foreground uppercase text-center tabular-nums">{r.horaSalida}</td>
                <td className="px-8 py-3.5 text-right">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground/30 hover:text-primary rounded-full hover:bg-primary/5 transition-colors">
                    <MoreHorizontal size={18} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
