import * as React from "react";
import { Bell, FileText, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ChatContact } from "@/types/chat.types";

interface Props {
  contact: ChatContact | null;
  onOpenProfile: () => void;
  onOpenFiles: () => void;
  onToggleNotifications: () => void;
  notificationsMuted: boolean;
  canManageAdminPermission?: boolean;
  onToggleAdminPermission?: (contact: ChatContact) => void;
}

export function ChatDetails({ contact, onOpenProfile, onOpenFiles, onToggleNotifications, notificationsMuted, canManageAdminPermission = false, onToggleAdminPermission }: Props) {
  if (!contact) return null;

  return (
    <div className="hidden h-full w-[320px] shrink-0 flex-col overflow-hidden border-l border-slate-200 bg-white p-6 text-left xl:flex">
      <div className="mb-6 flex shrink-0 items-center justify-between">
        <Button variant="outline" size="icon" title="Notificaciones" onClick={onToggleNotifications} className="h-9 w-9 rounded-full border-slate-200 text-slate-400 shadow-sm">
          <Bell className="h-4 w-4" />
        </Button>
        <span className="text-right text-[10px] font-black uppercase leading-none text-slate-900">Detalles del<br />canal</span>
        <Button variant="outline" size="icon" title="Archivos compartidos" onClick={onOpenFiles} className="h-9 w-9 rounded-full border-slate-200 text-slate-400 shadow-sm">
          <FileText className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="mb-6 flex flex-col items-center text-center">
          <Avatar className="mb-4 h-28 w-28 border-[5px] border-slate-50 shadow-xl">
            {contact.avatar ? <AvatarImage src={contact.avatar} className="object-cover" /> : null}
            <AvatarFallback className="bg-[#004a99] text-2xl font-black text-white">
              {contact.tipo === "equipo" ? <UsersRound className="h-10 w-10" /> : contact.nombre.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h3 className="text-xl font-black uppercase leading-none tracking-tight text-slate-900">{contact.nombre}</h3>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Badge className="rounded-full bg-[#004a99]/10 px-3 py-1 text-[10px] font-black uppercase text-[#004a99] hover:bg-[#004a99]/10">
              {contact.tipo}
            </Badge>
            <Badge className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${contact.online ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50" : "bg-slate-100 text-slate-500 hover:bg-slate-100"}`}>
              {contact.online ? "Activo" : "Desconectado"}
            </Badge>
          </div>
        </div>

        <div className="mb-6 space-y-3">
          <Info icon={<UserRound className="h-4 w-4" />} label="Cargo" value={contact.cargo ?? "Canal"} />
          <Info icon={<UsersRound className="h-4 w-4" />} label="Equipo" value={contact.equipo ?? "Administración"} />
          <Info icon={<FileText className="h-4 w-4" />} label="Correo" value={contact.email ?? `${contact.id}@majo.pe`} />
          {contact.tipo === "empleado" && (
            <Info
              icon={<ShieldCheck className="h-4 w-4" />}
              label="Permiso admin"
              value={contact.puedeHablarConAdmin ? `Autorizado por ${contact.permisoAdminOtorgadoPor}` : "Sin permiso directo al admin"}
            />
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Acciones disponibles</p>
          <div className="mt-3 grid gap-2">
            <Button variant="outline" onClick={onOpenProfile} className="justify-start rounded-2xl bg-white text-xs font-black uppercase">
              <UserRound className="mr-2 h-4 w-4" />
              Ver perfil
            </Button>
            <Button variant="outline" onClick={onOpenFiles} className="justify-start rounded-2xl bg-white text-xs font-black uppercase">
              <FileText className="mr-2 h-4 w-4" />
              Archivos compartidos
            </Button>
            <Button variant="outline" onClick={onToggleNotifications} className="justify-start rounded-2xl bg-white text-xs font-black uppercase">
              <Bell className="mr-2 h-4 w-4" />
              {notificationsMuted ? "Activar notificaciones" : "Silenciar notificaciones"}
            </Button>
            {canManageAdminPermission && contact.tipo === "empleado" && (
              <Button variant="outline" onClick={() => onToggleAdminPermission?.(contact)} className="justify-start rounded-2xl bg-white text-xs font-black uppercase">
                <ShieldCheck className="mr-2 h-4 w-4" />
                {contact.puedeHablarConAdmin ? "Quitar acceso admin" : "Permitir hablar con admin"}
              </Button>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3">
      <div className="text-[#004a99]">{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
        <p className="truncate text-xs font-black text-slate-700">{value}</p>
      </div>
    </div>
  );
}
