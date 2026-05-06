"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Percent, CheckCircle, FileSignature, LayoutDashboard } from "lucide-react";

const allSalesData = [
  { id: 1, asesor: "Carlos Ruiz", dni: "72345678A", nombre: "Marcos Paz", campana: "Salmming", estado: "CIERRE COMPLETO", fecha: "24/05/2024" },
  { id: 2, asesor: "Elena Gómez", dni: "81223344B", nombre: "Lucía Vargas", campana: "Subida", estado: "FIRMADO", fecha: "23/05/2024" },
  { id: 3, asesor: "Jaime Morán", dni: "44556677C", nombre: "Pedro Sola", campana: "Vodafone", estado: "CANCELADA", fecha: "22/05/2024" },
  { id: 4, asesor: "Carlos Ruiz", dni: "99887766D", nombre: "Ana Ruiz", campana: "Salmming", estado: "FIRMADO", fecha: "21/05/2024" },
  { id: 5, asesor: "Elena Gómez", dni: "55443322E", nombre: "José Luis", campana: "Subida", estado: "CIERRE COMPLETO", fecha: "20/05/2024" },
];

export function AdminComision() {
  const [sales] = useState(allSalesData);

  const signedCount = sales.filter(s => s.estado === "FIRMADO").length;
  const closedCount = sales.filter(s => s.estado === "CIERRE COMPLETO").length;
  const totalCount = sales.length;
  const conversionRate = totalCount > 0 ? ((closedCount / totalCount) * 100).toFixed(1) : "0.0";

  return (
    <div className="flex flex-col gap-6 relative z-10 w-full min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-white/20">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#0061bd] tracking-tight uppercase flex items-center gap-2">
              <LayoutDashboard className="text-[#0061bd] w-7 h-7" />
              Comisiones y Bonos
            </h1>
            <p className="text-white font-medium mt-1">Vista global de administrador</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <h2 className="text-3xl font-black text-[#0061bd]">
            {new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </h2>
          <p className="text-sm text-gray-800 font-medium">
            {new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 animate-in fade-in duration-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 mt-4">
          <Card className="bg-[#8ec3f8] border-none shadow-md rounded-2xl overflow-hidden">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="bg-[#0061bd] p-3 rounded-xl text-white shadow-sm">
                <FileSignature size={24} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#003d7a]">Ventas Firmadas (Global)</p>
                <p className="text-3xl font-black text-[#003d7a]">{signedCount}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#dcfce7] border-none shadow-md rounded-2xl overflow-hidden">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="bg-[#22c55e] p-3 rounded-xl text-white shadow-sm">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-800">Cierres Completos (Global)</p>
                <p className="text-3xl font-black text-emerald-800">{closedCount}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-none shadow-md rounded-2xl overflow-hidden">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="bg-slate-800 p-3 rounded-xl text-white shadow-sm">
                <Percent size={24} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Tasa de Conversión (Global)</p>
                <p className="text-3xl font-black text-slate-800">{conversionRate}%</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
          <div className="p-6 flex justify-between items-center border-b border-gray-100">
            <h3 className="font-bold text-gray-900 text-lg">Todas las Comisiones (Global)</h3>
          </div>
          <div className="p-0">
            <Table>
              <TableHeader className="bg-gray-50/50">
                <TableRow className="border-none">
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">ASESOR</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">DNI CLIENTE</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">NOMBRE CLIENTE</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">CAMPAÑA</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">ESTADO</TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">FECHA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow key={sale.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <TableCell className="pl-8 py-4 font-bold text-gray-900 text-sm">{sale.asesor}</TableCell>
                    <TableCell className="py-4 text-gray-600 font-medium text-sm">{sale.dni}</TableCell>
                    <TableCell className="py-4 text-gray-600 font-medium text-sm">{sale.nombre}</TableCell>
                    <TableCell className="py-4 text-gray-600 font-medium text-sm">{sale.campana}</TableCell>
                    <TableCell className="py-4">
                      <Badge className={`font-bold border-none shadow-none text-[9px] px-2 py-0.5 tracking-wider
                        ${sale.estado === 'CIERRE COMPLETO' ? 'bg-emerald-100 text-emerald-600' : sale.estado === 'CANCELADA' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}
                      `}>
                        {sale.estado}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4 text-gray-500 text-sm font-medium">{sale.fecha}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
