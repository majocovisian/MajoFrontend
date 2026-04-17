"use client"

import React from "react"
import { FileText, Download, Eye, Search, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function DocumentosPage() {
  return (
    <div className="animate-in fade-in duration-500">
      {/* Título y Botón Principal */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Documentos Oficiales
          </h1>
          <p className="text-slate-500 mt-1">
            Visualiza y descarga la documentación de Majo Covisian.
          </p>
        </div>
        <Button className="bg-[#0056b3] hover:bg-[#004494] shadow-lg shadow-blue-200">
          <Plus className="mr-2 h-4 w-4" /> Subir Documento
        </Button>
      </div>

      {/* Grid de Acciones Rápidas (Se ajusta solo) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-[#0056b3]">
            <FileText />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Archivos</p>
            <p className="text-2xl font-bold">248</p>
          </div>
        </div>
        {/* Puedes repetir esto para otros indicadores */}
      </div>

      {/* Contenedor de Tabla con Scroll Horizontal */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-50 flex items-center gap-4">
           <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Buscar por nombre..." className="pl-10 border-slate-200 focus:ring-[#0056b3]" />
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/50">
              <tr className="text-left">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Documento</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Estado</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[1, 2, 3].map((item) => (
                <tr key={item} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <FileText className="text-blue-500 h-5 w-5" />
                      <span className="font-semibold text-slate-700">Contrato_Laboral_2024.pdf</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      Verificado
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-center gap-2">
                      <Button variant="ghost" size="sm" className="hover:bg-blue-50 hover:text-blue-600">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="hover:bg-green-50 hover:text-green-600">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}