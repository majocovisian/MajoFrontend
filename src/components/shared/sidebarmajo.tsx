"use client"
import * as React from "react"
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Calendar, TrendingUp, Users2, Clock, FileText, CheckSquare,
  ClipboardList, FileSpreadsheet, Files, Receipt, MessageSquare, User, LogOut,
  Trophy, ChevronRight
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "../ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

export function SidebarMajo() {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  const [openSection, setOpenSection] = React.useState<string | null>(null);
  const [userRole, setUserRole] = React.useState<string | null>(null);

  React.useEffect(() => {
    setUserRole(localStorage.getItem("userRole") || "employee");
  }, []);

  const handleOpenChange = (label: string) => {
    setOpenSection(openSection === label ? null : label);
  };

  const principalSubItems = [];
  if (userRole === 'admin') {
    principalSubItems.push(
      { icon: <LayoutDashboard />, label: "Control de Asistencia", href: "/menu_principal" },
      { icon: <Calendar />, label: "Reporte Diario", href: "/asistencia" },
      { icon: <TrendingUp />, label: "Historial de Asistencia", href: "/estadisticas" },
      { icon: <Trophy />, label: "Ranking de Empleados", href: "/ranking" },
    );
  } else if (userRole === 'supervisor') {
    principalSubItems.push(
      { icon: <LayoutDashboard />, label: "Control de Asistencia", href: "/menu_principal" },
      { icon: <FileText />, label: "Comunicaciones", href: "/noticias" },
      { icon: <Calendar />, label: "Reporte Diario", href: "/asistencia" },
      { icon: <TrendingUp />, label: "Historial de Asistencia", href: "/estadisticas" },
      { icon: <Trophy />, label: "Ranking de Empleados", href: "/ranking" }
    );
  } else {
    // Empleado
    principalSubItems.push(
      { icon: <LayoutDashboard />, label: "Control de Asistencia", href: "/menu_principal" },
      { icon: <FileText />, label: "Comunicaciones", href: "/noticias" },
      { icon: <CheckSquare />, label: "Gestión de Tareas", href: "/tareas" },
      { icon: <Trophy />, label: "Ranking de Empleados", href: "/ranking" },
      { icon: <Receipt />, label: "Comisiones y Bonos", href: "/comision" }
    );
  }

  const gestionSubItems = [];
  if (userRole === 'admin') {
    gestionSubItems.push(
      { icon: <Users2 />, label: "Gestión de Empleados", href: "/empleados" },
      { icon: <User />, label: "Equipos", href: "/equipos" },
      { icon: <FileText />, label: "Justificaciones", href: "/justificaciones" },
      { icon: <CheckSquare />, label: "Gestión de Tareas", href: "/tareas" },
      { icon: <ClipboardList />, label: "Formularios RRHH", href: "/formularios" }
    );
  } else if (userRole === 'supervisor') {
    gestionSubItems.push(
      { icon: <Users2 />, label: "Gestión de Empleados", href: "/empleados" },
      { icon: <User/>, label: "Equipos", href: "/equipos"},  
      { icon: <Receipt />, label: "Comisiones y Bonos", href: "/comision" },
      { icon: <ClipboardList />, label: "Formularios RRHH", href: "/formularios" }
    );
  }

  const documentosSubItems = [];
  if (userRole === 'admin') {
    documentosSubItems.push(
      { icon: <FileSpreadsheet />, label: "Exportar Reportes", href: "/exportar" },
      { icon: <Files />, label: "Documentos y Archivos", href: "/documentos" },
      { icon: <Receipt />, label: "Recibos de Honorarios", href: "/honorarios" },
      {icon: <FileText />, label: "Facturacion de pago", href: "/facturas"}

      
      
    );
  } else if (userRole === 'supervisor') {
    documentosSubItems.push(
      { icon: <FileSpreadsheet />, label: "Exportar Reportes", href: "/exportar" }
    );
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-none bg-sidebar shadow-xl font-inter transition-all duration-300"
    >
      {/* LOGO SECTION */}
      <SidebarHeader className="p-0">
        <div className={`flex items-center gap-3 transition-all duration-300 ${isCollapsed ? 'justify-center py-4' : 'p-4'}`}>

          {isCollapsed ? (
            <div className="animate-in fade-in duration-300">
              <img
                src="/images/logo-icono.png"
                alt="Majo Icono"
                className="h-8 w-10 shrink-0 dark:brightness-150"
              />
            </div>
          ) : (
            <div className="flex flex-col flex-1 overflow-hidden animate-in fade-in duration-300 items-center">
              <img
                src="/images/logo-completo.png"
                alt="Majo Covisian Group Logo"
                className="h-auto w-full max-w-[150px] dark:brightness-125"
              />
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarSeparator className="opacity-50 dark:opacity-30" />

      <SidebarContent className="px-2">
        {/* PERFIL */}
        <div className={`flex flex-col items-center gap-3 px-2 py-6 transition-all ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="items-center flex gap-3 px-2">
            <Avatar className="h-10 w-10 border-2 border-slate-300 dark:border-slate-700 shadow-sm shrink-0">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback className="bg-slate-200 dark:bg-slate-700">KD</AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden animate-in slide-in-from-left-2 duration-300">
                <span className="text-[13px] font-black text-slate-900 dark:text-white leading-none truncate">Keneth David</span>
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 mt-1  tracking-wider">
                  {userRole === 'admin' ? 'Administrador' : userRole === 'supervisor' ? 'Supervisor' : 'Empleado'}
                </span>
              </div>
            )}
          </div>
        </div>

        <SidebarSeparator className="opacity-50 dark:opacity-30" />

        <div className="flex flex-col gap-1 mt-2">
          <NavCollapsible
            label="PRINCIPAL"
            icon={<LayoutDashboard />}
            isCollapsed={isCollapsed}
            isOpen={openSection === "PRINCIPAL"}
            onOpenChange={() => handleOpenChange("PRINCIPAL")}
            subItems={principalSubItems}
          />

          {(userRole === 'admin' || userRole === 'supervisor') && (
            <NavCollapsible
              label="GESTIÓN"
              icon={<Users2 />}
              isCollapsed={isCollapsed}
              isOpen={openSection === "GESTIÓN"}
              onOpenChange={() => handleOpenChange("GESTIÓN")}
              subItems={gestionSubItems}
            />
          )}

          {(userRole === 'admin' || userRole === 'supervisor') && (
            <NavCollapsible
              label="DOCUMENTOS"
              icon={<Files />}
              isCollapsed={isCollapsed}
              isOpen={openSection === "DOCUMENTOS"}
              onOpenChange={() => handleOpenChange("DOCUMENTOS")}
              subItems={documentosSubItems}
            />
          )}

          <NavCollapsible
            label="CHAT"
            icon={<MessageSquare />}
            isCollapsed={isCollapsed}
            isOpen={openSection === "CHAT"}
            onOpenChange={() => handleOpenChange("CHAT")}
            subItems={[
              { icon: <MessageSquare />, label: "Chat Interno", href: "/chat" },
            ]}
          />
        </div>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="p-4 mt-auto">
        <div className="space-y-2">
          {!isCollapsed && (
            <span className="px-2 text-[10px] font-semibold tracking-[0.15em] text-slate-500 dark:text-slate-400 uppercase font-inter">
              CUENTA
            </span>
          )}

          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => router.push('/perfil')}
                className={`flex h-9 w-full items-center text-slate-950 dark:text-slate-100 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all cursor-pointer ${isCollapsed ? '!justify-center !p-0' : 'gap-3 px-3'
                  }`}
              >
                <User size={18} className="shrink-0" />
                {!isCollapsed && (
                  <span className="text-[10px] font-bold uppercase font-inter">MI PERFIL</span>
                )}
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={handleLogout}
                className={`flex h-9 w-full items-center text-slate-950 dark:text-slate-100 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-all ${isCollapsed ? '!justify-center !p-0' : 'gap-3 px-3'
                  }`}
              >
                <LogOut size={18} className="shrink-0" />
                {!isCollapsed && (
                  <span className="text-[10px] font-bold uppercase font-inter">CERRAR SESIÓN</span>
                )}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function NavCollapsible({
  icon,
  label,
  subItems,
  isCollapsed,
  isOpen,
  onOpenChange
}: {
  icon?: React.ReactNode;
  label: string;
  subItems: { icon?: React.ReactNode; label: string; href: string }[];
  isCollapsed: boolean;
  isOpen: boolean;
  onOpenChange: () => void;
}) {
  const pathname = usePathname();
  return (
    <SidebarMenuItem className="list-none w-full flex justify-center">
      {isCollapsed ? (
        /* --- MODO COLAPSADO (Iconos) --- */
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              tooltip={label}
              className="flex h-11 w-11 !justify-center !p-0 transition-all rounded-xl hover:bg-[#0061bd] hover:text-white mx-auto"
            >
              <div className="flex items-center justify-center shrink-0">
                {icon && React.cloneElement(icon as React.ReactElement<any>, { size: 22 })}
              </div>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" sideOffset={12} className="min-w-56 shadow-xl p-1 dark:bg-slate-800 dark:border-slate-700">
            <DropdownMenuLabel className="font-semibold text-[10px] text-slate-500 dark:text-slate-400 uppercase px-3 py-2 tracking-widest">{label}</DropdownMenuLabel>
            <DropdownMenuSeparator className="dark:bg-slate-700" />
            {subItems.map((item, index) => {
              const isActive = pathname === item.href;
              return (
                <DropdownMenuItem
                  key={index}
                  asChild
                  className={`rounded-lg transition-colors cursor-pointer group ${
                    isActive
                      ? "!bg-[#0061bd] !text-white dark:!bg-[#0061bd]"
                      : "focus:!bg-[#0061bd] focus:!text-white dark:focus:!bg-[#0061bd]"
                  }`}
                >
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2 text-[10px] font-bold uppercase font-inter w-full outline-none"
                  >
                    {item.icon && (
                      <span className={`shrink-0 transition-all duration-200 ${
                        isActive
                          ? "text-white"
                          : "text-slate-500 dark:text-slate-400 group-focus:brightness-[100] group-focus:contrast-[100]"
                      }`}>
                        {React.cloneElement(item.icon as React.ReactElement<any>, {
                          size: 15
                        })}
                      </span>
                    )}

                    <span className={isActive ? "text-white" : "text-slate-900 dark:text-slate-100 transition-colors group-focus:!text-white"}>
                      {item.label}
                    </span>
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        /* --- MODO EXPANDIDO (Acordeón) --- */
        <Collapsible
          open={isOpen}
          onOpenChange={onOpenChange}
          asChild
          className="group/collapsible w-full"
        >
          <div className="flex flex-col w-full font-inter px-2">
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                className={`
                  flex h-11 gap-3 px-3 rounded-xl transition-all duration-200 w-full group
                  ${isOpen
                    ? "bg-[#0061bd] text-white shadow-md hover:bg-[#0061bd] hover:text-white"
                    : "text-slate-700 dark:text-slate-200 hover:bg-[#0061bd] hover:text-white"
                  }
                `}
              >
                {/* ICONO: Cambia a blanco solo si el padre tiene hover o está abierto */}
                <div className="flex items-center justify-center shrink-0">
                  {icon && React.cloneElement(icon as React.ReactElement<any>, { size: 20 })}
                </div>

                {/* TEXTO: Usamos currentColor para que herede el color del padre (SidebarMenuButton) */}
                <span className="text-[10px] font-bold flex-1 text-left tracking-wider uppercase">
                  {label}
                </span>

                <ChevronRight
                  className={`ml-auto transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
                  size={18}
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>

            <CollapsibleContent className="animate-in slide-in-from-top-1 duration-200">
              <div className="ml-7 mt-1 border-l-2 border-gray-100 dark:border-slate-700 pl-2 space-y-1">
                {subItems.map((item, index) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={index}
                      href={item.href}
                      className={`flex items-center gap-3 py-2 px-3 rounded-lg text-[10px] font-bold transition-all duration-200 ${
                        isActive
                          ? "bg-slate-100 dark:bg-slate-800 text-[#0061bd] dark:text-[#60a5fa] border-l-2 border-[#0061bd] dark:border-[#60a5fa]"
                          : "text-slate-950 dark:text-slate-200 hover:text-[#0061bd] dark:hover:text-[#60a5fa]"
                      }`}
                    >
                      {item.icon && React.cloneElement(item.icon as React.ReactElement<any>, {
                        size: 15,
                        className: isActive ? "text-[#0061bd] dark:text-[#60a5fa]" : "text-slate-500 dark:text-slate-400"
                      })}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      )}
    </SidebarMenuItem>
  );
}