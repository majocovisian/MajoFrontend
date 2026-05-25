import * as React from "react";
import { X, Trophy, ImageIcon, Upload, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BannerPrincipal, Noticia } from "@/types/noticia.types";

interface BasesModalProps {
  onClose: () => void;
}

export function BasesModal({ onClose }: BasesModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95">
        <div className="bg-[#0070f3] p-8 text-white relative text-left">
          <button title="Cerrar modal" onClick={onClose} className="absolute top-6 right-6 hover:rotate-90 transition-transform bg-white/10 p-2 rounded-full"><X size={20}/></button>
          <div className="flex items-center gap-4 mb-2"><Trophy className="text-yellow-400" size={32} /><h2 className="text-3xl font-[1000] uppercase tracking-tighter leading-none">Bases del Sorteo</h2></div>
          <p className="text-blue-100 font-medium italic">Revisa los requisitos para ganar la Smart TV</p>
        </div>
        <div className="p-10 space-y-8 text-left">
          <div className="grid gap-6">
            {[
              { n: 1, t: "Élite de Ventas", c: "Solo podrán participar los 20 colaboradores que logren el mayor volumen de ventas cerradas durante el mes." },
              { n: 2, t: "Registro Automático", c: "No necesitas inscribirte. Si estás en el Top 20 al cierre del mes, tu nombre entra directamente al sorteo." },
              { n: 3, t: "El Gran Premio", c: "Se sorteará una Smart TV Samsung de 65\" Crystal UHD. ¡Perfecta para ver tus series favoritas!" },
              { n: 4, t: "Transparencia", c: "El sorteo se realizará en vivo mediante nuestra plataforma Teams el primer lunes del próximo mes." }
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
            <Button onClick={onClose} className="bg-slate-900 text-white rounded-xl px-8 uppercase font-black text-[11px] h-10 shadow-lg">Entendido</Button>
        </div>
      </div>
    </div>
  );
}

interface AdminModalProps {
  onClose: () => void;
  banner: BannerPrincipal;
  setBanner: (b: BannerPrincipal) => void;
  noticias: Noticia[];
  setNoticias: (n: Noticia[]) => void;
  onSave: () => void;
}

export function AdminNoticiasModal({ onClose, banner, setBanner, noticias, setNoticias, onSave }: AdminModalProps) {
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => callback(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addNewCard = () => {
    const newId = Date.now();
    setNoticias([...noticias, { 
      id: newId, 
      titulo: "Nuevo Anuncio", 
      descripcion: "Descripción aquí", 
      imageUrl: "/api/placeholder/400/320", 
      tag: "General", 
      color: "#64748b", 
      tipo: "card",
      activa: true,
      createdAt: new Date().toISOString()
    }]);
  };

  const removeCard = (id: number) => setNoticias(noticias.filter(c => c.id !== id));

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
      <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95">
        <div className="bg-slate-900 p-8 text-white flex justify-between items-center text-left">
          <div><h2 className="text-2xl font-[1000] uppercase tracking-tighter">Editor de Contenido</h2><p className="text-slate-400 text-[10px] font-bold uppercase mt-1">Gestión administrativa de noticias y banners</p></div>
          <button title="Cerrar editor" onClick={onClose} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition-colors"><X size={24}/></button>
        </div>
        <div className="overflow-y-auto p-10 space-y-10 bg-slate-50 text-left">
          {/* EDITAR BANNER PRINCIPAL */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
            <h3 className="font-black text-blue-600 text-xs uppercase flex items-center gap-2"><ImageIcon size={16}/> Banner Principal</h3>
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="Título" value={banner.title} onChange={(e) => setBanner({...banner, title: e.target.value})} className="bg-slate-50 p-3 rounded-xl text-sm font-bold border-none outline-none col-span-2" />
              <div className="col-span-2">
                <label className="flex items-center justify-center gap-3 w-full bg-slate-900 text-white p-4 rounded-2xl cursor-pointer hover:bg-slate-800 transition-all font-black text-[11px] uppercase">
                  <Upload size={18}/> {banner.image.startsWith('data:') ? "Imagen Cargada ✅" : "Exportar Imagen Local"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => setBanner({...banner, image: url}))} />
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
              {noticias.map((n, i) => (
                <div key={n.id} className="bg-white p-6 rounded-3xl border border-slate-200 space-y-3 shadow-sm relative group">
                  <button title="Eliminar tarjeta" onClick={() => removeCard(n.id)} className="absolute top-4 right-4 text-red-400 hover:text-red-600 transition-opacity"><Trash2 size={16}/></button>
                  <input title="Título del anuncio" type="text" value={n.titulo} onChange={(e) => { const x = [...noticias]; x[i].titulo = e.target.value; setNoticias(x); }} className="w-full bg-slate-50 p-2 rounded-lg text-xs font-bold outline-none" />
                  <label className="flex items-center justify-center gap-2 w-full bg-blue-50 text-blue-600 p-2 rounded-xl cursor-pointer hover:bg-blue-100 transition-all font-black text-[9px] uppercase">
                    <ImageIcon size={14}/> Cambiar Imagen
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (url) => { const x = [...noticias]; x[i].imageUrl = url; setNoticias(x); })} />
                  </label>
                  <textarea title="Descripción del anuncio" value={n.descripcion} onChange={(e) => { const x = [...noticias]; x[i].descripcion = e.target.value; setNoticias(x); }} className="w-full bg-slate-50 p-2 rounded-lg text-[11px] outline-none min-h-[50px]" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="p-8 bg-white border-t flex justify-end"><Button onClick={onSave} className="bg-blue-600 text-white rounded-xl px-12 h-12 uppercase font-black text-[11px] shadow-lg">Guardar Cambios 💾</Button></div>
      </div>
    </div>
  );
}
