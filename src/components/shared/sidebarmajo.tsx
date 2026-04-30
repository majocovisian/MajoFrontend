"use client"
import * as React from "react"
import { useRouter } from "next/navigation";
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

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  const [openSection, setOpenSection] = React.useState<string | null>(null);
  const [userRole, setUserRole] = React.useState<string | null>(null);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
    setUserRole(localStorage.getItem("userRole") || "employee");
  }, []);

  const handleOpenChange = (label: string) => {
    setOpenSection(openSection === label ? null : label);
  };

  const principalSubItems = [];
  if (userRole === 'admin') {
    principalSubItems.push(
      { icon: <LayoutDashboard />, label: "Menu Principal", href: "/menu_principal" },
      { icon: <Calendar />, label: "Reporte Diario", href: "/asistencia" },
      { icon: <TrendingUp />, label: "Estadísticos", href: "/estadisticas" },
      { icon: <Trophy />, label: "Ranking", href: "/ranking" },
      { icon: <Clock />, label: "Timeline", href: "/timeline" }
    );
  } else if (userRole === 'supervisor') {
    principalSubItems.push(
      { icon: <LayoutDashboard />, label: "Menu Principal", href: "/menu_principal" },
      { icon: <FileText />, label: "Noticia", href: "/noticias" },
      { icon: <Calendar />, label: "Reporte Diario", href: "/asistencia" },
      { icon: <TrendingUp />, label: "Estadistica", href: "/estadisticas" },
      { icon: <Trophy />, label: "Ranking", href: "/ranking" }
    );
  } else {
    // Empleado
    principalSubItems.push(
      { icon: <FileText />, label: "Noticias", href: "/noticias" },
      { icon: <CheckSquare />, label: "Tareas", href: "/tareas" },
      { icon: <Trophy />, label: "Ranking", href: "/ranking" },
      { icon: <Receipt />, label: "Comisión", href: "/comision" }
    );
  }

  const gestionSubItems = [];
  if (userRole === 'admin') {
    gestionSubItems.push(
      { icon: <Users2 />, label: "Equipos", href: "/equipos" },
      { icon: <FileSpreadsheet />, label: "Empleados", href: "/empleados" },
      { icon: <FileText />, label: "Justificaciones", href: "/justificaciones" },
      { icon: <CheckSquare />, label: "Tareas", href: "/tareas" },
      { icon: <ClipboardList />, label: "Formulario", href: "/formularios" }
    );
  } else if (userRole === 'supervisor') {
    gestionSubItems.push(
      { icon: <Users2 />, label: "Equipos", href: "/equipos" },
      { icon: <Receipt />, label: "Comisión", href: "/comision" },
      { icon: <CheckSquare />, label: "Tareas", href: "/tareas" },
      { icon: <ClipboardList />, label: "Formulario", href: "/formulario(administrador)" }
    );
  }

  const documentosSubItems = [];
  if (userRole === 'admin') {
    documentosSubItems.push(
      { icon: <FileSpreadsheet />, label: "Exportar", href: "/exportar" },
      { icon: <Files />, label: "Ver documentos", href: "/documentos" },
      { icon: <Receipt />, label: "Rec. honorarios", href: "/honorarios" }
    );
  } else if (userRole === 'supervisor') {
    documentosSubItems.push(
      { icon: <FileSpreadsheet />, label: "Exportar Excel", href: "/exportar" }
    );
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-none bg-sidebar shadow-xl font-inter transition-all duration-300"
    >
      {/* LOGO SECTION CON LOGO REAL */}
      <SidebarHeader className="p-0"> {/* Quitamos p-4 para que el logo ocupe el ancho en colapsado */}
        <div className={`flex items-center gap-3 transition-all duration-300 ${isCollapsed ? 'justify-center py-4' : 'p-4'}`}>

          {isCollapsed ? (
            /* --- MODO COLAPSADO: Solo la 'M' isométrica --- */
            <div className="animate-in fade-in duration-300">
              <img
                src="/images/logo-icono.png" // <- Ajusta la ruta a tu imagen del icono solo (image_7.png)
                alt="Majo Icono"
                className="h-8 w-10 shrink-0" // Mismo tamaño que la 'M' original
              />
            </div>
          ) : (
            /* --- MODO EXPANDIDO: Logo completo (image_8.png) --- */
            <div className="flex flex-col flex-1 overflow-hidden animate-in fade-in duration-300 items-center">
              <img
                src="/images/logo-completo.png" // <- Ajusta la ruta a tu logo completo (image_8.png)
                alt="Majo Covisian Group Logo"
                className="h-auto w-full max-w-[150px]" // Se ajusta al ancho del sidebar abierto
              />

              {/* Opcional: Si el logo ya tiene el texto claro, puedes quitar el span antiguo. 
            Si el logo es solo el isotipo y el texto es azul, mantén el span pero ajústalo: */}
              {/* <span className="text-[11px] font-black leading-tight text-[#0061bd] tracking-tighter truncate mt-1">
          MAJO COVISIAN GROUP
        </span> */}
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarSeparator className="opacity-50" />

      <SidebarContent className="px-2">
        {/* PERFIL */}
        <div className={`flex flex-col items-center gap-3 px-2 py-6 transition-all ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="items-center flex gap-3 px-2">
            <Avatar className="h-10 w-10 border-2 border-white shadow-sm shrink-0">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback className="bg-slate-200">KD</AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden animate-in slide-in-from-left-2 duration-300">
                <span className="text-[13px] font-black text-gray-800 leading-none truncate">Keneth David</span>
                <span className="text-[10px] font-bold text-[#454546] mt-1  tracking-wider">
                  {userRole === 'admin' ? 'Administrador' : userRole === 'supervisor' ? 'Supervisor' : 'Empleado'}
                </span>
              </div>
            )}
          </div>
        </div>

        <SidebarSeparator className="opacity-50" />

        <div className="flex flex-col gap-1 mt-2">
          <NavCollapsible
            label="PRINCIPAL"
            icon={<LayoutDashboard />}
            isCollapsed={isCollapsed}
            isOpen={openSection === "PRINCIPAL"}
            onOpenChange={() => handleOpenChange("PRINCIPAL")}
            subItems={[
              { icon: <LayoutDashboard />, label: "Menu Principal", href: "/menu_principal" },
              { icon: <Calendar />, label: "Reporte Diario", href: "/reporte_diario" },
              { icon: <TrendingUp />, label: "Estadísticos", href: "/estadisticas" },
              { icon: <Trophy />, label: "Ranking", href: "/ranking" },
              { icon: <Clock />, label: "Timeline", href: "/timeline" },
            ]}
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
              { icon: <MessageSquare />, label: "ChatCovisians", href: "/chat" },
            ]}
          />
        </div>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="p-4 mt-auto">
        <div className="space-y-2">
          {!isCollapsed && (
            <span className="px-2 text-[10px] font-semibold tracking-[0.15em] text-slate-500 uppercase font-inter">
              CUENTA
            </span>
          )}

          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton
                className={`flex h-9 w-full items-center text-slate-950 hover:bg-gray-100 rounded-lg transition-all ${isCollapsed ? '!justify-center !p-0' : 'gap-3 px-3'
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
                className={`flex h-9 w-full items-center text-slate-950 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all ${isCollapsed ? '!justify-center !p-0' : 'gap-3 px-3'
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
          <DropdownMenuContent side="right" align="start" sideOffset={12} className="min-w-56 shadow-xl p-1">
            <DropdownMenuLabel className="font-semibold text-[10px] text-slate-500 uppercase px-3 py-2 tracking-widest">{label}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {subItems.map((item, index) => (
              <DropdownMenuItem
                key={index}
                asChild
                className="focus:!bg-[#0061bd] focus:!text-white rounded-lg transition-colors cursor-pointer group"
              >
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2 text-[10px] font-bold uppercase font-inter w-full outline-none"
                >
                  {item.icon && (
                    <span className="shrink-0 transition-all duration-200 
                         text-slate-500 
                         group-focus:brightness-[100] group-focus:contrast-[100]">
                      {React.cloneElement(item.icon as React.ReactElement<any>, {
                        size: 15
                      })}
                    </span>
                  )}

                  <span className="text-slate-900 transition-colors group-focus:!text-white">
                    {item.label}
                  </span>
                </Link>
              </DropdownMenuItem>
            ))}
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
                    : "text-slate-700 hover:bg-[#0061bd] hover:text-white"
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
              <div className="ml-7 mt-1 border-l-2 border-gray-100 pl-4 space-y-1">
                {subItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.href}
                    className="flex items-center gap-3 py-2 text-[10px] font-bold text-slate-950 hover:text-[#0061bd] transition-colors"
                  >
                    {item.icon && React.cloneElement(item.icon as React.ReactElement<any>, { size: 15 })}
                    <span className="capitalize">{item.label.toLowerCase()}</span>
                  </Link>
                ))}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      )}
    </SidebarMenuItem>
  );
}