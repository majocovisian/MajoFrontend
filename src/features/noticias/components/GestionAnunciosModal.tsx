import React, { useState } from "react";
import Image from "next/image";
import { Edit3, Trash2, Eye, X, Search, Calendar as CalendarIcon, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Noticia } from "@/types/noticia.types";

interface Props {
  open: boolean;
  onClose: () => void;
  noticias: Noticia[];
  onEdit: (noticia: Noticia) => void;
  onDelete: (id: number) => void;
  onViewDetails?: (noticia: Noticia) => void;
  isAdmin?: boolean;
}

export const GestionAnunciosModal = ({
  open,
  onClose,
  noticias,
  onEdit,
  onDelete,
  onViewDetails,
  isAdmin = false,
}: Props) => {
  const [filtro, setFiltro] = useState("");
  const [selectedFlyer, setSelectedFlyer] = useState<Noticia | null>(null);
  const [showFullImage, setShowFullImage] = useState(false);

  const noticiasFiltradas = React.useMemo(() => {
    if (!Array.isArray(noticias)) return [];
    return noticias.filter((n) => {
      const titulo = n?.titulo?.toLowerCase() || "";
      const tag = n?.tag?.toLowerCase() || "";
      const busqueda = filtro.toLowerCase();
      return titulo.includes(busqueda) || tag.includes(busqueda);
    });
  }, [noticias, filtro]);

  const handleOpenDetail = (e: React.MouseEvent, item: Noticia) => {
    e.stopPropagation();
    e.preventDefault();
    if (onViewDetails) {
      onViewDetails(item);
    } else {
      setSelectedFlyer(item);
    }
  };

  const handleCloseFlyer = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSelectedFlyer(null);
  };

  const handleEditClick = (e: React.MouseEvent, item: Noticia) => {
    e.stopPropagation();
    e.preventDefault();
    // Cerramos el modal de gestión y abrimos el de edición
    onClose();
    setTimeout(() => {
      onEdit(item);
    }, 100);
  };

  const handleViewFullImage = (e: React.MouseEvent, noticia: Noticia) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedFlyer(noticia);
    setShowFullImage(true);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (selectedFlyer) return;
        if (!isOpen) onClose();
      }}
    >
      <DialogContent
        onPointerDownOutside={(e) => {
          if (selectedFlyer) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (selectedFlyer) {
            e.preventDefault();
            setSelectedFlyer(null);
            setShowFullImage(false);
          }
        }}
        className="!max-w-[92vw] w-full lg:!max-w-6xl bg-white dark:bg-slate-900 rounded-3xl p-6 max-h-[88vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl z-[100]"
      >
        <DialogHeader className="flex flex-col border-b pb-4 border-slate-100 dark:border-slate-800">
          <div>
            <DialogTitle className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Gestión General de Anuncios
            </DialogTitle>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
              Administra, edita, elimina o revisa el detalle de todas las publicaciones registradas.
            </p>
          </div>
        </DialogHeader>

        {/* Barra de Búsqueda */}
        <div className="relative my-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por título o etiqueta..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0061bd]"
          />
        </div>

        {/* Tabla de Anuncios */}
        <div className="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/50 sticky top-0 border-b border-slate-200 dark:border-slate-700 text-[11px] font-black uppercase text-slate-500">
              <tr>
                <th className="p-3">Imagen / Título</th>
                <th className="p-3">Etiqueta</th>
                <th className="p-3">Prioridad</th>
                <th className="p-3">Vencimiento</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {noticiasFiltradas.length > 0 ? (
                noticiasFiltradas.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-3 flex items-center gap-3">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.titulo}
                          width={48}
                          height={48}
                          className="w-12 h-12 rounded-xl object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-[10px] text-slate-400 font-bold">
                          Sin img
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white line-clamp-1">{item.titulo}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{item.descripcion}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge className="text-white text-[9px] uppercase font-black" style={{ backgroundColor: item.color }}>
                        {item.tag}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <span className="font-bold text-[10px] uppercase px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        {item.importancia}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300 text-[11px]">
                      {item.fechaVencimiento || "Sin límite"}
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${item.activa ? "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400" : "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400"}`}>
                        {item.activa ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Ver Detalle"
                          onClick={(e) => handleOpenDetail(e, item)}
                          className="h-8 w-8 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg"
                        >
                          <Eye size={15} />
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Editar Anuncio"
                              onClick={(e) => handleEditClick(e, item)}
                              className="h-8 w-8 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg"
                            >
                              <Edit3 size={15} />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              title="Eliminar Anuncio"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(item.id);
                              }}
                              className="h-8 w-8 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"
                            >
                              <Trash2 size={15} />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400 font-bold">
                    No se encontraron anuncios registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* FLYER / ANUNCIO DENTRO DEL COMPONENTE */}
        {selectedFlyer && (
          <div
            onClick={handleCloseFlyer}
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 p-4 sm:p-6 backdrop-blur-md animate-in fade-in duration-200 pointer-events-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl lg:max-w-3xl overflow-hidden rounded-[36px] bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 text-left my-auto"
            >
              {/* Botón X del Flyer */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.nativeEvent.stopImmediatePropagation();
                  setSelectedFlyer(null);
                  setShowFullImage(false);
                }}
                className="absolute top-4 right-4 z-[310] flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-900">
                {selectedFlyer.imageUrl ? (
                  <>
                    <img
                      src={selectedFlyer.imageUrl}
                      alt={selectedFlyer.titulo}
                      className="h-full w-full object-cover"
                    />
                    {/* BOTÓN VER IMAGEN COMPLETA */}
                    <button
                      onClick={(e) => handleViewFullImage(e, selectedFlyer)}
                      className="absolute top-4 left-4 z-[310] flex items-center gap-2 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-black/80 transition-all"
                    >
                      <ZoomIn size={16} />
                      Ver imagen completa
                    </button>
                  </>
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
                      style={{ backgroundColor: selectedFlyer.color || '#004a99' }}
                    >
                      {selectedFlyer.tag || selectedFlyer.categoria || "Comunicado"}
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-[1000] uppercase text-white leading-tight">
                    {selectedFlyer.titulo}
                  </h2>
                </div>
              </div>
              <div className="p-8 space-y-6 max-h-[50vh] overflow-y-auto">
                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#0061bd]">
                    Información Detallada
                  </h3>
                  <p className="text-base font-medium leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                    {selectedFlyer.descripcion}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.nativeEvent.stopImmediatePropagation();
                    setSelectedFlyer(null);
                    setShowFullImage(false);
                  }}
                  className="w-full h-14 rounded-2xl font-black uppercase text-xs tracking-wider bg-[#004a99] hover:bg-[#003875] text-white shadow-xl transition-all cursor-pointer"
                >
                  Entendido / Cerrar
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL DE IMAGEN COMPLETA */}
        {showFullImage && selectedFlyer?.imageUrl && (
          <div
            onClick={() => {
              setShowFullImage(false);
              setSelectedFlyer(null);
            }}
            className="fixed inset-0 z-[400] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md animate-in fade-in duration-200"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl max-h-[90vh] overflow-auto"
            >
              <button
                onClick={() => {
                  setShowFullImage(false);
                  setSelectedFlyer(null);
                }}
                className="absolute -top-12 right-0 z-[410] flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md hover:bg-white/20 transition-all"
              >
                <X size={24} />
              </button>
              <div className="space-y-4">
                <img
                  src={selectedFlyer.imageUrl}
                  alt={selectedFlyer.titulo}
                  className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
                  style={{
                    width: 'auto',
                    height: 'auto',
                    maxHeight: '80vh'
                  }}
                />
                <div className="text-center text-white">
                  <h3 className="text-xl font-black uppercase mb-2">{selectedFlyer.titulo}</h3>
                  <p className="text-sm text-slate-300">
                    Publicado: {selectedFlyer.createdAt ? new Date(selectedFlyer.createdAt).toLocaleDateString('es-ES') : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};