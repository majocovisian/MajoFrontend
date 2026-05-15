"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, UserCheck, UserX, Eye, Edit, BookOpen, Plus, Search, CalendarDays, User, Trash2, RotateCcw } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const initialEmployeesData = [
  { id: 1, name: "Keneth", type: "Administrador", role: "Backooffice", area: "Vodafone", status: "Activo", horario: "9:00 am - 19:00 pm", photo: "/images/Hu.webp" },
  { id: 2, name: "Luis", type: "Estructura", role: "Asesores", area: "Slamin", status: "Activo", horario: "8:00 am - 17:00 pm", photo: "" },
  { id: 3, name: "Leonardo", type: "Empleado", role: "Vendedores", area: "Común", status: "Inactivo", horario: "9:00 am - 18:00 pm", photo: "" },
  { id: 4, name: "Edson", type: "Estructura", role: "Soporte Tecnico", area: "Vodafone", status: "Activo", horario: "10:00 am - 19:00 pm", photo: "" },
  { id: 5, name: "Hector", type: "Administrador", role: "Fidelización", area: "Slamin", status: "Activo", horario: "7:00 am - 16:00 pm", photo: "" },
  { id: 6, name: "Rolando", type: "Empleado", role: "Cerrador", area: "Común", status: "Activo", horario: "11:00 am - 20:00 pm", photo: "" },
];

export function AdminEmpleados() {
  const [employees, setEmployees] = React.useState(initialEmployeesData);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<any>(null);

  const [isAddEditModalOpen, setIsAddEditModalOpen] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [isPadreMadre, setIsPadreMadre] = React.useState(false);
  const [employeeType, setEmployeeType] = React.useState('normal');

  const [isBookModalOpen, setIsBookModalOpen] = React.useState(false);
  const [selectedBookEmployee, setSelectedBookEmployee] = React.useState<any>(null);

  const initialCalendarDays = [
    ...[25, 26, 27, 28, 29, 30].map(d => ({ id: `prev-${d}`, day: d, status: 'none', isCurrentMonth: false })),
    { id: 'cur-1', day: 1, status: 'presente', isCurrentMonth: true },
    { id: 'cur-2', day: 2, status: 'presente', isCurrentMonth: true },
    { id: 'cur-3', day: 3, status: 'presente', isCurrentMonth: true },
    { id: 'cur-4', day: 4, status: 'tarde', isCurrentMonth: true },
    { id: 'cur-5', day: 5, status: 'presente', isCurrentMonth: true },
    { id: 'cur-6', day: 6, status: 'presente', isCurrentMonth: true },
    { id: 'cur-7', day: 7, status: 'feriado', isCurrentMonth: true },
    { id: 'cur-8', day: 8, status: 'feriado', isCurrentMonth: true },
    { id: 'cur-9', day: 9, status: 'presente', isCurrentMonth: true },
    { id: 'cur-10', day: 10, status: 'ausente', isCurrentMonth: true },
    { id: 'cur-11', day: 11, status: 'presente', isCurrentMonth: true },
    { id: 'cur-12', day: 12, status: 'presente', isCurrentMonth: true },
    { id: 'cur-13', day: 13, status: 'vacaciones', isCurrentMonth: true },
    { id: 'cur-14', day: 14, status: 'feriado', isCurrentMonth: true },
    { id: 'cur-15', day: 15, status: 'feriado', isCurrentMonth: true },
    { id: 'cur-16', day: 16, status: 'vacaciones', isCurrentMonth: true },
    { id: 'cur-17', day: 17, status: 'vacaciones', isCurrentMonth: true },
    { id: 'cur-18', day: 18, status: 'presente', isCurrentMonth: true },
    { id: 'cur-19', day: 19, status: 'presente', isCurrentMonth: true },
    { id: 'cur-20', day: 20, status: 'presente', isCurrentMonth: true },
    { id: 'cur-21', day: 21, status: 'feriado', isCurrentMonth: true },
    { id: 'cur-22', day: 22, status: 'feriado', isCurrentMonth: true },
    { id: 'cur-23', day: 23, status: 'presente', isCurrentMonth: true },
    { id: 'cur-24', day: 24, status: 'vacaciones', isCurrentMonth: true, isActive: true },
    ...[25, 26, 27, 28, 29].map(d => ({ id: `cur-${d}`, day: d, status: 'feriado', isCurrentMonth: true }))
  ];

  const [calendarDays, setCalendarDays] = React.useState(initialCalendarDays);

  const updateDayStatus = (id: string, newStatus: string) => {
    setCalendarDays(prev => prev.map(d => d.id === id ? { ...d, status: newStatus } : d));
  };

  const openBookModal = (employee: any) => {
    setSelectedBookEmployee(employee);
    setIsBookModalOpen(true);
  };

  const openAddEditModal = (employee?: any) => {
    if (employee) {
      setIsEditing(true);
      // Pre-fill logic here if we had full state binding
    } else {
      setIsEditing(false);
    }
    setIsAddEditModalOpen(true);
  };

  // Filtros
  const [filterTipo, setFilterTipo] = React.useState<string>("all");
  const [filterCargo, setFilterCargo] = React.useState<string>("all");
  const [filterArea, setFilterArea] = React.useState<string>("all");
  const [filterEstado, setFilterEstado] = React.useState<string>("all");
  const [dateDesde, setDateDesde] = React.useState<Date>();
  const [dateHasta, setDateHasta] = React.useState<Date>();

  const [currentTime, setCurrentTime] = React.useState(new Date())

  React.useEffect(() => {
    const clock = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(clock)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true })
  const formattedDate = currentTime.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase());

    // Si el usuario está escribiendo en el buscador, ignoramos los selectores y solo buscamos por nombre
    if (searchTerm.trim() !== "") {
      return matchesSearch;
    }

    const matchesTipo = filterTipo === "all" || employee.type.toLowerCase() === filterTipo.toLowerCase();
    const matchesCargo = filterCargo === "all" || employee.role.toLowerCase().includes(filterCargo.toLowerCase());
    const matchesArea = filterArea === "all" || employee.area.toLowerCase().includes(filterArea.toLowerCase());
    const matchesEstado = filterEstado === "all" || employee.status.toLowerCase() === filterEstado.toLowerCase();

    return matchesTipo && matchesCargo && matchesArea && matchesEstado;
  });

  return (
    <div className="relative min-h-screen w-full font-inter p-4 md:p-8 space-y-8 bg-transparent animate-in fade-in duration-500">

      {/* ── HEADER ── */}
      <header className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-3xl font-black tracking-tighter uppercase text-[#004a99] leading-none">
            Gestión de Empleados
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Administración del personal — <span className="font-black text-[#0061bd]">Keneth David</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-black text-[#004a99] leading-none tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-bold text-black mt-1 capitalize">{formattedDate}</p>
        </div>
      </header>

      {/* KPIs Superiores — Reactivos */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { t: "TOTAL EMPLEADOS", v: employees.length, i: <Users size={16} />, tc: "text-muted-foreground", trend: `${employees.length} registrados`, trendUp: true },
          { t: "ACTIVOS", v: employees.filter(e => e.status === "Activo").length, i: <UserCheck size={16} />, tc: "text-green-500", trend: `${Math.round((employees.filter(e => e.status === "Activo").length / Math.max(employees.length, 1)) * 100)}% del total`, trendUp: true },
          { t: "INACTIVOS", v: employees.filter(e => e.status === "Inactivo").length, i: <UserX size={16} />, tc: "text-amber-500", trend: employees.filter(e => e.status === "Inactivo").length > 0 ? `${employees.filter(e => e.status === "Inactivo").length} pendientes` : "Sin inactivos", trendUp: false },
          { t: "MOSTRANDO", v: filteredEmployees.length, i: <Search size={16} />, tc: "text-primary", trend: filteredEmployees.length === employees.length ? "Todos visibles" : `de ${employees.length} total`, trendUp: filteredEmployees.length === employees.length },
        ].map((s, idx) => (
          <Card key={idx} className="border-none shadow-md rounded-xl bg-white px-5 py-5 flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none">{s.t}</span>
              <div className={`${s.tc} opacity-50`}>{s.i}</div>
            </div>
            <span className="text-4xl font-black text-foreground tracking-tighter leading-none mt-2">{s.v}</span>
            <span className={`text-[9px] font-black uppercase mt-2 flex items-center gap-1 ${s.trendUp ? 'text-green-500' : 'text-amber-500'}`}>
              <span className="text-[10px]">{s.trendUp ? '↗' : '↘'}</span> {s.trend}
            </span>
          </Card>
        ))}
      </div>

      {/* Tarjeta Principal */}
      <Card className="bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-6">

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Lista de Empleados</h2>
            <Button onClick={() => openAddEditModal()} className="bg-[#bbf7d0] hover:bg-[#99f6b4] text-[#166534] font-semibold px-4 h-10 rounded-lg shadow-sm transition-all">
              <Plus className="w-4 h-4 mr-2" /> Agregar empleado
            </Button>
          </div>

          {/* Modal Agregar/Editar Empleado */}
          <Dialog open={isAddEditModalOpen} onOpenChange={setIsAddEditModalOpen}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto p-0 bg-white border-none shadow-2xl rounded-2xl">
              <DialogTitle className="sr-only">Agregar / Editar Empleado</DialogTitle>
              <div className="p-8 space-y-8">

                {/* Tipo de Empleado */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <BookOpen className="w-4 h-4 text-slate-400" /> Tipo de Empleado
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <label className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${employeeType === 'normal' ? 'border-[#0061bd] bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" name="empType" className="mt-1 w-4 h-4 text-[#0061bd]" checked={employeeType === 'normal'} onChange={() => setEmployeeType('normal')} />
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Empleado Normal</p>
                        <p className="text-xs text-slate-500">Contrato estándar</p>
                      </div>
                    </label>
                    <label className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${employeeType === 'practicante' ? 'border-[#0061bd] bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" name="empType" className="mt-1 w-4 h-4 text-[#0061bd]" checked={employeeType === 'practicante'} onChange={() => setEmployeeType('practicante')} />
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Practicante</p>
                        <p className="text-xs text-slate-500">Prácticas profesionales</p>
                      </div>
                    </label>
                  </div>

                  {/* Campos de Practicante */}
                  {employeeType === 'practicante' && (
                    <div className="mt-4 p-6 bg-[#f8fafc] border border-slate-100 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">UNIVERSIDAD/INSTITUTO</Label>
                        <Input placeholder="Senati" className="bg-white border-slate-200" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CICLO ACTUAL</Label>
                        <Input placeholder="4to ciclo" className="bg-white border-slate-200" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CARRERA</Label>
                        <Input placeholder="Desarrollador de Software" className="bg-white border-slate-200" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">FECHA DE INICIO DE PRÁCTICAS</Label>
                        <Input placeholder="02/06/2026" className="bg-white border-slate-200" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Información Personal */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <User className="w-4 h-4 text-[#0061bd]" /> Información Personal
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NOMBRE</Label>
                      <Input placeholder="Juan Martín" className="bg-white border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">APELLIDO</Label>
                      <Input placeholder="Guerra Gutierrez" className="bg-white border-slate-200" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">USUARIO</Label>
                      <Input placeholder="Juan.Guerra" className="bg-white border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CONTRASEÑA</Label>
                      <Input type="password" placeholder="••••••••" className="bg-white border-slate-200" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">TIPO EMPLEADO</Label>
                      <Select>
                        <SelectTrigger className="bg-white border-slate-200"><SelectValue placeholder="Tipo Empleado" /></SelectTrigger>
                        <SelectContent><SelectItem value="1">Administrador</SelectItem><SelectItem value="2">Empleado</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">HORARIO</Label>
                      <Select>
                        <SelectTrigger className="bg-white border-slate-200"><SelectValue placeholder="Horario" /></SelectTrigger>
                        <SelectContent><SelectItem value="1">9:00 am - 18:00 pm</SelectItem></SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">TIPO DE DOCUMENTO</Label>
                      <Select>
                        <SelectTrigger className="bg-white border-slate-200"><SelectValue placeholder="Tipo de documento" /></SelectTrigger>
                        <SelectContent><SelectItem value="dni">DNI</SelectItem><SelectItem value="ce">CE</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NRO* DOCUMENTO</Label>
                      <Input placeholder="65252521" className="bg-white border-slate-200" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">FECHA DE CUMPLEAÑOS</Label>
                      <Input type="date" className="bg-white border-slate-200 text-slate-500" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NÚMERO DE TELÉFONO</Label>
                      <div className="flex border border-slate-200 rounded-md overflow-hidden bg-white">
                        <div className="bg-slate-50 px-3 flex items-center justify-center border-r border-slate-200 text-sm font-medium text-slate-600">+51</div>
                        <input type="text" className="flex-1 px-3 py-2 text-sm outline-none" placeholder="993 839 947" />
                      </div>
                    </div>

                    <div className="col-span-2 space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CORREO ELECTRÓNICO</Label>
                      <Input placeholder="juancito@gmail.com" className="bg-white border-slate-200" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PAÍS</Label>
                      <Select>
                        <SelectTrigger className="bg-white border-slate-200"><SelectValue placeholder="País" /></SelectTrigger>
                        <SelectContent><SelectItem value="pe">Perú</SelectItem><SelectItem value="co">Colombia</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DISTRITO</Label>
                      <Select>
                        <SelectTrigger className="bg-white border-slate-200"><SelectValue placeholder="Distrito" /></SelectTrigger>
                        <SelectContent><SelectItem value="lim">Lima</SelectItem><SelectItem value="sjl">San Juan de Lurigancho</SelectItem></SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-2 space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DIRECCIÓN</Label>
                      <Input placeholder="Ave. Enrique Segobiano 734" className="bg-white border-slate-200" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">BANCO</Label>
                      <Select>
                        <SelectTrigger className="bg-white border-slate-200"><SelectValue placeholder="Banco" /></SelectTrigger>
                        <SelectContent><SelectItem value="bcp">BCP</SelectItem><SelectItem value="bbva">BBVA</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CUENTA BANCARIA</Label>
                      <Input placeholder="92082489280" className="bg-white border-slate-200" />
                    </div>

                    {/* Image Upload Area */}
                    <div className="col-span-2 space-y-1.5 mt-2">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">IMAGEN DE PERFIL</Label>
                      <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer bg-white">
                        <svg className="w-8 h-8 text-slate-400 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        <p className="text-sm font-medium text-slate-600"><span className="text-[#0061bd]">Sube un archivo</span> o arrástralo aquí</p>
                        <p className="text-xs text-slate-400 mt-1">PNG, JPG, PDF hasta 10MB</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Información Familiar */}
                <div className="flex flex-col border-t border-slate-100 pt-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <div className="bg-teal-50 p-1.5 rounded-md text-teal-600">
                        <Users className="w-4 h-4" />
                      </div>
                      Información Familiar
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-slate-600">Es padre/madre?</span>
                      <div
                        onClick={() => setIsPadreMadre(!isPadreMadre)}
                        className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${isPadreMadre ? 'bg-[#0061bd]' : 'bg-slate-300'}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${isPadreMadre ? 'left-5' : 'left-1'}`}></div>
                      </div>
                    </div>
                  </div>

                  {/* Campos Condicionales Hijos */}
                  {isPadreMadre && (
                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
                      <div className="space-y-1.5 md:col-span-1">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">NOMBRE DEL HIJO</Label>
                        <Input placeholder="Nombre completo del hijo" className="bg-white border-slate-200" />
                      </div>
                      <div className="space-y-1.5 md:col-span-1">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">EDAD</Label>
                        <Input placeholder="Edad" className="bg-white border-slate-200" />
                      </div>
                      <div className="space-y-1.5 md:col-span-1">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DNI DEL HIJO</Label>
                        <Input placeholder="Nro de DNI" className="bg-white border-slate-200" />
                      </div>

                      <div className="md:col-span-3 space-y-1.5 mt-2">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">FOTO DE DNI DEL HIJO</Label>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer bg-white">
                          <svg className="w-8 h-8 text-slate-400 mb-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                          <p className="text-sm font-medium text-slate-600"><span className="text-[#0061bd]">Sube un archivo</span> o arrástralo aquí</p>
                          <p className="text-xs text-slate-400 mt-1">PNG, JPG, PDF hasta 10MB</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Footer Actions */}
              <div className="border-t border-slate-100 p-6 bg-slate-50 flex justify-end items-center gap-4">
                <button onClick={() => setIsAddEditModalOpen(false)} className="text-sm font-bold text-slate-600 hover:text-slate-900">
                  Cancelar
                </button>
                <Button onClick={() => setIsAddEditModalOpen(false)} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold h-10 px-6 rounded-lg shadow-md flex items-center gap-2">
                  Registrar Empleado <UserCheck className="w-4 h-4" />
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-3">
            <SelectFilter placeholder="Tipo de Empleado" items={["Administrador", "Estructura", "Empleado"]} value={filterTipo} onChange={setFilterTipo} />
            <SelectFilter placeholder="Cargo" items={["Asesores", "Cerrador", "Vendedores", "Backooffice", "Practicante", "Fidelización", "Soporte Tecnico"]} value={filterCargo} onChange={setFilterCargo} />
            <SelectFilter placeholder="Area" items={["Vodafone", "Slamin", "Común"]} value={filterArea} onChange={setFilterArea} />
            <SelectFilter placeholder="Estado" items={["Activo", "Inactivo"]} value={filterEstado} onChange={setFilterEstado} />
            <span className="text-sm text-slate-600">Desde</span>
            <DatePicker date={dateDesde} setDate={setDateDesde} />
            <span className="text-sm text-slate-600">hasta</span>
            <DatePicker date={dateHasta} setDate={setDateHasta} />
            <Button onClick={() => { setSearchTerm(''); setFilterTipo('all'); setFilterCargo('all'); setFilterArea('all'); setFilterEstado('all'); setDateDesde(undefined); setDateHasta(undefined); }} variant="outline" className="text-slate-500 font-semibold text-xs px-4 h-9 rounded-md border-slate-200 hover:bg-slate-100 shadow-sm">
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Ver todos
            </Button>
          </div>

          {/* Buscador */}
          <div className="relative group w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Nombre(Empleado)"
              className="pl-9 h-9 w-full bg-white border-slate-200 text-sm focus:ring-1 focus:ring-blue-100 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Tabla */}
          <div className="border border-slate-200 overflow-x-auto bg-white shadow-sm mt-4">
            <Table>
              <TableHeader className="bg-[#d1d5db]">
                <TableRow className="border-b-0 hover:bg-[#d1d5db]">
                  <TableHead className="w-20 font-bold text-slate-800 text-xs pl-6">FOTO</TableHead>
                  <TableHead className="font-bold text-slate-800 text-xs">TIPO</TableHead>
                  <TableHead className="font-bold text-slate-800 text-xs">CARGO</TableHead>
                  <TableHead className="font-bold text-slate-800 text-xs">NOMBRE</TableHead>
                  <TableHead className="font-bold text-slate-800 text-xs">HORARIO</TableHead>
                  <TableHead className="font-bold text-slate-800 text-xs text-center">ESTADO</TableHead>
                  <TableHead className="font-bold text-slate-800 text-xs text-right pr-6">ACCIONE</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((employee) => (
                    <EmployeeRow
                      key={employee.id}
                      employee={employee}
                      onEdit={() => openAddEditModal(employee)}
                      onView={() => { setSelectedEmployee(employee); setIsViewModalOpen(true); }}
                      onBook={() => openBookModal(employee)}
                      onDelete={() => setEmployees(prev => prev.filter(e => e.id !== employee.id))}
                    />
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-slate-500 font-medium text-sm">
                      No se encontraron empleados con los filtros actuales.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal Ver Empleado (Detailed Profile) */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[850px] p-0 bg-slate-50 rounded-3xl shadow-2xl border-none overflow-hidden font-inter">
          <DialogTitle className="sr-only">Perfil del Empleado</DialogTitle>
          {selectedEmployee && (
            <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto">

              {/* Header Section */}
              <div className="bg-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative">
                <div className="flex items-center gap-6">
                  {/* Photo */}
                  <div className="relative">
                    <Avatar className="h-28 w-28 rounded-2xl shadow-md border border-slate-100">
                      <AvatarImage src={selectedEmployee.photo} alt={selectedEmployee.name} className="object-cover" />
                      <AvatarFallback className="text-3xl bg-amber-100 text-amber-800 font-bold rounded-2xl">
                        {selectedEmployee.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedEmployee.name}</h2>
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 font-bold px-2 py-0.5 text-[10px] uppercase shadow-none border-none">
                        {selectedEmployee.status === 'Activo' ? 'En Servicio' : selectedEmployee.status}
                      </Badge>
                    </div>
                    <p className="text-[#0061bd] font-bold text-sm">{selectedEmployee.role}</p>

                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 mt-2">
                      <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        ID: MC-00{selectedEmployee.id}
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md">
                        <svg className="w-3.5 h-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                        Sede Central
                      </div>
                    </div>
                  </div>
                </div>

                <Button onClick={() => { setIsViewModalOpen(false); openAddEditModal(selectedEmployee); }} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold rounded-xl shadow-md h-10 px-5 hidden md:flex items-center gap-2">
                  <Edit className="w-4 h-4" /> Editar Perfil
                </Button>
              </div>

              {/* Body Section */}
              <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Left Column (Info Cards) */}
                <div className="md:col-span-2 space-y-6">
                  {/* Personal Info */}
                  <Card className="bg-white border-none shadow-sm rounded-2xl">
                    <CardContent className="p-6">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-6">
                        <User className="w-4 h-4 text-[#0061bd]" /> Información Personal
                      </h3>
                      <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                            Correo Electrónico
                          </p>
                          <p className="text-sm font-semibold text-slate-800">{selectedEmployee.name.toLowerCase()}@majocovisian.com</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                            Número de Teléfono
                          </p>
                          <p className="text-sm font-semibold text-slate-800">+34 912 345 678</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                            Dirección
                          </p>
                          <p className="text-sm font-semibold text-slate-800">Calle Principal 45, 28014<br />Madrid</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5c-1.1 0-2 .9-2 2v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                            Contacto de Emergencia
                          </p>
                          <p className="text-sm font-semibold text-slate-800">Contacto Familiar<br /><span className="text-slate-500 font-normal text-xs">+34 900 111 222</span></p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Labor Info */}
                  <Card className="bg-white border-none shadow-sm rounded-2xl">
                    <CardContent className="p-6">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-6">
                        <svg className="w-4 h-4 text-[#0061bd]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                        Información Laboral
                      </h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <CalendarDays className="w-3 h-3" /> Fecha de Ingreso
                          </p>
                          <p className="text-sm font-semibold text-slate-800">12 Ene 2018</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                            Departamento
                          </p>
                          <p className="text-sm font-semibold text-slate-800">{selectedEmployee.area || "Operaciones"}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1 mb-1">
                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                            Tipo Contrato
                          </p>
                          <p className="text-sm font-semibold text-slate-800">Indefinido Completo</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Right Column (Metrics Cards) */}
                <div className="space-y-6">
                  {/* Performance */}
                  <Card className="bg-[#0061bd] border-none shadow-md rounded-2xl text-white">
                    <CardContent className="p-6">
                      <h3 className="text-[10px] font-bold text-blue-200 uppercase tracking-wider flex items-center gap-2 mb-4">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>
                        Rendimiento
                      </h3>
                      <div className="mb-4">
                        <span className="text-4xl font-black tracking-tight">94.2%</span>
                        <p className="text-xs text-blue-200 mt-1">Nivel de eficiencia este trimestre</p>
                      </div>
                      <div className="h-2 w-full bg-blue-400/30 rounded-full overflow-hidden">
                        <div className="h-full bg-white rounded-full" style={{ width: '94.2%' }}></div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Absence Tracking */}
                  <Card className="bg-[#fffdf0] border border-amber-100 shadow-sm rounded-2xl">
                    <CardContent className="p-6">
                      <h3 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-2 mb-4">
                        <CalendarDays className="w-4 h-4" /> Control de Vacaciones
                      </h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-semibold text-amber-900/70">Días Disponibles</span>
                          <span className="font-black text-amber-600">14</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-semibold text-amber-900/70">Días Usados</span>
                          <span className="font-black text-amber-600">6</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Upcoming Review */}
                  <Card className="bg-white border-none shadow-sm rounded-2xl text-center flex flex-col justify-center items-center p-6 h-24">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Próxima Evaluación</p>
                    <p className="text-sm font-black text-slate-800">24 Oct, 2024</p>
                  </Card>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 md:px-8 border-t border-slate-200 bg-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                    Imprimir PDF
                  </button>
                  <button className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                    Compartir
                  </button>
                </div>
                <DialogClose asChild>
                  <Button className="bg-[#e2e8f0] hover:bg-[#cbd5e1] text-slate-700 font-bold px-6 rounded-lg shadow-sm">
                    CERRAR
                  </Button>
                </DialogClose>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Librito (Historial de Asistencia) */}
      <Dialog open={isBookModalOpen} onOpenChange={setIsBookModalOpen}>
        <DialogContent className="sm:max-w-[900px] p-0 bg-white rounded-3xl shadow-2xl border-none overflow-hidden font-inter">
          <DialogTitle className="sr-only">Historial de Asistencia</DialogTitle>
          {selectedBookEmployee && (
            <div className="flex flex-col h-full max-h-[90vh] overflow-y-auto">

              {/* Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar className="h-12 w-12 rounded-xl shadow-sm border border-slate-100">
                      <AvatarImage src={selectedBookEmployee.photo} alt={selectedBookEmployee.name} className="object-cover" />
                      <AvatarFallback className="bg-amber-100 text-amber-800 font-bold rounded-xl">
                        {selectedBookEmployee.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 leading-tight tracking-tight">{selectedBookEmployee.name}</h2>
                    <p className="text-xs font-semibold text-slate-500">ID: 88429 • {selectedBookEmployee.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                    <button className="text-slate-400 hover:text-slate-700 font-bold">&lt;</button>
                    <span className="text-xs font-bold text-slate-700">Octubre 2023</span>
                    <button className="text-slate-400 hover:text-slate-700 font-bold">&gt;</button>
                  </div>
                  <DialogClose asChild>
                    <button className="text-slate-400 hover:text-slate-700 cursor-pointer">
                      <UserX className="w-5 h-5" />
                    </button>
                  </DialogClose>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-5 gap-8">

                {/* Left Side: Calendar Mockup */}
                <div className="md:col-span-3 space-y-4">
                  <div className="grid grid-cols-7 text-center mb-2">
                    {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map(d => (
                      <div key={d} className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{d}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {calendarDays.map((d) => (
                      <CalendarDayBlock
                        key={d.id}
                        day={d.day}
                        status={d.status}
                        isCurrentMonth={d.isCurrentMonth}
                        isActive={(d as any).isActive}
                        onStatusChange={(status) => updateDayStatus(d.id, status)}
                      />
                    ))}
                  </div>

                  {/* Leyenda */}
                  <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-[10px] font-bold text-slate-500">
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500"></span> Presente</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Tarde</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Ausente</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Vacaciones</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-300"></span> Finde/Feriado</div>
                  </div>
                </div>

                {/* Right Side: Metrics */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    MÉTRICAS DE DESEMPEÑO
                  </h3>

                  <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-700 text-sm">Asistencia</span>
                    </div>
                    <span className="font-black text-slate-900">92.4%</span>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                      </div>
                      <span className="font-bold text-slate-700 text-sm">Tardanzas</span>
                    </div>
                    <span className="font-black text-slate-900">4.2%</span>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                        <UserX className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-slate-700 text-sm">Ausencias</span>
                    </div>
                    <span className="font-black text-slate-900">3.4%</span>
                  </div>

                  <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 mt-6">
                    <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                      NOTA DE ANÁLISIS
                    </h4>
                    <p className="text-xs text-blue-900/70 font-medium leading-relaxed">
                      {selectedBookEmployee.name.split(' ')[0]} mantiene una puntualidad excepcional en las últimas 3 semanas. Excelente desempeño.
                    </p>
                  </div>

                </div>
              </div>

              {/* Registro de Actividad Reciente */}
              <div className="px-6 pb-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    REGISTRO DE ACTIVIDAD RECIENTE
                  </div>
                  <span className="text-[#0061bd] cursor-pointer hover:underline">Ver todos</span>
                </h3>

                <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-100">
                      <tr>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">FECHA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">ESTADO</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">ENTRADA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">SALIDA</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase">HORAS</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <p className="text-sm font-bold text-slate-900">Oct 24, 2023</p>
                          <p className="text-[10px] font-medium text-slate-400">Hoy</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 font-black px-2 py-0.5 text-[9px] uppercase shadow-none border-none">
                            PRESENTE
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-700">08:52 AM</td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-400">-- : --</td>
                        <td className="px-4 py-3 text-sm font-bold text-[#0061bd]">Activo</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="border-t border-slate-100 p-6 bg-slate-50 flex justify-end items-center gap-4">
                <button onClick={() => setIsBookModalOpen(false)} className="text-sm font-bold text-slate-600 hover:text-slate-900">
                  Cerrar
                </button>
                <Button onClick={() => setIsBookModalOpen(false)} className="bg-[#0061bd] hover:bg-[#0052a3] text-white font-bold h-10 px-6 rounded-lg shadow-md">
                  Guardar cambios
                </Button>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// --- SUB-COMPONENTES ---

function SelectFilter({ placeholder, items, value, onChange }: { placeholder: string, items: string[], value: string, onChange: (val: string) => void }) {
  return (
    <Select value={value === "all" ? undefined : value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-[130px] bg-white border-slate-200 text-slate-700 text-xs shadow-sm">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Todos</SelectItem>
        {items.map(item => <SelectItem key={item} value={item.toLowerCase()}>{item}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function EmployeeRow({ employee, onEdit, onView, onBook, onDelete }: { employee: any, onEdit: () => void, onView: () => void, onBook: (emp: any) => void, onDelete: () => void }) {
  const isInactive = employee.status === "Inactivo";
  return (
    <TableRow className="hover:bg-slate-50 transition-colors border-b border-slate-100">
      <TableCell className="pl-6 py-3">
        <Avatar className="h-10 w-10 shadow-sm border border-slate-100">
          <AvatarImage src={employee.photo} alt={employee.name} />
          <AvatarFallback>{employee.name.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell className="text-slate-700 text-sm font-medium">{employee.type}</TableCell>
      <TableCell className="text-slate-600 text-sm">{employee.role}</TableCell>
      <TableCell className="text-slate-900 text-sm font-semibold">{employee.name}</TableCell>
      <TableCell className="text-slate-600 text-sm font-medium">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
          {employee.horario}
        </div>
      </TableCell>
      <TableCell className="text-center">
        <Badge className={`border px-3 py-0.5 text-xs font-semibold rounded-full shadow-none hover:opacity-100 cursor-default ${isInactive
          ? "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100"
          : "bg-green-50 text-green-600 border-green-200 hover:bg-green-50"
          }`}>
          {employee.status}
          {!isInactive && <span className="ml-1 text-[10px]">▼</span>}
        </Badge>
      </TableCell>
      <TableCell className="text-right pr-6">
        <div className="flex justify-end gap-2">
          <ActionButton icon={<Eye className="w-3.5 h-3.5" />} color="bg-[#3b82f6]" onClick={onView} />
          <ActionButton icon={<Edit className="w-3.5 h-3.5" />} color="bg-[#f59e0b]" onClick={onEdit} />
          <ActionButton icon={<BookOpen className="w-3.5 h-3.5" />} color="bg-[#a855f7]" onClick={() => onBook(employee)} />
          <ActionButton icon={<Trash2 className="w-3.5 h-3.5" />} color="bg-[#ef4444]" onClick={onDelete} />
        </div>
      </TableCell>
    </TableRow>
  );
}

function ActionButton({ icon, color, onClick }: { icon: any, color: string, onClick?: () => void }) {
  return (
    <Button size="icon" onClick={onClick} className={`h-7 w-7 text-white ${color} border-none rounded-md shadow-sm hover:opacity-90 transition-opacity`}>
      {icon}
    </Button>
  );
}

function DatePicker({ date, setDate }: { date: Date | undefined, setDate: (date: Date | undefined) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-[120px] justify-start text-left font-normal text-xs h-9 shadow-sm bg-white border-slate-200",
            !date && "text-muted-foreground"
          )}
        >
          <CalendarDays className="mr-2 h-3.5 w-3.5" />
          {date ? format(date, "dd/MM/yyyy", { locale: es }) : <span>dd/mm/aaaa</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 rounded-xl shadow-lg" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

function CalendarDayBlock({ day, status, isCurrentMonth, isActive, onStatusChange }: { day: number, status: string, isCurrentMonth: boolean, isActive?: boolean, onStatusChange: (status: string) => void }) {
  const [open, setOpen] = React.useState(false);

  let bgClass = "bg-slate-50 text-slate-400";
  let borderClass = "rounded-xl";

  if (isCurrentMonth) {
    if (status === 'presente') { bgClass = "bg-green-100 text-green-800"; borderClass = "border-2 border-green-300 shadow-sm rounded-xl"; }
    else if (status === 'tarde') { bgClass = "bg-amber-100 text-amber-800"; borderClass = "border-2 border-amber-300 shadow-sm rounded-xl"; }
    else if (status === 'ausente') { bgClass = "bg-red-100 text-red-800"; borderClass = "border-2 border-red-300 shadow-sm rounded-xl"; }
    else if (status === 'vacaciones') {
      if (isActive) {
        bgClass = "bg-[#0061bd] text-white"; borderClass = "shadow-md relative rounded-xl border-2 border-[#0061bd]";
      } else {
        bgClass = "bg-blue-100 text-blue-800"; borderClass = "border-2 border-blue-300 shadow-sm rounded-xl";
      }
    }
    else if (status === 'feriado') { bgClass = "bg-slate-100 text-slate-500"; borderClass = "rounded-xl border-2 border-slate-200"; }
    else { bgClass = "bg-white text-slate-600"; borderClass = "border-2 border-slate-100 rounded-xl"; }
  } else {
    bgClass = "bg-slate-50/50 text-slate-300";
  }

  if (!isCurrentMonth) {
    return <div className={`aspect-square flex items-center justify-center text-xs font-bold ${bgClass} ${borderClass}`}>{day}</div>;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className={`aspect-square flex flex-col items-center justify-center text-xs font-bold cursor-pointer hover:opacity-80 hover:scale-105 transition-all duration-200 ${bgClass} ${borderClass}`}>
          {day}
          {isActive && <span className="absolute bottom-2 w-1 h-1 bg-white rounded-full"></span>}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-40 p-1.5 rounded-xl shadow-xl" align="center" side="top">
        <div className="flex flex-col gap-1">
          <p className="text-[9px] font-black text-slate-400 mb-1 px-2 uppercase tracking-wider text-center">Cambiar Estado</p>
          <button onClick={() => { onStatusChange('presente'); setOpen(false); }} className="text-left px-2 py-1.5 text-xs font-bold rounded-lg hover:bg-green-50 text-green-700 flex items-center gap-2 transition-colors"><span className="w-2 h-2 rounded-full bg-green-500"></span> Presente</button>
          <button onClick={() => { onStatusChange('tarde'); setOpen(false); }} className="text-left px-2 py-1.5 text-xs font-bold rounded-lg hover:bg-amber-50 text-amber-600 flex items-center gap-2 transition-colors"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Tarde</button>
          <button onClick={() => { onStatusChange('ausente'); setOpen(false); }} className="text-left px-2 py-1.5 text-xs font-bold rounded-lg hover:bg-red-50 text-red-600 flex items-center gap-2 transition-colors"><span className="w-2 h-2 rounded-full bg-red-500"></span> Ausente</button>
          <button onClick={() => { onStatusChange('vacaciones'); setOpen(false); }} className="text-left px-2 py-1.5 text-xs font-bold rounded-lg hover:bg-blue-50 text-blue-600 flex items-center gap-2 transition-colors"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Vacaciones</button>
          <button onClick={() => { onStatusChange('feriado'); setOpen(false); }} className="text-left px-2 py-1.5 text-xs font-bold rounded-lg hover:bg-slate-100 text-slate-600 flex items-center gap-2 transition-colors"><span className="w-2 h-2 rounded-full bg-slate-300"></span> Finde/Feriado</button>
        </div>
      </PopoverContent>
    </Popover>
  );
}