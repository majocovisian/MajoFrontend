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
import { PanelFeriados } from "./PanelFeriados";
import { SeccionChistes } from "./SeccionChistes";
import { ModalCrearAnuncio } from "./ModalCrearAnuncio";
import { GestionAnunciosModal } from "./GestionAnunciosModal";
import { GestionChistesModal } from "./GestionChistesModal";
import { ChistesPendientesModal } from "./ChistesPendientesModal";
import { AdminNoticiasModal } from "./NoticiaModals";
import type { Noticia, ImportanciaNoticia } from "@/types/noticia.types";
import { useClientRole } from "@/features/layout/hooks/useClientRole";
import { SolicitudesChistesModal } from "./SolicitudesChistesModal";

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
    birthdaysList,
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
      <div className="px-6 pt-6 w-full max-w-[1600px] mx-auto space-y-6">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="flex gap-6">
          <Skeleton className="flex-1 h-[420px] rounded-3xl" />
          <Skeleton className="w-[340px] h-[420px] rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-6 w-full max-w-[1600px] mx-auto space-y-6 font-sans pb-10">
      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#004a99] to-[#0061bd] text-white shadow-lg md:flex">
            <Newspaper size={26} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#0061bd]">
              Red Social Corporativa
            </p>
            <h1 className="mt-0.5 text-3xl font-black uppercase leading-none tracking-tight text-slate-900 dark:text-white">
              Noticias
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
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
                className="h-10 rounded-xl border-slate-300 text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <ListFilter size={15} className="mr-2" />
                Gestionar Anuncios
              </Button>
              <Button
                onClick={() => setShowCreateModal(true)}
                className="h-10 rounded-xl bg-[#004a99] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#003875]"
              >
                <Plus size={15} className="mr-2" />
                Crear Anuncio
              </Button>
            </div>
          )}
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-slate-800">
            <CalendarIcon size={18} className="text-[#004a99] dark:text-blue-300" />
            <div className="text-right">
              <p className="text-xl font-black leading-none tabular-nums text-slate-900 dark:text-white">
                {formattedTime}
              </p>
              <p className="mt-0.5 text-[10px] font-bold capitalize text-slate-500 dark:text-slate-400">
                {formattedDate}
              </p>
            </div>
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
          birthdays={birthdaysList}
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
          onDeleteJoke={isAdmin ? handleDeleteJoke : undefined}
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
        onDelete={handleDeleteJoke}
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
            <div className="p-6 overflow-y-auto bg-slate-50 dark:bg-slate-900/50 space-y-3 flex-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">
                Todos los cumpleaños del equipo ({birthdaysList.length})
              </p>
              {birthdaysList.map((item: any) => (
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
                      {item.diffDays === 0 ? "¡Es hoy! 🎉" : item.diffDays === 1 ? "Mañana ⏳" : `En ${item.diffDays} días`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}