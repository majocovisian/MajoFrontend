"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronRight,
  Calendar as CalendarIcon,
  FileText,
  HelpCircle,
  Edit3,
  Plus,
  X,
  Gift,
  Sparkles,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNoticias } from "../hooks/useNoticias";
import { useClock } from "@/hooks/use-clock";
import { NoticiaBanner } from "./NoticiaBanner";
import { NoticiaCard } from "./NoticiaCard";
import { NoticiaJokes } from "./NoticiaJokes";
import {
  BasesModal,
  AdminNoticiasModal,
  BannerEditorModal,
  RequirementsModal,
} from "./NoticiaModals";
import type { Noticia } from "@/types/noticia.types";
import { useClientRole } from "@/features/layout/hooks/useClientRole";
import { initialEmployeesData } from "@/mocks/empleados.mock";

export function NoticiaContainer() {
  const {
    banner,
    noticias,
    jokes,
    pendingJokes,
    categorias,
    eliteDia,
    holidayInfo,
    isLoading,
    handlePostJoke,
    approveJoke,
    rejectJoke,
    addNoticia,
    updateNoticia,
    handleDeleteNoticia,
    setBanner,
  } = useNoticias();

  const { formattedTime, formattedDate } = useClock();

  const [showBases, setShowBases] = React.useState(false);
  const [showCreate, setShowCreate] = React.useState(false);
  const [showBannerEditor, setShowBannerEditor] = React.useState(false);
  const [showBirthdays, setShowBirthdays] = React.useState(false);
  const [editingNews, setEditingNews] = React.useState<Noticia | null>(null);
  const [requirementsNews, setRequirementsNews] =
    React.useState<Noticia | null>(null);

  const userRole = useClientRole();
  const isAdmin = userRole === "admin";

  // Birthday parsing and sorting dynamically relative to current date
  const birthdaysList = React.useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return initialEmployeesData
      .filter((emp) => emp.fechaNacimiento)
      .map((emp) => {
        const [year, monthStr, dayStr] = emp.fechaNacimiento!.split("-");
        const birthMonth = parseInt(monthStr);
        const birthDay = parseInt(dayStr);

        const nextBirthDate = new Date(
          today.getFullYear(),
          birthMonth - 1,
          birthDay,
        );
        if (
          nextBirthDate.getMonth() < today.getMonth() ||
          (nextBirthDate.getMonth() === today.getMonth() &&
            nextBirthDate.getDate() < today.getDate())
        ) {
          nextBirthDate.setFullYear(today.getFullYear() + 1);
        }

        const diffTime = nextBirthDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const monthNames = [
          "Enero",
          "Febrero",
          "Marzo",
          "Abril",
          "Mayo",
          "Junio",
          "Julio",
          "Agosto",
          "Septiembre",
          "Octubre",
          "Noviembre",
          "Diciembre",
        ];

        return {
          id: emp.id,
          name: `${emp.name} ${emp.apellidos || ""}`,
          area: emp.area,
          photo: emp.photo,
          birthdayStr: `${birthDay} de ${monthNames[birthMonth - 1]}`,
          birthMonth,
          birthDay,
          diffDays,
          nextBirthDate,
        };
      })
      .sort((a, b) => a.diffDays - b.diffDays);
  }, []);

  const upcomingBirthdays = birthdaysList.slice(0, 3);

  if (isLoading) {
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
            <>
              <button
                onClick={() => setShowBannerEditor(true)}
                title="Editar banner principal"
                className="flex items-center gap-1 rounded-md bg-[#004a99] px-6 py-2 text-[10px] font-black uppercase text-white transition-all hover:bg-[#0061bd]"
              >
                <Edit3 size={12} /> Editar banner
              </button>
              <button
                onClick={() => setShowCreate(true)}
                title="Crear nueva noticia"
                className="flex items-center gap-1 rounded-md bg-[#004a99] px-6 py-2 text-[10px] font-black uppercase text-white transition-all hover:bg-[#0061bd]"
              >
                <Plus size={12} /> Crear noticia
              </button>
            </>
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

      {/* SECCIÓN PRINCIPAL */}
      <div className="flex flex-col lg:flex-row gap-6">
        {banner && (
          <NoticiaBanner
            banner={banner}
            onShowBases={() => setShowBases(true)}
          />
        )}

        {/* CUMPLEAÑOS WIDGET */}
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
                <Sparkles
                  size={16}
                  className="ml-auto animate-pulse text-yellow-300"
                />
              </div>

              <div className="space-y-4">
                {upcomingBirthdays.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 bg-slate-50/70 dark:bg-[#0b0f19]/50 p-3.5 rounded-2xl border border-slate-100 dark:border-[#243049]/50 hover:scale-[1.02] transition-transform duration-300"
                  >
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
                ))}
                {upcomingBirthdays.length === 0 && (
                  <p className="text-xs text-slate-400 text-center font-semibold py-4">
                    No hay cumpleaños registrados.
                  </p>
                )}
              </div>
            </div>

            <Button
              onClick={() => setShowBirthdays(true)}
              variant="ghost"
              className="w-full mt-6 text-pink-600 dark:text-pink-400 font-black text-[11px] uppercase border-t border-slate-100 dark:border-[#243049] pt-4 hover:bg-pink-50 dark:hover:bg-pink-950/20 hover:text-pink-700 dark:hover:text-pink-300 transition-all rounded-xl"
            >
              Ver cumpleaños completos{" "}
              <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* NOTICIAS DINÁMICAS */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
          {noticias.map((news) => (
            <NoticiaCard
              key={news.id}
              news={news}
              isAdmin={isAdmin}
              onViewRequirements={setRequirementsNews}
              onEdit={setEditingNews}
              onDelete={handleDeleteNoticia}
            />
          ))}
        </div>

        <div className="w-full lg:w-[360px] flex flex-col gap-4 text-center">
          <div className="bg-white rounded-[28px] p-6 border border-slate-200 shadow-lg flex-1 flex flex-col justify-center">
            <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3">
              <CalendarIcon size={24} />
            </div>
            <p className="text-[10px] font-black text-blue-600 uppercase mb-1">
              Hoy en España
            </p>
            <h4 className="text-2xl font-[1000] uppercase text-slate-900 leading-tight">
              {holidayInfo.todayHoliday
                ? holidayInfo.todayHoliday.localName
                : "Sin feriado nacional"}
            </h4>
          </div>
          <div className="bg-slate-900 rounded-[28px] p-6 text-white shadow-xl text-left">
            <p className="text-[10px] font-black text-slate-400 uppercase mb-2">
              Próximo Feriado
            </p>
            <h4 className="text-xl font-black uppercase text-blue-400 leading-none mb-4">
              {holidayInfo.nextHoliday?.localName ?? "Cargando calendario"}
            </h4>
            <p className="text-sm font-bold capitalize text-slate-300">
              {holidayInfo.formatHolidayDate(holidayInfo.nextHoliday?.date)}
            </p>
          </div>
        </div>
      </div>

      {/* HUMOR Y CHISTES */}
      <div className="flex flex-col lg:flex-row gap-6">
        <NoticiaJokes
          jokes={jokes}
          pendingJokes={pendingJokes}
          onPostJoke={(text, rolAutor) =>
            handlePostJoke(text, "Keneth David", "KD", rolAutor)
          }
          onApproveJoke={approveJoke}
          onRejectJoke={rejectJoke}
        />

        <div className="w-full lg:w-[360px] space-y-4 pt-4 lg:pt-10 text-slate-800 text-left">
          <Link
            href="/noticias/politicas"
            title="Ver Políticas Internas"
            className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-tight"
          >
            <FileText size={24} className="text-[#0089bd] mr-4" /> POLÍTICAS
            INTERNAS{" "}
            <ChevronRight size={18} className="ml-auto text-slate-300" />
          </Link>
          <Link
            href="/noticias/ayuda"
            title="Ver Central de Ayuda IT"
            className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-tight"
          >
            <HelpCircle size={24} className="text-[#0089bd] mr-4" /> CENTRAL DE
            AYUDA IT{" "}
            <ChevronRight size={18} className="ml-auto text-slate-300" />
          </Link>
        </div>
      </div>

      {/* MODALES */}
      {showBases && banner && (
        <BasesModal banner={banner} onClose={() => setShowBases(false)} />
      )}

      {requirementsNews && (
        <RequirementsModal
          title={requirementsNews.titulo}
          category={requirementsNews.categoria}
          description={requirementsNews.descripcion}
          requisitos={requirementsNews.requisitos ?? []}
          onClose={() => setRequirementsNews(null)}
        />
      )}

      {showBannerEditor && banner && (
        <BannerEditorModal
          onClose={() => setShowBannerEditor(false)}
          banner={banner}
          setBanner={setBanner}
          categorias={categorias}
        />
      )}

      {showCreate && banner && (
        <AdminNoticiasModal
          onClose={() => setShowCreate(false)}
          categorias={categorias}
          onSave={(noticia) =>
            addNoticia(
              noticia as Omit<Noticia, "id" | "tipo" | "activa" | "createdAt">,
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
          onSave={(noticia) => updateNoticia(noticia as Noticia)}
          fallbackImage={banner.image}
        />
      )}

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
                title="Cerrar calendario"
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
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 text-pink-600 dark:from-pink-950/40 dark:to-rose-950/40 dark:text-pink-400 flex items-center justify-center font-black text-sm uppercase">
                      {item.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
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
