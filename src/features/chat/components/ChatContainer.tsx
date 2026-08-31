"use client";
import * as React from "react";
import {
  Bell,
  FileText,
  MessagesSquare,
  MoreVertical,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChat } from "../hooks/useChat";
import { ChatList } from "./ChatList";
import { ChatInput } from "./ChatInput";
import { ChatMessageItem } from "./ChatMessage";
import { ChatDetails } from "./ChatDetails";
import { NuevaConversacionModal } from "./NuevaConversacionModal";
import type { ChatMessage, TipoChat } from "@/types/chat.types";

interface Props {
  rol: TipoChat;
}

export function ChatContainer({ rol }: Props) {
  const [mensaje, setMensaje] = React.useState("");
  const {
    contacts,
    directory,
    activeChat,
    setActiveChat,
    startConversationWith,
    messages,
    busqueda,
    setBusqueda,
    sendMessage,
    anularMessage,
    fijarMessage,
    deleteMessage,
    clearConversation,
    toggleAdminPermission,
    editandoId,
    setEditandoId,
    scrollRef,
    muted,
    setMuted,
  } = useChat(rol);

  const [messageToDelete, setMessageToDelete] =
    React.useState<ChatMessage | null>(null);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const [isFilesOpen, setIsFilesOpen] = React.useState(false);
  const [isClearOpen, setIsClearOpen] = React.useState(false);
  const [isNuevaOpen, setIsNuevaOpen] = React.useState(false);

  const sharedAttachments = React.useMemo(
    () => messages.flatMap((m) => m.adjuntos ?? []),
    [messages],
  );

  const handleEnviar = (e: React.FormEvent, archivos: File[] = []) => {
    e.preventDefault();
    if (!mensaje.trim() && archivos.length === 0) return;
    void sendMessage(mensaje, archivos);
    setMensaje("");
  };

  const titleSidebar =
    rol === "admin"
      ? "Directorio"
      : rol === "supervisor"
        ? "Equipo y supervisión"
        : "Mi equipo";

  return (
    <div className="inset-0 flex h-full w-full overflow-hidden bg-slate-50 font-inter">
      <ChatList
        contacts={contacts}
        activeChat={activeChat}
        setActiveChat={(c) => setActiveChat(c)}
        busqueda={busqueda}
        setBusqueda={setBusqueda}
        title={titleSidebar}
        onNuevaConversacion={() => setIsNuevaOpen(true)}
      />

      <div className="flex h-full flex-1 flex-col overflow-hidden bg-slate-50">
        {activeChat ? (
          <>
            <div className="z-10 flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-8 py-5 text-left shadow-sm">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12 border-2 border-slate-50 shadow-md">
                  {activeChat.avatar ? (
                    <AvatarImage src={activeChat.avatar} />
                  ) : null}
                  <AvatarFallback>{activeChat.nombre[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-black uppercase leading-tight tracking-tight text-slate-900">
                    {activeChat.nombre}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase text-slate-400">
                    <div
                      className={`h-2 w-2 rounded-full ${activeChat.online ? "bg-green-500 animate-pulse" : "bg-slate-300"}`}
                    />
                    {activeChat.online ? "En línea" : "Desconectado"}
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-500">
                      {activeChat.tipo}
                    </span>
                    {activeChat.equipo && <span>{activeChat.equipo}</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  title="Ver perfil"
                  onClick={() => setIsProfileOpen(true)}
                  className="rounded-full border-slate-200 text-slate-500 hover:text-[#004a99]"
                >
                  <UserRound className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  title="Archivos compartidos"
                  onClick={() => setIsFilesOpen(true)}
                  className="rounded-full border-slate-200 text-slate-500 hover:text-[#004a99]"
                >
                  <FileText className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  title={
                    muted
                      ? "Activar notificaciones"
                      : "Silenciar notificaciones"
                  }
                  onClick={() => setMuted((prev) => !prev)}
                  className={`rounded-full border-slate-200 hover:text-amber-500 ${muted ? "bg-amber-50 text-amber-600" : "text-slate-500"}`}
                >
                  <Bell className="h-4 w-4" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Más opciones"
                      className="text-slate-400"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="rounded-2xl text-xs font-bold"
                  >
                    <DropdownMenuItem
                      onClick={() => setIsProfileOpen(true)}
                      className="gap-2"
                    >
                      <UserRound className="h-4 w-4" /> Ver perfil
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setIsFilesOpen(true)}
                      className="gap-2"
                    >
                      <FileText className="h-4 w-4" /> Archivos compartidos
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setIsClearOpen(true)}
                      className="gap-2 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" /> Borrar conversación
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <ScrollArea className="h-full px-8" ref={scrollRef}>
                <div className="max-w-4xl mx-auto py-8 space-y-6">
                  {messages.map((msg) => (
                    <ChatMessageItem
                      key={msg.id}
                      msg={msg}
                      onEdit={(m) => {
                        setEditandoId(m.id);
                        setMensaje(m.texto);
                      }}
                      onTogglePin={fijarMessage}
                      onDelete={setMessageToDelete}
                    />
                  ))}
                </div>
              </ScrollArea>
            </div>

            <ChatInput
              mensaje={mensaje}
              setMensaje={setMensaje}
              onEnviar={handleEnviar}
              editandoId={editandoId}
              cancelarEdicion={() => {
                setEditandoId(null);
                setMensaje("");
              }}
            />
          </>
        ) : (
          <div className="flex h-full flex-1 flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
            <div className="rounded-full border border-slate-200 bg-white p-6 shadow-sm">
              <MessagesSquare className="h-10 w-10 text-slate-300" />
            </div>
            <p className="text-lg font-black uppercase text-slate-400">
              Sin ninguna conversación
            </p>
            <p className="max-w-sm text-sm font-medium text-slate-400">
              Empieza una nueva conversación para chatear con tu equipo en
              tiempo real.
            </p>
            <Button
              onClick={() => setIsNuevaOpen(true)}
              className="rounded-full bg-[#004a99] px-6 text-xs font-black uppercase text-white hover:bg-[#0061bd]"
            >
              ＋ Nueva conversación
            </Button>
          </div>
        )}
      </div>

      <ChatDetails
        contact={activeChat}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenFiles={() => setIsFilesOpen(true)}
        onToggleNotifications={() => setMuted((prev) => !prev)}
        notificationsMuted={muted}
        canManageAdminPermission={rol === "supervisor"}
        onToggleAdminPermission={toggleAdminPermission}
      />

      <NuevaConversacionModal
        open={isNuevaOpen}
        onClose={() => setIsNuevaOpen(false)}
        directory={directory}
        onSelect={(c) => startConversationWith(c)}
      />

      <DeleteMessageDialog
        message={messageToDelete}
        onClose={() => setMessageToDelete(null)}
        onDeleteForMe={(id) => {
          deleteMessage(id);
          setMessageToDelete(null);
        }}
        onDeleteForAll={(id) => {
          anularMessage(id);
          setMessageToDelete(null);
        }}
      />

      <ConfirmDialog
        open={isClearOpen}
        title="Borrar conversación"
        description="Se limpiará el historial de este chat en esta sesión."
        confirmText="Borrar conversación"
        onClose={() => setIsClearOpen(false)}
        onConfirm={() => {
          clearConversation();
          setIsClearOpen(false);
        }}
      />

      <InfoDialog
        open={isProfileOpen}
        title="Perfil del contacto"
        onClose={() => setIsProfileOpen(false)}
      >
        {activeChat && (
          <div className="grid gap-3 text-sm">
            <InfoRow label="Nombre" value={activeChat.nombre} />
            <InfoRow label="Tipo" value={activeChat.tipo} />
            <InfoRow label="Cargo" value={activeChat.cargo ?? "Canal"} />
            <InfoRow
              label="Equipo"
              value={activeChat.equipo ?? "Administración"}
            />
            <InfoRow
              label="Correo"
              value={activeChat.email ?? `${activeChat.id}@majo.pe`}
            />
            <InfoRow
              label="Permiso admin"
              value={
                activeChat.puedeHablarConAdmin
                  ? `Autorizado por ${activeChat.permisoAdminOtorgadoPor}`
                  : "No aplica / sin permiso"
              }
            />
          </div>
        )}
      </InfoDialog>

      <InfoDialog
        open={isFilesOpen}
        title="Archivos compartidos"
        onClose={() => setIsFilesOpen(false)}
      >
        <div className="space-y-2">
          {sharedAttachments.length > 0 ? (
            sharedAttachments.map((a) => (
              <a
                key={a.id}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold text-slate-700"
              >
                <span className="truncate">{a.name}</span>
                <span className="shrink-0 text-slate-400">{a.size}</span>
              </a>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-bold text-slate-500">
              No hay archivos compartidos en esta conversación.
            </p>
          )}
        </div>
      </InfoDialog>
    </div>
  );
}

function DeleteMessageDialog({
  message,
  onClose,
  onDeleteForMe,
  onDeleteForAll,
}: {
  message: ChatMessage | null;
  onClose: () => void;
  onDeleteForMe: (id: number) => void;
  onDeleteForAll: (id: number) => void;
}) {
  return (
    <Dialog open={Boolean(message)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-black uppercase text-[#004a99]">
            Eliminar mensaje
          </DialogTitle>
          <DialogDescription>
            Elige si quieres quitarlo solo de tu vista o anularlo para todos.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            variant="outline"
            className="rounded-full font-bold"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-full font-black"
              onClick={() => message && onDeleteForMe(message.id)}
            >
              Para mí
            </Button>
            <Button
              className="rounded-full bg-red-600 font-black text-white hover:bg-red-700"
              onClick={() => message && onDeleteForAll(message.id)}
            >
              Para todos
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDialog({
  open,
  title,
  description,
  confirmText,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-black uppercase text-[#004a99]">
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            className="rounded-full font-bold"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            className="rounded-full bg-red-600 font-black text-white hover:bg-red-700"
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InfoDialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-black uppercase text-[#004a99]">
            {title}
          </DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
        {label}
      </p>
      <p className="mt-1 font-black text-slate-800">{value}</p>
    </div>
  );
}
