"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit, Eye, ArrowLeft, ShoppingCart, Percent, CheckCircle, FileSignature } from "lucide-react";

const metrics = [
  { title: "Ventas totales", value: "150", change: "+12%", color: "text-emerald-500", bg: "bg-emerald-50" },
  { title: "Ventas firmadas", value: "85", change: "+5%", color: "text-emerald-500", bg: "bg-emerald-50" },
  { title: "Cierres completos", value: "60", change: "+8%", color: "text-emerald-500", bg: "bg-emerald-50" },
  { title: "Cancelada", value: "20", change: "Optimal", color: "text-emerald-500", bg: "bg-emerald-50", isOptimal: true },
];

const salesData = [
  { id: 1, asesor: "Jaime Morán", campana: "Salmming", estado: "Activa", fecha: "24/05/2024" },
  { id: 2, asesor: "Elena Gómez", campana: "Subida", estado: "Activa", fecha: "23/05/2024" },
  { id: 3, asesor: "Carlos Ruiz", campana: "Subida", estado: "Activa", fecha: "23/05/2024" },
];

const initialConversionSalesData = [
  { id: 1, dni: "72345678A", nombre: "Carlos Ruiz", campana: "Salmming", estado: "CIERRE COMPLETO", fecha: "24/05/2024" },
  { id: 2, dni: "81223344B", nombre: "Elena Gómez", campana: "Subida", estado: "FIRMADO", fecha: "23/05/2024" },
];

export function SupervisorComision() {
  const [selectedAsesor, setSelectedAsesor] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [dni, setDni] = useState("");
  const [nombre, setNombre] = useState("");
  const [campana, setCampana] = useState("");
  const [operadorDonante, setOperadorDonante] = useState("");
  const [operadorContrata, setOperadorContrata] = useState("");
  const [estado, setEstado] = useState("FIRMADO");

  const [editingSaleId, setEditingSaleId] = useState<number | null>(null);
  
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [saleToView, setSaleToView] = useState<any>(null);

  const [conversionSales, setConversionSales] = useState(initialConversionSalesData);

  const handleVerVentas = (asesor: any) => {
    setSelectedAsesor(asesor);
  };

  const handleVolver = () => {
    setSelectedAsesor(null);
  };

  const handleEditSale = (sale: any) => {
    setEditingSaleId(sale.id);
    setDni(sale.dni);
    setNombre(sale.nombre);
    setCampana(sale.campana.toLowerCase());
    setEstado(sale.estado);
    setOperadorDonante(sale.operadorDonante || "");
    setOperadorContrata(sale.operadorContrata || "");
    setIsModalOpen(true);
  };

  const handleViewSale = (sale: any) => {
    setSaleToView(sale);
    setIsViewModalOpen(true);
  };

  const handleOpenNewSale = () => {
    setEditingSaleId(null);
    setDni("");
    setNombre("");
    setCampana("");
    setEstado("FIRMADO");
    setOperadorDonante("");
    setOperadorContrata("");
    setIsModalOpen(true);
  };

  const handleSaveSale = () => {
    if (!dni || !nombre || !campana) {
      alert("Por favor completa los campos obligatorios (DNI, Nombre, Campaña).");
      return;
    }

    if (editingSaleId) {

      setConversionSales(
        conversionSales.map((sale) =>
          sale.id === editingSaleId
            ? {
              ...sale,
              dni,
              nombre,
              campana: campana.charAt(0).toUpperCase() + campana.slice(1),
              estado,
            }
            : sale
        )
      );
    } else {
      const newSale = {
        id: conversionSales.length + 1,
        dni,
        nombre,
        campana: campana.charAt(0).toUpperCase() + campana.slice(1),
        estado: "FIRMADO", //Estado por defecto para nuevas ventas
        fecha: new Date().toLocaleDateString("es-ES"),
      };
      setConversionSales([newSale, ...conversionSales]);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6 relative z-10 w-full min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-white/20">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#0061bd] tracking-tight uppercase flex items-center gap-2">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#0061bd]">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="3" y1="9" x2="21" y2="9"></line>
                <line x1="9" y1="21" x2="9" y2="9"></line>
              </svg>
              COMISIONES
            </h1>
            <p className="text-white font-medium mt-1">Bienvenido, Keneth David</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-right">
          <h2 className="text-3xl font-black text-[#0061bd]">9:00 AM</h2>
          <p className="text-sm text-gray-800 font-medium">20 de febrero del 2026</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-6">
        {metrics.map((metric, i) => (
          <Card key={i} className="bg-white/95 backdrop-blur-sm border-none shadow-sm rounded-xl overflow-hidden">
            <CardContent className="p-5 flex flex-col justify-center">
              <p className="text-xs font-semibold text-gray-500 mb-2">{metric.title}</p>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold text-gray-900 leading-none">{metric.value}</span>
                {metric.isOptimal ? (
                  <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md ${metric.bg} ${metric.color}`}>
                    {metric.change}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                ) : (
                  <div className={`flex items-center gap-0.5 text-xs font-bold ${metric.color}`}>
                    {metric.change}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!selectedAsesor ? (
        <div className="px-6 pb-6 animate-in fade-in duration-300">
          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-lg">Ventas Recientes</h3>
              <button className="text-sm font-bold text-[#0061bd] hover:underline">Ver Todo</button>
            </div>
            <div className="p-0">
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow className="border-none">
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">ASESOR</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">CAMPAÑA</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">ESTADO</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">FECHA</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4 text-center">ACCIONES</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesData.map((sale) => (
                    <TableRow key={sale.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <TableCell className="pl-8 py-4 font-semibold text-gray-900 text-sm">{sale.asesor}</TableCell>
                      <TableCell className="py-4 text-gray-600 font-medium text-sm">{sale.campana}</TableCell>
                      <TableCell className="py-4">
                        <Badge className="bg-emerald-100 hover:bg-emerald-100 text-emerald-600 font-bold border-none shadow-none text-[10px] px-2 py-0.5">
                          {sale.estado}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-gray-500 text-sm font-medium">{sale.fecha}</TableCell>
                      <TableCell className="py-4 text-center">
                        <Button
                          size="sm"
                          onClick={() => handleVerVentas(sale)}
                          className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold text-xs h-8 px-4 rounded-lg shadow-md shadow-blue-900/20"
                        >
                          Ver Ventas
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : (
        <div className="px-6 pb-6 animate-in slide-in-from-right-4 duration-300">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="outline" size="icon" onClick={handleVolver} className="bg-white/80 rounded-full shadow-sm border-white">
              <ArrowLeft size={18} className="text-[#0061bd]" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-white drop-shadow-sm">Vista de conversión</h2>
              <p className="text-white/80 font-medium text-sm">Asesor: {selectedAsesor.asesor}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Tarjeta 1 */}
            <Card className="bg-[#8ec3f8] border-none shadow-md rounded-2xl overflow-hidden">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="bg-[#0061bd] p-3 rounded-xl text-white shadow-sm">
                  <FileSignature size={24} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#003d7a]">Ventas Firmadas</p>
                  <p className="text-3xl font-black text-[#003d7a]">85</p>
                </div>
              </CardContent>
            </Card>

            {/* Tarjeta 2 */}
            <Card className="bg-[#dcfce7] border-none shadow-md rounded-2xl overflow-hidden">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="bg-[#22c55e] p-3 rounded-xl text-white shadow-sm">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-800">Cierres Completos</p>
                  <p className="text-3xl font-black text-emerald-800">60</p>
                </div>
              </CardContent>
            </Card>

            {/* Tarjeta 3 */}
            <Card className="bg-white border-none shadow-md rounded-2xl overflow-hidden">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="bg-slate-800 p-3 rounded-xl text-white shadow-sm">
                  <Percent size={24} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500">Porcentaje de Conversión</p>
                  <p className="text-3xl font-black text-slate-800">70.5%</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/95 backdrop-blur-sm border-none shadow-xl rounded-2xl overflow-hidden">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-lg">Ventas Recientes</h3>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleOpenNewSale}
                  className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-lg shadow-md flex items-center gap-2"
                >
                  <span>+</span> Nueva Venta
                </Button>
                <button className="text-sm font-bold text-[#0061bd] hover:underline">Ver Todo</button>
              </div>
            </div>
            <div className="p-0">
              <Table>
                <TableHeader className="bg-gray-50/50">
                  <TableRow className="border-none">
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-8 py-4">DNI CLIENTE</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">NOMBRE CLIENTE</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">CAMPAÑA</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">ESTADO</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">FECHA</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider py-4">ACCIONES</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {conversionSales.map((sale) => (
                    <TableRow key={sale.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <TableCell className="pl-8 py-4 font-bold text-gray-900 text-sm">{sale.dni}</TableCell>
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
                      <TableCell className="py-4">
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleViewSale(sale)} className="h-8 w-8 text-[#0061bd] hover:bg-blue-50">
                            <Eye size={16} />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEditSale(sale)} className="h-8 w-8 text-gray-500 hover:bg-gray-100">
                            <Edit size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* MODAL NUEVA VENTA */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white rounded-2xl border-none shadow-2xl">
          <DialogHeader className="p-6 pb-4 border-b border-gray-100">
            <div className="flex items-start gap-4">
              <div className="bg-blue-50 p-3 rounded-xl text-[#0061bd]">
                <ShoppingCart size={24} />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  {editingSaleId ? "Editar Venta" : "Registro de Venta (RFN006)"}
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-500 mt-1">
                  {editingSaleId ? "Actualice los datos o el estado de esta venta" : "Ingrese los datos de la nueva contratación para procesarla"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="dni" className="text-xs font-bold text-gray-700 uppercase">DNI CLIENTE</Label>
                <Input
                  id="dni"
                  placeholder="12345678Z"
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campana" className="text-xs font-bold text-gray-700 uppercase">CAMPAÑA</Label>
                <Select value={campana} onValueChange={setCampana}>
                  <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl">
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salmming">Salmming</SelectItem>
                    <SelectItem value="subida">Subida</SelectItem>
                    <SelectItem value="vodafone">Vodafone</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nombre" className="text-xs font-bold text-gray-700 uppercase">NOMBRE CLIENTE</Label>
              <Input
                id="nombre"
                placeholder="Marcos Paz"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="donante" className="text-xs font-bold text-gray-700 uppercase">OPERADOR DONANTE</Label>
                <Input
                  id="donante"
                  placeholder="Operador actual"
                  value={operadorDonante}
                  onChange={(e) => setOperadorDonante(e.target.value)}
                  className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contrata" className="text-xs font-bold text-gray-700 uppercase">OPERADOR CONTRATA</Label>
                <Input
                  id="contrata"
                  placeholder="Nuevo operador"
                  value={operadorContrata}
                  onChange={(e) => setOperadorContrata(e.target.value)}
                  className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl"
                />
              </div>
            </div>

            {editingSaleId && (
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <Label htmlFor="estado" className="text-xs font-bold text-gray-700 uppercase">ESTADO DE LA VENTA</Label>
                <Select value={estado} onValueChange={setEstado}>
                  <SelectTrigger className="bg-gray-50 border-gray-200 focus:border-[#0061bd] focus:ring-[#0061bd] rounded-xl font-bold">
                    <SelectValue placeholder="Seleccionar Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FIRMADO" className="text-amber-600 font-bold">FIRMADO</SelectItem>
                    <SelectItem value="CIERRE COMPLETO" className="text-emerald-600 font-bold">CIERRE COMPLETO</SelectItem>
                    <SelectItem value="CANCELADA" className="text-red-600 font-bold">CANCELADA</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter className="p-6 pt-2 bg-gray-50 flex sm:justify-start gap-3">
            <Button
              className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl px-8 shadow-md"
              onClick={handleSaveSale}
            >
              Guardar venta
            </Button>
            <Button
              variant="outline"
              className="rounded-xl font-semibold text-gray-600 bg-white border-gray-200 hover:bg-gray-100"
              onClick={() => setIsModalOpen(false)}
            >
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* MODAL VER DETALLES */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-white rounded-2xl border-none shadow-2xl">
          <DialogHeader className="p-6 pb-4 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-xl text-[#0061bd]">
                <Eye size={24} />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  Resumen de la Venta
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-500 mt-1">
                  Detalles de la comisión registrada
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {saleToView && (
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase">DNI CLIENTE</p>
                  <p className="font-semibold text-gray-900">{saleToView.dni}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase">NOMBRE CLIENTE</p>
                  <p className="font-semibold text-gray-900">{saleToView.nombre}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase">CAMPAÑA</p>
                  <p className="font-semibold text-gray-900">{saleToView.campana}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase">FECHA</p>
                  <p className="font-semibold text-gray-900">{saleToView.fecha}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase">OPERADOR DONANTE</p>
                  <p className="font-semibold text-gray-900">{saleToView.operadorDonante || "N/A"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-500 uppercase">OPERADOR CONTRATA</p>
                  <p className="font-semibold text-gray-900">{saleToView.operadorContrata || "N/A"}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">ESTADO ACTUAL</p>
                <Badge className={`font-bold border-none shadow-none text-xs px-3 py-1 tracking-wider
                  ${saleToView.estado === 'CIERRE COMPLETO' ? 'bg-emerald-100 text-emerald-600' : saleToView.estado === 'CANCELADA' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}
                `}>
                  {saleToView.estado}
                </Badge>
              </div>
            </div>
          )}

          <DialogFooter className="p-6 pt-0 sm:justify-end">
            <Button
              className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl px-6 shadow-md"
              onClick={() => setIsViewModalOpen(false)}
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
