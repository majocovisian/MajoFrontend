"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronRight,
  Calendar as CalendarIcon,
  FileText,
  HelpCircle,
  Plus,
  X,
  Gift,
  Sparkles,
  Newspaper,
  ListFilter,
  CheckCircle2,
  PartyPopper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNoticias } from "../hooks/useNoticias";
import { useSpainHolidays } from "../hooks/useSpainHolidays";
import { useEmployeesBirthdays } from "../hooks/useEmployeesBirthdays"; // 👈 Hook importado
import { useClock } from "@/hooks/use-clock";
import { NoticiaBanner } from "./NoticiaBanner";
import { CarruselEmpleados } from "./CarruselEmpleados";
import { NoticiaJokes } from "./NoticiaJokes";
import { RuletaNoticias } from "./RuletaNoticias";
import {
  BasesModal,
  AdminNoticiasModal,
} from "./NoticiaModals";
import type { Noticia } from "@/types/noticia.types";
import { useClientRole } from "@/features/layout/hooks/useClientRole";
import { GestionAnunciosModal } from "./GestionAnunciosModal";

export function NoticiaContainer() {
  const {
    banner,
    noticias,
    jokes,
    pendingJokes,
    categorias,
    isLoading: loadingNoticias,
    handlePostJoke,
    approveJoke,
    rejectJoke,
    addNoticia,
    updateNoticia,
    handleDeleteNoticia,
    setBanner,
  } = useNoticias();

  // Feriados de España
  const {
    todayHoliday,
    nextHoliday,
    isLoading: loadingHolidays,
    formatHolidayDate,
  } = useSpainHolidays();

  // Hook de Cumpleaños
  const {
    birthdaysList,
    upcomingBirthdays,
    isLoading: loadingCumpleanos,
  } = useEmployeesBirthdays();

  const { formattedTime, formattedDate } = useClock();

  // Estados de Modales
  const [showBases, setShowBases] = React.useState(false);
  const [showCreate, setShowCreate] = React.useState(false);
  const [showBirthdays, setShowBirthdays] = React.useState(false);
  const [openGestionModal, setOpenGestionModal] = React.useState(false);
  const [editingNews, setEditingNews] = React.useState<Noticia | null>(null);
  const [selectedFlyer, setSelectedFlyer] = React.useState<Noticia | null>(null);

  const userRole = useClientRole();
  const isAdmin = userRole === "admin";

  const handleCloseFlyer = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedFlyer(null);
  };

  if (loadingNoticias) {
    return (
      <div className="px-4 pt-5 w-full max-w-[1700px] mx-auto space-y-6">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="flex gap-6">
          <Skeleton className="flex-1 h-[400px] rounded-[40px]" />
          <Skeleton className="w-[360px] h-[400px] rounded-[32px]" />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-[35px]" />
          <Skeleton className="h-64 rounded-[35px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 w-full max-w-[1700px] mx-auto space-y-6 animate-in fade-in duration-700 font-inter pb-10">
      {/* ── HEADER ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white px-5 py-4 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-4 text-left">
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#004a99] text-white shadow-sm md:flex">
            <Newspaper size={22} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#0061bd]">
              Red social corporativa
            </p>
            <h1 className="mt-1 truncate text-2xl font-black uppercase leading-none text-[#004a99] md:text-3xl">
              Noticias
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Covisian Social Network
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setOpenGestionModal(true)}
                className="bg-[#004a99] hover:bg-[#003875] text-white font-bold rounded-xl text-xs uppercase px-4 py-2 flex items-center gap-2"
              >
                <ListFilter size={16} /> Gestionar Anuncios
              </Button>

              <button
                onClick={() => setShowCreate(true)}
                title="Crear nueva anuncio"
                className="flex items-center gap-1 rounded-md bg-[#004a99] px-6 py-2 text-[10px] font-black uppercase text-white transition-all hover:bg-[#0061bd]"
              >
                <Plus size={12} /> Crear anuncio
              </button>
            </div>
          )}

          <div className="text-right">
            <p className="text-2xl font-black leading-none text-[#004a99] tabular-nums md:text-3xl">
              {formattedTime}
            </p>
            <p className="mt-1 text-[11px] font-bold capitalize text-slate-500 dark:text-slate-300">
              {formattedDate}
            </p>
          </div>
        </div>
      </header>

      {/* ── SECCIÓN PRINCIPAL ── */}
      <div className="flex flex-col lg:flex-row gap-6">
        {noticias && (
          <NoticiaBanner
            noticias={noticias}
            onVerBases={(noticia) => setSelectedFlyer(noticia)}
          />
        )}

        {/* WIDGET CUMPLEAÑOS */}
        <div className="w-full lg:w-[360px] shrink-0 text-left">
          <div className="bg-white dark:bg-[#151c2c] rounded-[32px] p-7 border border-slate-200 dark:border-[#243049] shadow-xl h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white p-4 rounded-2xl shadow-md">
                <div className="p-1.5 bg-white/20 rounded-lg text-white">
                  <Gift size={20} className="animate-bounce" />
                </div>
                <div>
                  <h4 className="text-[12px] font-black uppercase tracking-widest leading-none">
                    Cumpleaños
                  </h4>
                  <p className="text-[9px] font-bold uppercase text-rose-100 mt-1">
                    Próximas celebraciones
                  </p>
                </div>
                <Sparkles size={16} className="ml-auto animate-pulse text-yellow-300" />
              </div>

              <div className="space-y-4">
                {loadingCumpleanos ? (
                  <div className="space-y-3">
                    <Skeleton className="h-14 w-full rounded-2xl" />
                    <Skeleton className="h-14 w-full rounded-2xl" />
                    <Skeleton className="h-14 w-full rounded-2xl" />
                  </div>
                ) : upcomingBirthdays.length > 0 ? (
                  upcomingBirthdays.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 bg-slate-50/70 dark:bg-[#0b0f19]/50 p-3.5 rounded-2xl border border-slate-100 dark:border-[#243049]/50 hover:scale-[1.02] transition-transform duration-300"
                    >
                      {item.photo ? (
                        <img
                          src={item.photo}
                          alt={item.name}
                          className="h-11 w-11 rounded-full object-cover shadow-sm"
                        />
                      ) : (
                        <div
                          className={`h-11 w-11 rounded-full flex items-center justify-center font-black text-sm uppercase shadow-sm ${
                            item.diffDays === 0
                              ? "bg-gradient-to-tr from-pink-500 to-rose-500 text-white animate-pulse"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {item.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-black text-slate-900 dark:text-white uppercase truncate">
                          {item.name}
                        </p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase truncate">
                          {item.area}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-black text-pink-600 dark:text-pink-400 block">
                          {item.birthdayStr}
                        </span>
                        <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">
                          {item.diffDays === 0
                            ? "¡Hoy! 🎉"
                            : item.diffDays === 1
                              ? "Mañana"
                              : `En ${item.diffDays} días`}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-center font-bold text-slate-400 py-4">
                    No hay cumpleaños registrados
                  </p>
                )}
              </div>
            </div>

            <Button
              onClick={() => setShowBirthdays(true)}
              variant="ghost"
              className="w-full mt-6 text-pink-600 dark:text-pink-400 font-black text-[11px] uppercase border-t border-slate-100 dark:border-[#243049] pt-4 hover:bg-pink-50 dark:hover:bg-pink-950/20 transition-all rounded-xl"
            >
              Ver cumpleaños completos <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── NOTICIAS Y FERIADOS ── */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-4">
          <CarruselEmpleados
            noticias={noticias}
            isAdmin={isAdmin}
            onEdit={setEditingNews}
            onDelete={handleDeleteNoticia}
            onViewRequirements={(noticia) => setSelectedFlyer(noticia)}
            onViewDetails={(noticia) => setSelectedFlyer(noticia)}
          />

          <div className="flex justify-center pt-2">
            <Button
              onClick={() => {
                const section = document.getElementById("gestion-anuncios");
                section?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-[#004a99] text-white px-8 py-3 rounded-2xl font-black uppercase text-xs hover:bg-[#0061bd] transition-all"
            >
              Ver todos los anuncios
            </Button>
          </div>
        </div>

        {/* WIDGET FERIADOS ESPAÑA */}
        <div className="w-full lg:w-[360px] flex flex-col gap-4 text-center">
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 border border-slate-200 dark:border-slate-800 shadow-lg flex-1 flex flex-col justify-center items-center">
            <div
              className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                todayHoliday
                  ? "bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400"
                  : "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400"
              }`}
            >
              {todayHoliday ? <PartyPopper size={24} /> : <CalendarIcon size={24} />}
            </div>

            <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase mb-1">
              Hoy en España
            </p>

            <p className="text-xs font-bold capitalize text-slate-500 dark:text-slate-400 mb-2">
              {formattedDate}
            </p>

            {loadingHolidays ? (
              <span className="text-xs font-bold text-slate-400 animate-pulse">
                Cargando datos...
              </span>
            ) : todayHoliday ? (
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase rounded-full">
                  ¡Día Festivo!
                </span>
                <h4 className="text-lg font-[1000] uppercase text-amber-600 dark:text-amber-400 leading-tight">
                  {todayHoliday.localName}
                </h4>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={16} />
                <h4 className="text-sm font-black uppercase">
                  Día Laboral Normal
                </h4>
              </div>
            )}
          </div>

          <div className="bg-slate-900 rounded-[28px] p-6 text-white shadow-xl text-left border border-slate-800 flex flex-col justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-wider">
              Próximo Feriado Laboral
            </p>

            {loadingHolidays ? (
              <span className="text-xs font-bold text-slate-500 animate-pulse">
                Cargando calendario...
              </span>
            ) : nextHoliday ? (
              <>
                <h4 className="text-lg font-black uppercase text-blue-400 leading-tight mb-2">
                  {nextHoliday.localName}
                </h4>
                <p className="text-xs font-bold capitalize text-slate-300">
                  {formatHolidayDate(nextHoliday.date)}
                </p>
              </>
            ) : (
              <p className="text-xs font-bold text-slate-400">
                No hay más feriados programados este año
              </p>
            )}
          </div>
        </div>
      </div>

      {/* RULETA DE NOTICIAS EXTERNAS */}
      <RuletaNoticias />

      {/* SECCIÓN HUMOR Y CHISTES */}
      <div className="flex flex-col lg:flex-row gap-6">
        <NoticiaJokes
          jokes={jokes}
          pendingJokes={pendingJokes}
          onPostJoke={(text) => handlePostJoke(text)}
          onApproveJoke={approveJoke}
          onRejectJoke={rejectJoke}
          
        />

        <div className="w-full lg:w-[360px] space-y-4 pt-4 lg:pt-10 text-slate-800 text-left">
          <Link
            href="/noticias/politicas"
            className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase"
          >
            <FileText size={24} className="text-[#0089bd] mr-4" /> POLÍTICAS INTERNAS
            <ChevronRight size={18} className="ml-auto text-slate-300" />
          </Link>
          <Link
            href="/noticias/ayuda"
            className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase"
          >
            <HelpCircle size={24} className="text-[#0089bd] mr-4" /> CENTRAL DE AYUDA IT
            <ChevronRight size={18} className="ml-auto text-slate-300" />
          </Link>
        </div>
      </div>

      {/* ── MODAL DE DETALLE / FLYER ── */}
      {selectedFlyer && (
        <div
          onClick={handleCloseFlyer}
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-md animate-in fade-in duration-200 pointer-events-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl lg:max-w-3xl overflow-hidden rounded-[36px] bg-white dark:bg-[#111827] shadow-2xl border border-slate-200 dark:border-slate-800 text-left my-auto pointer-events-auto"
          >
            <button
              onClick={handleCloseFlyer}
              type="button"
              className="absolute top-4 right-4 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black hover:scale-105 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-900">
              {selectedFlyer.imageUrl ? (
                <img
                  src={selectedFlyer.imageUrl}
                  alt={selectedFlyer.titulo}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#004a99] to-indigo-950 text-white font-black text-2xl">
                  COVISIAN ANUNCIO
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <div className="absolute bottom-6 left-8 right-8 space-y-3">
                <div className="flex gap-2.5">
                  <span
                    className="px-3 py-1 rounded-md text-white uppercase font-black text-[10px] tracking-wider shadow-md"
                    style={{ backgroundColor: selectedFlyer.color || "#004a99" }}
                  >
                    {selectedFlyer.tag || selectedFlyer.categoria || "Comunicado"}
                  </span>
                  {selectedFlyer.importancia && (
                    <span className="px-3 py-1 rounded-md bg-white/90 text-[10px] font-black uppercase text-slate-900 shadow-md">
                      {selectedFlyer.importancia}
                    </span>
                  )}
                </div>
                <h2 className="text-3xl sm:text-4xl font-[1000] uppercase text-white leading-tight drop-shadow-lg">
                  {selectedFlyer.titulo}
                </h2>
              </div>
            </div>

            <div className="p-8 space-y-6 max-h-[50vh] overflow-y-auto">
              {selectedFlyer.createdAt && (
                <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-wider">
                  <CalendarIcon size={16} className="text-[#004a99]" />
                  Publicado el: {selectedFlyer.createdAt.slice(0, 10)}
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#0061bd]">
                  Información Detallada
                </h3>
                <p className="text-base font-medium leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {selectedFlyer.descripcion}
                </p>
              </div>

              {selectedFlyer.requisitos && selectedFlyer.requisitos.length > 0 && (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 p-5 border border-slate-100 dark:border-slate-800 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Requisitos / Puntos Importantes:
                  </h4>
                  <ul className="space-y-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {selectedFlyer.requisitos.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-[#004a99] font-bold text-base">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4">
                <Button
                  onClick={handleCloseFlyer}
                  type="button"
                  className="w-full h-14 rounded-2xl font-black uppercase text-xs tracking-wider bg-[#004a99] hover:bg-[#003875] text-white shadow-xl shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
                >
                  Entendido / Cerrar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODALES ADICIONALES */}
      {showBases && banner && (
        <BasesModal banner={banner} onClose={() => setShowBases(false)} />
      )}

      {showCreate && banner && (
        <AdminNoticiasModal
          onClose={() => setShowCreate(false)}
          categorias={categorias}
          onSave={(noticiaData) =>
            addNoticia(
              noticiaData as Omit<Noticia, "id" | "tipo" | "activa" | "createdAt">
            )
          }
          fallbackImage={banner.image}
        />
      )}

      {editingNews && banner && (
        <AdminNoticiasModal
          onClose={() => setEditingNews(null)}
          categorias={categorias}
          noticia={editingNews}
          onSave={(noticiaData) => updateNoticia(noticiaData as Noticia)}
          fallbackImage={banner.image}
        />
      )}

      <GestionAnunciosModal
        open={openGestionModal}
        onClose={() => setOpenGestionModal(false)}
        noticias={noticias}
        onEdit={(noticia) => setEditingNews(noticia)}
        onDelete={(id) => handleDeleteNoticia(id)}
        onViewDetails={(noticia) => setSelectedFlyer(noticia)}
      />

      {/* MODAL CUMPLEAÑOS COMPLETOS */}
      {showBirthdays && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md">
          <div className="bg-white dark:bg-[#151c2c] rounded-[40px] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col text-left border border-slate-200 dark:border-[#243049] shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-2xl animate-bounce">🎂</span>
                <h2 className="text-2xl font-[1000] uppercase tracking-tight">
                  Calendario de Cumpleaños
                </h2>
              </div>
              <button
                onClick={() => setShowBirthdays(false)}
                className="hover:bg-white/20 p-2 rounded-full transition-colors text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto bg-slate-50 dark:bg-[#0b0f19] space-y-3 flex-1">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-2">
                Todos los cumpleaños del equipo ({birthdaysList.length})
              </p>
              {birthdaysList.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#151c2c] p-4 rounded-2xl flex items-center justify-between border border-slate-200 dark:border-[#243049] shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    {item.photo ? (
                      <img
                        src={item.photo}
                        alt={item.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 text-pink-600 dark:from-pink-950/40 dark:to-rose-950/40 dark:text-pink-400 flex items-center justify-center font-black text-sm uppercase">
                        {item.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-black text-slate-900 dark:text-white uppercase leading-none">
                        {item.name}
                      </p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">
                        {item.area}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-pink-600 dark:text-pink-400 uppercase tracking-wider">
                      {item.birthdayStr}
                    </span>
                    <p className="text-[9px] font-bold text-slate-400 mt-0.5">
                      {item.diffDays === 0
                        ? "¡Es hoy! 🎉"
                        : item.diffDays === 1
                          ? "Mañana ⏳"
                          : `En ${item.diffDays} días`}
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