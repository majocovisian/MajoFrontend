"use client";

import * as React from "react";
import Link from "next/link";
import { LayoutGrid, Trophy, ChevronRight, Calendar as CalendarIcon, FileText, HelpCircle, Edit3, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNoticias } from "../hooks/useNoticias";
import { useClock } from "@/hooks/use-clock";
import { NoticiaBanner } from "./NoticiaBanner";
import { NoticiaCard } from "./NoticiaCard";
import { NoticiaJokes } from "./NoticiaJokes";
import { BasesModal, AdminNoticiasModal, BannerEditorModal, RequirementsModal } from "./NoticiaModals";
import type { Noticia } from "@/types/noticia.types";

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
  const [showRanking, setShowRanking] = React.useState(false);
  const [editingNews, setEditingNews] = React.useState<Noticia | null>(null);
  const [requirementsNews, setRequirementsNews] = React.useState<Noticia | null>(null);

  const miniRanking = eliteDia.slice(0, 3);
  const isAdmin = true;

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
      
      {/* HEADER */}
      <div className="w-full flex items-end justify-between pb-3 border-b border-slate-300">
        <div className="flex items-center gap-4">
          <div className="p-2 text-slate-600 text-left"><LayoutGrid size={28} /></div>
          <div className="text-left">
          <h1 className="text-[#004a99] text-4xl font-black tracking-tighter uppercase leading-none">Noticias</h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-slate-500 text-xs font-semibold">Covisian Social Network</p>
              <button
                onClick={() => setShowBannerEditor(true)}
                title="Editar banner principal"
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-black uppercase flex items-center gap-1 transition-all"
              >
                <Edit3 size={10}/> Editar banner
              </button>
              <button
                onClick={() => setShowCreate(true)}
                title="Crear nueva noticia"
                className="bg-[#004a99] hover:bg-[#0061bd] text-white px-2 py-0.5 rounded text-[9px] font-black uppercase flex items-center gap-1 transition-all"
              >
                <Plus size={10}/> Crear noticia
              </button>
            </div>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-[#004a99] text-3xl font-black leading-none tracking-tighter">{formattedTime}</h2>
          <p className="text-slate-500 text-[10px] font-bold mt-1 uppercase">{formattedDate}</p>
        </div>
      </div>

      {/* SECCIÓN PRINCIPAL */}
      <div className="flex flex-col lg:flex-row gap-6">
        {banner && <NoticiaBanner banner={banner} onShowBases={() => setShowBases(true)} />}

        {/* RANKING MINI WIDGET */}
        <div className="w-full lg:w-[360px] shrink-0 text-left">
          <div className="bg-white rounded-[32px] p-7 border border-slate-200 shadow-xl h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600"><Trophy size={20} /></div>
              <h4 className="text-[12px] font-black uppercase tracking-widest">Elite del Día</h4>
            </div>
            <div className="space-y-4 flex-1">
              {miniRanking.map(user => (
                <div key={user.pos} className="flex items-center gap-4 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center font-black text-sm ${user.pos === 1 ? 'bg-yellow-400 text-white' : 'bg-slate-200 text-slate-700'}`}>{user.pos}</div>
                  <div className="flex-1">
                    <p className="text-[11px] font-black text-slate-900 uppercase">{user.name}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Meta Cumplida</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-black text-[#0052a1]">{user.sales}</span>
                    <p className="text-[9px] font-bold uppercase text-slate-400">{user.area}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={() => setShowRanking(true)} variant="ghost" className="w-full mt-4 text-[#0070f3] font-black text-[11px] uppercase border-t pt-4">Ver Ranking Completo <ChevronRight size={16}/></Button>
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
             <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3"><CalendarIcon size={24}/></div>
             <p className="text-[10px] font-black text-blue-600 uppercase mb-1">Hoy en España</p>
             <h4 className="text-2xl font-[1000] uppercase text-slate-900 leading-tight">
              {holidayInfo.todayHoliday ? holidayInfo.todayHoliday.localName : "Sin feriado nacional"}
             </h4>
          </div>
          <div className="bg-slate-900 rounded-[28px] p-6 text-white shadow-xl text-left">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Próximo Feriado</p>
             <h4 className="text-xl font-black uppercase text-blue-400 leading-none mb-4">{holidayInfo.nextHoliday?.localName ?? "Cargando calendario"}</h4>
             <p className="text-sm font-bold capitalize text-slate-300">{holidayInfo.formatHolidayDate(holidayInfo.nextHoliday?.date)}</p>
          </div>
        </div>
      </div>

      {/* HUMOR Y CHISTES */}
      <div className="flex flex-col lg:flex-row gap-6">
        <NoticiaJokes 
          jokes={jokes} 
          pendingJokes={pendingJokes}
          onPostJoke={(text, rolAutor) => handlePostJoke(text, "Keneth David", "KD", rolAutor)}
          onApproveJoke={approveJoke}
          onRejectJoke={rejectJoke}
        />

        <div className="w-full lg:w-[360px] space-y-4 pt-4 lg:pt-10 text-slate-800 text-left">
          <Link href="/noticias/politicas" title="Ver Políticas Internas" className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-tight">
            <FileText size={24} className="text-[#0089bd] mr-4" /> POLÍTICAS INTERNAS <ChevronRight size={18} className="ml-auto text-slate-300"/>
          </Link>
          <Link href="/noticias/ayuda" title="Ver Central de Ayuda IT" className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-tight">
            <HelpCircle size={24} className="text-[#0089bd] mr-4" /> CENTRAL DE AYUDA IT <ChevronRight size={18} className="ml-auto text-slate-300"/>
          </Link>
        </div>
      </div>

      {/* MODALES */}
      {showBases && banner && <BasesModal banner={banner} onClose={() => setShowBases(false)} />}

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
          onSave={(noticia) => addNoticia(noticia as Omit<Noticia, "id" | "tipo" | "activa" | "createdAt">)}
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

      {/* MODAL RANKING COMPLETO (Sencillo para este feature) */}
      {showRanking && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-white rounded-[40px] w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col text-left">
            <div className="bg-[#0070f3] p-6 text-white flex justify-between items-center">
              <h2 className="text-2xl font-black uppercase">Ranking Completo</h2>
              <button title="Cerrar ranking" onClick={() => setShowRanking(false)}><X/></button>
            </div>
            <div className="p-6 overflow-y-auto bg-slate-50 space-y-2">
              {eliteDia.map((item) => (
                <div key={item.pos} className="bg-white p-4 rounded-xl flex justify-between items-center border border-slate-200">
                  <span className="font-black text-slate-400">#{item.pos}</span>
                  <span className="font-bold text-slate-800">{item.name}</span>
                  <span className="font-black text-blue-600">{item.sales} Ventas</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
