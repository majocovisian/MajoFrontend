"use client"

import React, { useState, useEffect, useRef } from "react"
import FotoSorteo from "@/app/(dashboard)/noticias/image/foto_sorteo.jpg"
import FotoImagen from "@/app/(dashboard)/noticias/image/foto_imagen.jpg"
import FotoInseguridad from "@/app/(dashboard)/noticias/image/foto_inseguridad.jpg"

import {
  Trophy, Smile, Plus, HelpCircle, FileText, LayoutGrid,
  ChevronRight, Calendar as CalendarIcon, X, ShieldCheck, Users, 
  ThumbsUp, ThumbsDown, Edit3, Image as ImageIcon, Trash2, Upload
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default function NoticiasPage() {
  // --- CONTENIDO DINÁMICO ---
  const [mainBanner, setMainBanner] = useState({
    title: "¡Gana la Smart TV de tus sueños!",
    description: "Este mes premiamos la excelencia de nuestros mejores talentos.",
    image: FotoSorteo.src,
    tag: "EVENTO EXCLUSIVO"
  });

  const [newsCards, setNewsCards] = useState([
    { id: 1, title: "Taller de Liderazgo 2024: Gestionando Equipos", description: "Programa formativo para supervisores sobre técnicas de feedback asertivo.", image: FotoImagen.src, tag: "Empoderamiento", color: "#0089bd", extra: "45 Inscritos" },
    { id: 2, title: "Protocolos de Seguridad: Lima Segura", description: "Refuerzo en protocolos de vigilancia para personal de salida nocturna.", image: FotoInseguridad.src, tag: "Alerta Prevención", color: "#ef4444", extra: "Revisar Mapa" }
  ]);

  // --- ESTADOS DE UI ---
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showBasesModal, setShowBasesModal] = useState(false);
  const [showRankingModal, setShowRankingModal] = useState(false);
  const [showJokeForm, setShowJokeForm] = useState(false);
  const [jokeInput, setJokeInput] = useState("");
  const [showAllJokes, setShowAllJokes] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- RANKING TOP 20 (MANTENIDO IGUAL) ---
  const fullRanking = Array.from({ length: 20 }, (_, i) => ({
    pos: i + 1,
    name: i === 0 ? "Elena Rodríguez" : i === 1 ? "Marcos Silva" : i === 2 ? "Ana Belén" : `Colaborador ${i + 1}`,
    sales: 42 - i,
    efficiency: (98 - i * 0.5).toFixed(1)
  }));

  // --- LÓGICA DE CHISTES ---
  const [jokes, setJokes] = useState([
    { id: 1, author: "Juan Beltrán", initials: "JB", ago: "Hace 1 hora", text: "¿Por qué los programadores prefieren el modo oscuro? Porque la luz atrae a los bichos (bugs). 🪳", likes: 45, dislikes: 2 },
    { id: 2, author: "Marta Sánchez", initials: "MS", ago: "Hace 4 horas", text: "— Jaimito, ¿cómo se dice en inglés 'El gato se cayó al agua'? — The cat splach!", likes: 32, dislikes: 1 }
  ]);

  const handlePostJoke = () => {
    if (!jokeInput.trim()) return;
    setJokes([{ id: Date.now(), author: "Keneth David", initials: "KD", ago: "Ahora", text: jokeInput, likes: 0, dislikes: 0 }, ...jokes]);
    setJokeInput(""); setShowJokeForm(false);
  };

  // --- FUNCIONES PARA SUBIR IMÁGENES LOCALES ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => callback(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addNewCard = () => {
    const newId = newsCards.length + 1;
    setNewsCards([...newsCards, { id: newId, title: "Nuevo Anuncio", description: "Descripción aquí", image: "/api/placeholder/400/320", tag: "General", color: "#64748b", extra: "0 Vistos" }]);
  };

  const removeCard = (id: number) => setNewsCards(newsCards.filter(c => c.id !== id));

  const formattedTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const formattedDate = currentTime.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="px-4 pt-0 w-full max-w-[1700px] mx-auto space-y-6 animate-in fade-in duration-700 font-inter">
      
      {/* HEADER */}
      <div className="w-full flex items-end justify-between pb-3 border-b border-slate-300">
        <div className="flex items-center gap-4">
          <div className="p-2 text-slate-600"><LayoutGrid size={28} /></div>
          <div>
            <h1 className="text-[#38bdf8] text-4xl font-black tracking-tighter uppercase leading-none">Tablero de Comunicaciones</h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-slate-500 text-xs font-semibold">Bienvenido, Keneth David</p>
              <button onClick={() => setShowAdminModal(true)} className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-0.5 rounded text-[9px] font-black uppercase flex items-center gap-1">
                <Edit3 size={10}/> Editar Panel
              </button>
            </div>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-[#0070f3] text-3xl font-black leading-none tracking-tighter">{formattedTime}</h2>
          <p className="text-slate-500 text-[10px] font-bold mt-1 uppercase">{formattedDate}</p>
        </div>
      </div>

      {/* SECCIÓN PRINCIPAL */}
      <div className="flex gap-6">
        <div className="flex-1 relative rounded-[40px] overflow-hidden min-h-[400px] shadow-2xl border-4 border-white">
          <img src={mainBanner.image} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 space-y-4">
            <Badge className="bg-yellow-400 text-black font-black text-[12px] uppercase px-4 py-1.5 rounded-full">{mainBanner.tag}</Badge>
            <h1 className="text-white text-[52px] font-[1000] tracking-tighter leading-none uppercase">{mainBanner.title}</h1>
            <p className="text-gray-200 text-lg font-medium max-w-2xl italic">{mainBanner.description}</p>
            <Button onClick={() => setShowBasesModal(true)} className="bg-[#0070f3] text-white rounded-2xl px-10 h-14 font-black text-[14px] uppercase mt-2">Consultar Bases del Sorteo</Button>
          </div>
        </div>

        {/* RANKING TOP 3 */}
        <div className="w-[360px] shrink-0">
          <div className="bg-white rounded-[32px] p-7 border border-slate-200 shadow-xl h-full flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600"><Trophy size={20} /></div>
              <h4 className="text-[12px] font-black uppercase tracking-widest">Elite del Día</h4>
            </div>
            <div className="space-y-4 flex-1">
              {fullRanking.slice(0, 3).map(user => (
                <div key={user.pos} className="flex items-center gap-4 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center font-black text-sm ${user.pos === 1 ? 'bg-yellow-400 text-white' : 'bg-slate-200 text-slate-700'}`}>{user.pos}</div>
                  <div className="flex-1"><p className="text-[11px] font-black text-slate-900 uppercase">{user.name}</p><p className="text-[9px] text-slate-400 font-bold uppercase">Ventas</p></div>
                  <span className="text-xl font-black text-[#0052a1]">{user.sales}</span>
                </div>
              ))}
            </div>
            <Button onClick={() => setShowRankingModal(true)} variant="ghost" className="w-full mt-4 text-[#0070f3] font-black text-[11px] uppercase border-t pt-4">Ver Ranking Completo (TOP 20) <ChevronRight size={16}/></Button>
          </div>
        </div>
      </div>

      {/* NOTICIAS DINÁMICAS */}
      <div className="flex gap-6">
        <div className="flex-1 grid grid-cols-2 gap-6">
          {newsCards.map((news) => (
            <div key={news.id} className="bg-white rounded-[35px] overflow-hidden border border-slate-200 shadow-lg group">
              <div className="relative h-40 overflow-hidden">
                <img src={news.image} className="w-full h-full object-cover" />
                <Badge className="absolute top-4 left-4 text-white border-none uppercase font-black text-[9px]" style={{backgroundColor: news.color}}>{news.tag}</Badge>
              </div>
              <div className="p-6 space-y-3">
                <h4 className="text-slate-900 font-[1000] text-md uppercase leading-tight">{news.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{news.description}</p>
                <div className="flex items-center gap-2 font-black text-[10px] uppercase" style={{color: news.color}}><Users size={14}/> {news.extra}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="w-[360px] flex flex-col gap-4">
          <div className="bg-white rounded-[28px] p-6 border border-slate-200 shadow-lg flex-1 flex flex-col justify-center text-center">
             <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3"><CalendarIcon size={24}/></div>
             <p className="text-[10px] font-black text-blue-600 uppercase mb-1">Hoy se celebra</p>
             <h4 className="text-2xl font-[1000] uppercase text-slate-900 leading-tight">Día del Trabajador</h4>
          </div>
          <div className="bg-slate-900 rounded-[28px] p-6 text-white shadow-xl">
             <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Próximo Feriado (Perú)</p>
             <h4 className="text-xl font-black uppercase text-blue-400 leading-none mb-4">San Pedro y San Pablo</h4>
             <div className="flex items-end gap-2"><span className="text-4xl font-[1000] leading-none text-white">60</span><span className="text-[10px] font-black text-slate-500 uppercase mb-1">Días</span></div>
          </div>
        </div>
      </div>

      {/* HUMOR Y CHISTES */}
      <div className="flex gap-6 pb-8">
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-[13px] font-[1000] uppercase flex items-center gap-2 text-slate-800"><Smile size={20} className="text-[#0089bd]"/> Comunidad de Humor</h3>
            <Button onClick={() => setShowJokeForm(!showJokeForm)} className="bg-[#0089bd] text-white rounded-full px-6 h-9 font-black text-[11px] uppercase shadow-md active:scale-95 transition-all">
              <Plus size={16} className="mr-2" /> {showJokeForm ? "Cerrar" : "Postear un Chiste"}
            </Button>
          </div>

          {showJokeForm && (
            <div className="bg-white rounded-[30px] p-6 border-2 border-dashed border-blue-100 shadow-xl animate-in slide-in-from-top-4">
               <textarea value={jokeInput} onChange={(e) => setJokeInput(e.target.value)} placeholder="Escribe algo gracioso..." className="w-full bg-slate-50 rounded-2xl p-4 text-sm outline-none min-h-[100px] mb-3" />
               <div className="flex justify-end"><Button onClick={handlePostJoke} className="bg-[#0089bd] text-white uppercase font-black text-[11px] rounded-xl px-8 h-10">Publicar 🚀</Button></div>
            </div>
          )}

          <div className="space-y-4">
            {(showAllJokes ? jokes : jokes.slice(0, 2)).map((joke) => (
              <div key={joke.id} className="bg-white rounded-[30px] p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-10 w-10"><AvatarFallback>{joke.initials}</AvatarFallback></Avatar>
                  <div><p className="text-[12px] font-[1000] text-slate-900 uppercase leading-none">{joke.author}</p><p className="text-[10px] text-slate-400 font-bold">{joke.ago}</p></div>
                </div>
                <p className="text-[13px] text-slate-700 font-medium italic mb-4">"{joke.text}"</p>
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-1.5 text-slate-400 hover:text-blue-500"><ThumbsUp size={16} /> <span className="text-[11px] font-black">0</span></button>
                  <button className="flex items-center gap-1.5 text-slate-400 hover:text-red-500"><ThumbsDown size={16} /> <span className="text-[11px] font-black">0</span></button>
                </div>
              </div>
            ))}
            <Button onClick={() => setShowAllJokes(!showAllJokes)} variant="link" className="w-full text-[#0089bd] font-black uppercase text-[11px] hover:no-underline">
              {showAllJokes ? "Ver menos" : `Ver más chistes (${jokes.length - 2})`}
            </Button>
          </div>
        </div>

        <div className="w-[360px] space-y-4 pt-10 text-slate-800">
          <button className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-tight">
            <FileText size={24} className="text-[#0089bd] mr-4" /> POLÍTICAS INTERNAS <ChevronRight size={18} className="ml-auto text-slate-300"/>
          </button>
          <button className="w-full flex items-center p-5 bg-white rounded-3xl border border-slate-200 shadow-sm hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-tight">
            <HelpCircle size={24} className="text-[#0089bd] mr-4" /> CENTRAL DE AYUDA IT <ChevronRight size={18} className="ml-auto text-slate-300"/>
          </button>
        </div>
      </div>

      {/* MODAL ADMIN (CON EXPORTADOR DE IMAGEN) */}
      {showAdminModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
          <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95">
            <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
              <div><h2 className="text-2xl font-[1000] uppercase tracking-tighter">Editor de Contenido</h2><p className="text-slate-400 text-[10px] font-bold uppercase mt-1">Sube tus fotos desde el explorador de Windows</p></div>
              <button onClick={() => setShowAdminModal(false)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"><X size={24}/></button>
            </div>
            <div className="overflow-y-auto p-10 space-y-10 bg-slate-50">
              
              {/* EDITAR BANNER PRINCIPAL */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
                <h3 className="font-black text-blue-600 text-xs uppercase flex items-center gap-2"><ImageIcon size={16}/> Banner Principal</h3>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Título" value={mainBanner.title} onChange={(e) => setMainBanner({...mainBanner, title: e.target.value})} className="bg-slate-50 p-3 rounded-xl text-sm font-bold border-none outline-none col-span-2" />
                  <div className="col-span-2">
                    <label className="flex items-center justify-center gap-3 w-full bg-slate-900 text-white p-4 rounded-2xl cursor-pointer hover:bg-slate-800 transition-all font-black text-[11px] uppercase">
                      <Upload size={18}/> {mainBanner.image.startsWith('data:') ? "Imagen Cargada ✅" : "Exportar Imagen Local"}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => setMainBanner({...mainBanner, image: url}))} />
                    </label>
                  </div>
                </div>
              </div>

              {/* ANUNCIOS SECUNDARIOS */}
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="font-black text-slate-800 text-sm uppercase">Anuncios Secundarios</h3>
                  <Button onClick={addNewCard} className="bg-blue-600 text-white rounded-xl px-6 h-9 font-black text-[10px] uppercase shadow-md"><Plus size={14} className="mr-2"/> Añadir Nuevo</Button>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  {newsCards.map((n, i) => (
                    <div key={n.id} className="bg-white p-6 rounded-3xl border border-slate-200 space-y-3 shadow-sm relative group">
                      <button onClick={() => removeCard(n.id)} className="absolute top-4 right-4 text-red-400 hover:text-red-600 transition-opacity"><Trash2 size={16}/></button>
                      <input type="text" value={n.title} onChange={(e) => { const x = [...newsCards]; x[i].title = e.target.value; setNewsCards(x); }} className="w-full bg-slate-50 p-2 rounded-lg text-xs font-bold outline-none" />
                      <label className="flex items-center justify-center gap-2 w-full bg-blue-50 text-blue-600 p-2 rounded-xl cursor-pointer hover:bg-blue-100 transition-all font-black text-[9px] uppercase">
                        <ImageIcon size={14}/> Cambiar Imagen
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => { const x = [...newsCards]; x[i].image = url; setNewsCards(x); })} />
                      </label>
                      <textarea value={n.description} onChange={(e) => { const x = [...newsCards]; x[i].description = e.target.value; setNewsCards(x); }} className="w-full bg-slate-50 p-2 rounded-lg text-[11px] outline-none min-h-[50px]" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-8 bg-white border-t flex justify-end"><Button onClick={() => setShowAdminModal(false)} className="bg-blue-600 text-white rounded-xl px-12 h-12 uppercase font-black text-[11px] shadow-lg">Guardar Cambios 💾</Button></div>
          </div>
        </div>
      )}

      {/* MODAL RANKING TOP 20 (MANTENIDO) */}
      {showRankingModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-white rounded-[40px] w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95">
            <div className="bg-gradient-to-r from-[#0052a1] to-[#0070f3] p-8 text-white flex justify-between items-center">
              <div><h2 className="text-3xl font-[1000] uppercase tracking-tighter leading-none">Ranking TOP 20</h2><p className="text-blue-100 text-[10px] font-black uppercase tracking-[3px] mt-2">Cierres del Mes</p></div>
              <button onClick={() => setShowRankingModal(false)} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"><X size={24}/></button>
            </div>
            <div className="overflow-y-auto p-8 bg-slate-50 space-y-3">
              {fullRanking.map((user) => (
                <div key={user.pos} className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-300 transition-all shadow-sm">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-black ${user.pos <= 3 ? 'bg-yellow-400 text-white shadow-lg' : 'bg-slate-100 text-slate-500'}`}>{user.pos}</div>
                  <div className="flex-1"><p className="font-black text-slate-900 uppercase text-sm">{user.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Eficiencia: {user.efficiency}%</p></div>
                  <div className="text-right"><p className="text-2xl font-black text-[#0070f3] leading-none">{user.sales}</p><p className="text-[9px] font-black text-slate-400 uppercase">Ventas</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL BASES (DISEÑO ORIGINAL MANTENIDO) */}
      {showBasesModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="bg-[#0070f3] p-8 text-white relative">
              <button onClick={() => setShowBasesModal(false)} className="absolute top-6 right-6 hover:rotate-90 transition-transform bg-white/10 p-2 rounded-full"><X size={20}/></button>
              <div className="flex items-center gap-4 mb-2"><Trophy className="text-yellow-400" size={32} /><h2 className="text-3xl font-[1000] uppercase tracking-tighter leading-none">Bases del Sorteo</h2></div>
              <p className="text-blue-100 font-medium italic">Revisa los requisitos para ganar la Smart TV</p>
            </div>
            <div className="p-10 space-y-8">
              <div className="grid gap-6">
                {[
                  { n: 1, t: "Élite de Ventas", c: "Solo podrán participar los 20 colaboradores que logren el mayor volumen de ventas cerradas durante el mes.", color: "blue" },
                  { n: 2, t: "Registro Automático", c: "No necesitas inscribirte. Si estás en el Top 20 al cierre del mes, tu nombre entra directamente al sorteo.", color: "blue" },
                  { n: 3, t: "El Gran Premio", c: "Se sorteará una Smart TV Samsung de 65\" Crystal UHD. ¡Perfecta para ver tus series favoritas!", color: "emerald" },
                  { n: 4, t: "Transparencia", c: "El sorteo se realizará en vivo mediante nuestra plataforma Teams el primer lunes del próximo mes.", color: "orange" }
                ].map((base) => (
                  <div key={base.n} className="flex gap-5">
                    <div className={`h-10 w-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0 font-black text-lg border border-blue-100`}>{base.n}</div>
                    <div><h4 className="font-black text-slate-900 uppercase text-sm mb-1">{base.t}</h4><p className="text-slate-600 text-[13px] leading-relaxed font-medium">{base.c}</p></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t flex justify-end items-center">
               <p className="text-[10px] font-bold text-slate-400 uppercase mr-auto italic">* Validado por Supervisión</p>
               <Button onClick={() => setShowBasesModal(false)} className="bg-slate-900 text-white rounded-xl px-8 uppercase font-black text-[11px] h-10 shadow-lg">Entendido</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}