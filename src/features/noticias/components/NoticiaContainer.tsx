"use client";
import * as React from "react";
import { Calendar as CalendarIcon, ListFilter, Plus, X, Newspaper, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNoticias } from "../hooks/useNoticias";
import { useSpainHolidays } from "../hooks/useSpainHolidays";
import { useEmployeesBirthdays } from "../hooks/useEmployeesBirthdays";
import { useClock } from "@/hooks/use-clock";
import { AnuncioCarrusel } from "./AnuncioCarrusel";
import { PanelCumpleanos } from "./PanelCumpleanos";
import { BirthdayConfetti } from "./BirthdayConfetti";
import { PanelFeriados } from "./PanelFeriados";
import { SeccionChistes } from "./SeccionChistes";
import { ModalCrearAnuncio } from "./ModalCrearAnuncio";
import { GestionAnunciosModal } from "./GestionAnunciosModal";
import { GestionChistesModal } from "./GestionChistesModal";
import { ChistesPendientesModal } from "./ChistesPendientesModal";
import { AdminNoticiasModal } from "./NoticiaModals";
import { SolicitudesChistesModal } from "./SolicitudesChistesModal";
import { EliminarChisteModal } from "./EliminarChisteModal";
import type { Noticia, ImportanciaNoticia, Chiste } from "@/types/noticia.types";
import { useClientRole } from "@/features/layout/hooks/useClientRole";

export function NoticiaContainer() {
  const {
    noticias,
    jokes,
    pendingJokes,
    isLoading: loadingNoticias,
    handlePostJoke,
    approveJoke,
    rejectJoke,
    addNoticia,
    updateNoticia,
    handleDeleteNoticia,
    handleDeleteJoke,
  } = useNoticias();

  const {
    todayHoliday,
    nextHoliday,
    isLoading: loadingHolidays,
    formatHolidayDate,
  } = useSpainHolidays();

  const {
    yearBirthdays,
    isLoading: loadingCumpleanos,
  } = useEmployeesBirthdays();

  const { formattedTime, formattedDate } = useClock();
  const userRole = useClientRole();
  const isAdmin = userRole === "admin";

  // Estados de modales
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [showGestionModal, setShowGestionModal] = React.useState(false);
  const [showGestionChistesModal, setShowGestionChistesModal] = React.useState(false);
  const [showPendientesModal, setShowPendientesModal] = React.useState(false);
  const [editingNews, setEditingNews] = React.useState<Noticia | null>(null);
  const [selectedAnuncio, setSelectedAnuncio] = React.useState<Noticia | null>(null);
  const [showFullImage, setShowFullImage] = React.useState(false);
  const [showSolicitudesModal, setShowSolicitudesModal] = React.useState(false);
  const [showBirthdaysModal, setShowBirthdaysModal] = React.useState(false);
  const [chisteToDelete, setChisteToDelete] = React.useState<Chiste | null>(null);

  const onRequestDeleteJoke = (id: number) => {
    const target =
      jokes.find((j) => j.id === id) ||
      pendingJokes.find((j) => j.id === id) ||
      ({ id, text: "", author: "", ago: "", estado: "aprobado" } as Chiste);
    setChisteToDelete(target);
  };


  const handleCreateAnuncio = async (data: {
    titulo: string;
    descripcion: string;
    importancia: ImportanciaNoticia;
    fechaVencimiento: string;
    imageUrl?: string;
  }) => {
    try {
      await addNoticia({
        titulo: data.titulo,
        descripcion: data.descripcion,
        importancia: data.importancia,
        fechaVencimiento: data.fechaVencimiento,
        imageUrl: data.imageUrl,
        posicion: 1,
      } as any);
      setShowCreateModal(false);
    } catch (err: any) {
      alert(`Error al crear anuncio: ${err?.message || "No se pudo conectar con el servidor"}`);
    }
  };

  const handleEditClick = (noticia: Noticia) => {
    setEditingNews(noticia);
    setShowGestionModal(false);
  };

  const handleCloseEdit = () => {
    setEditingNews(null);
    setShowGestionModal(true);
  };

  if (loadingNoticias || loadingHolidays || loadingCumpleanos) {
    return (
      <div className="w-full space-y-6 p-4 md:p-8">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="flex gap-6">
          <Skeleton className="flex-1 h-[420px] rounded-3xl" />
          <Skeleton className="w-[340px] h-[420px] rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-auto w-full animate-in fade-in space-y-6 bg-transparent p-4 font-inter duration-500 md:p-8">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Newspaper size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd] dark:text-blue-300">
              Red Social Corporativa
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl dark:text-white">
              Noticias
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-300">
              Covisian Social Network
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isAdmin && (
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setShowGestionModal(true)}
                variant="outline"
                className="rounded-md font-black uppercase"
              >
                <ListFilter size={16} />
                Gestionar Anuncios
              </Button>
              <Button
                onClick={() => setShowCreateModal(true)}
                className="rounded-md bg-[#004a99] font-black uppercase text-white hover:bg-[#0061bd]"
              >
                <Plus size={16} />
                Crear Anuncio
              </Button>
            </div>
          )}
          <div className="text-right">
            <p
              suppressHydrationWarning
              className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl dark:text-white"
            >
              {formattedTime}
            </p>
            <p
              suppressHydrationWarning
              className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300"
            >
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* SECCIÓN PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <AnuncioCarrusel
          anuncios={noticias}
          isLoading={loadingNoticias}
          onViewDetails={(anuncio: Noticia) => setSelectedAnuncio(anuncio)}
        />
        <PanelCumpleanos
          birthdays={yearBirthdays}
          isLoading={loadingCumpleanos}
          onViewAll={() => setShowBirthdaysModal(true)}
        />
      </div>

      {/* SECCIÓN INFERIOR */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <SeccionChistes
          jokes={jokes}
          pendingJokes={pendingJokes}
          onPostJoke={(text: string) => handlePostJoke(text)}
          onApproveJoke={approveJoke}
          onRejectJoke={rejectJoke}
          onDeleteJoke={isAdmin ? onRequestDeleteJoke : undefined}
          onOpenGestion={() => setShowGestionChistesModal(true)}
          onOpenSolicitudes={() => setShowSolicitudesModal(true)}
          userRole={userRole ?? "empleado"}
        />
        <PanelFeriados
          todayHoliday={todayHoliday}
          nextHoliday={nextHoliday}
          isLoading={loadingHolidays}
          formattedDate={formattedDate}
        />
      </div>

      {/* MODALES */}
      {showCreateModal && (
        <ModalCrearAnuncio
          open={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateAnuncio}
        />
      )}

      {showGestionModal && (
        <GestionAnunciosModal
          open={showGestionModal}
          onClose={() => setShowGestionModal(false)}
          noticias={noticias}
          onEdit={handleEditClick}
          onDelete={handleDeleteNoticia}
          onViewDetails={(anuncio: Noticia) => setSelectedAnuncio(anuncio)}
          isAdmin={isAdmin}
        />
      )}

      {editingNews && (
        <AdminNoticiasModal
          onClose={handleCloseEdit}
          noticia={editingNews}
          onSave={async (noticiaData) => {
            await updateNoticia(noticiaData as Noticia);
            setEditingNews(null);
            setShowGestionModal(true);
          }}
          fallbackImage=""
        />
      )}

      {/* Modal Gestión de Chistes */}
      <GestionChistesModal
        open={showGestionChistesModal}
        onClose={() => setShowGestionChistesModal(false)}
        chistes={jokes}
        onDelete={onRequestDeleteJoke}
      />

      {/* Modal Eliminar Chiste */}
      <EliminarChisteModal
        isOpen={Boolean(chisteToDelete)}
        onClose={() => setChisteToDelete(null)}
        chiste={chisteToDelete}
        onConfirm={async () => {
          if (chisteToDelete) {
            await handleDeleteJoke(chisteToDelete.id);
            setChisteToDelete(null);
          }
        }}
      />

      {/* Modal Chistes Pendientes */}
      <ChistesPendientesModal
        open={showPendientesModal}
        onClose={() => setShowPendientesModal(false)}
        chistes={pendingJokes}
        onApprove={approveJoke}
        onReject={rejectJoke}
      />

      <SolicitudesChistesModal
        open={showSolicitudesModal}
        onClose={() => setShowSolicitudesModal(false)}
        chistes={pendingJokes}
        onApprove={approveJoke}
        onReject={rejectJoke}
      />

      {/* Modal Detalle de Anuncio */}
      {selectedAnuncio && !showFullImage && (
        <div
          onClick={() => {
            setSelectedAnuncio(null);
            setShowFullImage(false);
          }}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl lg:max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden"
          >
            <button
              onClick={() => {
                setSelectedAnuncio(null);
                setShowFullImage(false);
              }}
              className="absolute top-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black transition-all"
            >
              <X size={20} />
            </button>

            {selectedAnuncio.imageUrl && (
              <div className="relative h-64 w-full overflow-hidden bg-slate-900">
                <img
                  src={selectedAnuncio.imageUrl}
                  alt={selectedAnuncio.titulo}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFullImage(true);
                  }}
                  className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-[#004a99] transition-all border border-white/20"
                >
                  <ZoomIn size={16} />
                  Ver imagen completa
                </button>
              </div>
            )}

            <div className="p-6">
              <h2 className="text-2xl font-black uppercase text-slate-900 dark:text-white mb-3">
                {selectedAnuncio.titulo}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 whitespace-pre-line">
                {selectedAnuncio.descripcion}
              </p>
              {selectedAnuncio.fechaVencimiento && (
                <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 mb-4">
                  <CalendarIcon size={14} />
                  Vence: {new Date(selectedAnuncio.fechaVencimiento).toLocaleDateString("es-ES")}
                </div>
              )}
              <Button
                onClick={() => {
                  setSelectedAnuncio(null);
                  setShowFullImage(false);
                }}
                className="w-full bg-[#004a99] hover:bg-[#003875] text-white font-black uppercase text-xs rounded-xl h-11"
              >
                Entendido / Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Imagen Completa */}
      {showFullImage && selectedAnuncio?.imageUrl && (
        <div
          onClick={() => setShowFullImage(false)}
          className="fixed inset-0 z-[400] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md animate-in fade-in duration-200 cursor-zoom-out"
        >
          <button
            onClick={() => setShowFullImage(false)}
            className="absolute top-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md hover:bg-white/20 transition-all"
          >
            <X size={24} />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[90vh] flex flex-col items-center"
          >
            <img
              src={selectedAnuncio.imageUrl}
              alt={selectedAnuncio.titulo}
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10"
              style={{ width: "auto", height: "auto" }}
            />
            <div className="mt-4 text-center text-white">
              <h3 className="text-lg font-black uppercase mb-1">
                {selectedAnuncio.titulo}
              </h3>
              <p className="text-xs text-slate-400">
                Haz clic fuera de la imagen o en la X para cerrar
              </p>
            </div>
          </div>
        </div>
      )}

      {showBirthdaysModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-[40px] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col text-left border border-slate-200 dark:border-slate-800 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-2xl animate-bounce">🎂</span>
                <h2 className="text-2xl font-[1000] uppercase tracking-tight">Calendario de Cumpleaños</h2>
              </div>
              <button onClick={() => setShowBirthdaysModal(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-900/50 space-y-3 flex-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">
                Cumpleaños que faltan este año ({yearBirthdays.length})
              </p>
              {yearBirthdays.length === 0 && (
                <p className="py-8 text-center text-sm font-bold text-slate-400">
                  No quedan cumpleaños este año.
                </p>
              )}
              {[...yearBirthdays]
                .map((item: any) => {
                  const esHoy = item.diffDays === 0;

                  // ✅ Fila especial para cumpleaños de HOY: texto siempre blanco
                  // sobre un degradado sólido (no depende de dark:/light:), así
                  // el contraste queda garantizado en ambos modos sin excepciones.
                  if (esHoy) {
                    return (
                      <div
                        key={item.id}
                        className="relative overflow-visible bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 dark:from-pink-600 dark:via-rose-600 dark:to-amber-500 p-5 rounded-2xl flex items-center justify-between border-2 border-white/40 shadow-lg shadow-pink-500/30 dark:shadow-black/40"
                      >
                        <div className="pointer-events-none absolute inset-0 -translate-x-full shimmer-sweep bg-gradient-to-r from-transparent via-white/25 to-transparent rounded-2xl overflow-hidden" />
                        <BirthdayConfetti scale={1.3} emojiClassName="text-lg" />
                        <div className="relative z-10 flex items-center gap-3.5">
                          <div className="relative shrink-0">
                            <span className="absolute inset-0 rounded-full bg-white/50 animate-ping" />
                            {item.photo ? (
                              <img
                                src={item.photo}
                                alt={item.name}
                                className="relative h-14 w-14 rounded-full object-cover ring-4 ring-white/80"
                              />
                            ) : (
                              <div className="relative h-14 w-14 rounded-full bg-white/25 text-white ring-4 ring-white/80 flex items-center justify-center font-black text-base uppercase backdrop-blur-sm">
                                {item.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-black text-white uppercase leading-none drop-shadow-sm">
                              {item.name}
                            </p>
                            <p className="text-[10px] font-bold text-white/90 uppercase mt-1.5">
                              {item.area}
                            </p>
                          </div>
                        </div>
                        <span className="relative inline-flex items-center gap-1.5 bg-white/25 backdrop-blur-sm text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-2 rounded-full animate-bounce">
                          🎉 ¡Hoy!
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div key={item.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl flex items-center justify-between border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300">
                      <div className="flex items-center gap-3">
                        {item.photo ? (
                          <img src={item.photo} alt={item.name} className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 text-pink-600 dark:from-pink-950/40 dark:to-rose-950/40 dark:text-pink-400 flex items-center justify-center font-black text-sm uppercase">
                            {item.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-black text-slate-900 dark:text-white uppercase leading-none">{item.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">{item.area}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-pink-600 dark:text-pink-400 uppercase tracking-wider">{item.birthdayStr}</span>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">
                          {item.diffDays === 1 ? "Mañana ⏳" : `En ${item.diffDays} días`}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}