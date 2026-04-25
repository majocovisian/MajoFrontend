"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, UserCheck, UserX, Eye, Edit, BookOpen, Plus, Search, CalendarDays, User } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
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
  const [newEmployee, setNewEmployee] = React.useState({
    name: "",
    type: "",
    role: "",
    area: "",
    horario: "",
    status: "Activo"
  });

  const handleAddEmployee = () => {
    if (!newEmployee.name || !newEmployee.type || !newEmployee.role || !newEmployee.area || !newEmployee.horario) return;
    
    const newId = employees.length > 0 ? Math.max(...employees.map(e => e.id)) + 1 : 1;
    const addedEmployee = {
      id: newId,
      ...newEmployee,
      photo: ""
    };
    setEmployees([...employees, addedEmployee]);
    setIsDialogOpen(false);
    setNewEmployee({ name: "", type: "", role: "", area: "", horario: "", status: "Activo" });
  };

  // Filtros
  const [filterTipo, setFilterTipo] = React.useState<string>("all");
  const [filterCargo, setFilterCargo] = React.useState<string>("all");
  const [filterArea, setFilterArea] = React.useState<string>("all");
  const [filterEstado, setFilterEstado] = React.useState<string>("all");
  const [dateDesde, setDateDesde] = React.useState<Date>();
  const [dateHasta, setDateHasta] = React.useState<Date>();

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

      {/* Encabezado Principal */}
      <div className="flex items-center gap-5">
        <div className="p-3 bg-white rounded-xl shadow-xl border border-white/20">
          <User className="w-10 h-10 text-slate-800" strokeWidth={1.5} />
        </div>
        <div className="drop-shadow-lg text-white">
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase text-[#00478f]">GESTIÓN DE EMPLEADOS</h1>
          <p className="text-slate-800 font-medium text-sm mt-1">Gestiona a tus empleados</p>
        </div>
      </div>

      {/* KPIs Superiores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<Users className="text-blue-500 w-8 h-8" />} label="Total Empleados" value="63" />
        <StatCard icon={<UserCheck className="text-green-500 w-8 h-8" />} label="Activos" value="36" />
        <StatCard icon={<UserX className="text-orange-500 w-8 h-8" />} label="Inactivos" value="3" />
      </div>

      {/* Tarjeta Principal */}
      <Card className="bg-white/85 backdrop-blur-xl border border-white/30 shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-6">

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Lista de Empleados</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#bbf7d0] hover:bg-[#99f6b4] text-[#166534] font-semibold px-4 h-10 rounded-lg shadow-sm transition-all">
                  <Plus className="w-4 h-4 mr-2" /> Agregar empleado
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Agregar Nuevo Empleado</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Nombre</Label>
                    <Input id="name" value={newEmployee.name} onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Tipo</Label>
                    <Select value={newEmployee.type} onValueChange={(val) => setNewEmployee({...newEmployee, type: val})}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Seleccione tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Administrador">Administrador</SelectItem>
                        <SelectItem value="Estructura">Estructura</SelectItem>
                        <SelectItem value="Empleado">Empleado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="role" className="text-right">Cargo</Label>
                    <Input id="role" value={newEmployee.role} onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})} className="col-span-3" placeholder="Ej. Asesores" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="area" className="text-right">Área</Label>
                    <Input id="area" value={newEmployee.area} onChange={(e) => setNewEmployee({...newEmployee, area: e.target.value})} className="col-span-3" placeholder="Ej. Vodafone" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="horario" className="text-right">Horario</Label>
                    <Input id="horario" value={newEmployee.horario} onChange={(e) => setNewEmployee({...newEmployee, horario: e.target.value})} className="col-span-3" placeholder="Ej. 9:00 am - 18:00 pm" />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddEmployee} className="bg-[#00478f] hover:bg-[#003366] text-white">Guardar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-4">
            <SelectFilter placeholder="Tipo de Empleado" items={["Administrador", "Estructura", "Empleado"]} value={filterTipo} onChange={setFilterTipo} />
            <SelectFilter placeholder="Cargo" items={["Asesores", "Cerrador", "Vendedores", "Backooffice", "Practicante", "Fidelización", "Soporte Tecnico"]} value={filterCargo} onChange={setFilterCargo} />
            <SelectFilter placeholder="Area" items={["Vodafone", "Slamin", "Común"]} value={filterArea} onChange={setFilterArea} />
            <SelectFilter placeholder="Estado" items={["Activo", "Inactivo"]} value={filterEstado} onChange={setFilterEstado} />

            {/*Calendario*/}
            <div className="flex items-center gap-2 ml-auto text-sm text-slate-600">
              <span>Desde</span>
              <DatePicker date={dateDesde} setDate={setDateDesde} />
              <span>hasta</span>
              <DatePicker date={dateHasta} setDate={setDateHasta} />
            </div>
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
                    <EmployeeRow key={employee.id} employee={employee} />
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
    </div>
  );
}

// --- SUB-COMPONENTES ---

function StatCard({ icon, label, value }: { icon: any, label: string, value: string }) {
  return (
    <Card className="border-none shadow-md bg-white rounded-xl transform hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300 cursor-pointer">
      <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full">
        <div className="p-3 rounded-full bg-slate-50 mb-4">{icon}</div>
        <span className="text-4xl font-bold text-slate-900 leading-none mb-2">{value}</span>
        <p className="text-sm font-semibold text-slate-600 capitalize">{label}</p>
      </CardContent>
    </Card>
  );
}

function SelectFilter({ placeholder, items, value, onChange }: { placeholder: string, items: string[], value: string, onChange: (val: string) => void }) {
  return (
    <Select value={value === "all" ? undefined : value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-[160px] bg-white border-slate-200 text-slate-700 text-sm shadow-sm">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Todos</SelectItem>
        {items.map(item => <SelectItem key={item} value={item.toLowerCase()}>{item}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function EmployeeRow({ employee }: { employee: any }) {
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
          {/* Arrow down icon as in the design */}
          {!isInactive && <span className="ml-1 text-[10px]">▼</span>}
        </Badge>
      </TableCell>
      <TableCell className="text-right pr-6">
        <div className="flex justify-end gap-2">
          <ActionButton icon={<Eye className="w-3.5 h-3.5" />} color="bg-[#3b82f6]" />
          <ActionButton icon={<Edit className="w-3.5 h-3.5" />} color="bg-[#f59e0b]" />
          <ActionButton icon={<BookOpen className="w-3.5 h-3.5" />} color="bg-[#a855f7]" />
        </div>
      </TableCell>
    </TableRow>
  );
}

function ActionButton({ icon, color }: { icon: any, color: string }) {
  return (
    <Button size="icon" className={`h-7 w-7 text-white ${color} border-none rounded-md shadow-sm hover:opacity-90 transition-opacity`}>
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
            "w-[135px] justify-start text-left font-normal text-xs h-9 shadow-sm bg-white border-slate-200",
            !date && "text-muted-foreground"
          )}
        >
          <CalendarDays className="mr-2 h-3.5 w-3.5" />
          {date ? format(date, "dd/MM/yyyy") : <span>dd/mm/aaaa</span>}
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