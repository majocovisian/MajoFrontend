import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { X, Eye, Calendar, User, Tag } from 'lucide-react';

// Tipado de la noticia
export interface Noticia {
  id: string | number;
  titulo: string;
  resumen?: string;
  contenido: string;
  autor?: string;
  fecha: string;
  categoria?: string;
  imagenUrl?: string;
}

interface GestionAnunciosModalProps {
  isOpen: boolean;
  onClose: () => void;
  noticias: Noticia[];
}

export const GestionAnunciosModal: React.FC<GestionAnunciosModalProps> = ({
  isOpen,
  onClose,
  noticias,
}) => {
  const [selectedFlyer, setSelectedFlyer] = useState<Noticia | null>(null);

  // Manejador seguro para abrir el flyer
  const handleOpenFlyer = (e: React.MouseEvent, item: Noticia) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedFlyer(item);
  };

  // Manejador seguro para cerrar el flyer
  const handleCloseFlyer = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSelectedFlyer(null);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className="max-w-4xl max-h-[90vh] overflow-y-auto"
          // Previene que Radix UI cierre el modal principal si interactúas dentro del flyer
          onPointerDownOutside={(e) => {
            if (selectedFlyer) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (selectedFlyer) {
              e.preventDefault();
              handleCloseFlyer();
            }
          }}
        >
          <DialogTitle className="text-xl font-bold">
            Gestión de Anuncios y Noticias
          </DialogTitle>

          {/* Lista / Grid de noticias */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {noticias.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg p-4 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow bg-white"
              >
                <div>
                  {item.imagenUrl && (
                    <img
                      src={item.imagenUrl}
                      alt={item.titulo}
                      className="w-full h-32 object-cover rounded-md mb-2"
                    />
                  )}
                  <h3 className="font-semibold text-lg line-clamp-2">
                    {item.titulo}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                    {item.resumen || item.contenido}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => handleOpenFlyer(e, item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <Eye size={16} />
                    Ver Detalle
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Renderizado mediante Portal para evitar conflictos de z-index y sintaxis DOM */}
      {selectedFlyer &&
        typeof window !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
            onClick={handleCloseFlyer} // Clic fuera cierra el flyer
          >
            <div
              className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative p-6 border border-gray-100"
              onClick={(e) => e.stopPropagation()} // Detiene el cierre al hacer clic dentro
            >
              {/* Botón Cerrar */}
              <button
                type="button"
                onClick={handleCloseFlyer}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Cerrar modal"
              >
                <X size={20} />
              </button>

              {/* Contenido del Flyer */}
              {selectedFlyer.imagenUrl && (
                <div className="mb-4 overflow-hidden rounded-lg">
                  <img
                    src={selectedFlyer.imagenUrl}
                    alt={selectedFlyer.titulo}
                    className="w-full max-h-72 object-cover"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-3">
                {selectedFlyer.fecha && (
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {selectedFlyer.fecha}
                  </span>
                )}
                {selectedFlyer.autor && (
                  <span className="flex items-center gap-1">
                    <User size={14} />
                    {selectedFlyer.autor}
                  </span>
                )}
                {selectedFlyer.categoria && (
                  <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                    <Tag size={12} />
                    {selectedFlyer.categoria}
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                {selectedFlyer.titulo}
              </h2>

              <div className="text-gray-700 space-y-3 leading-relaxed whitespace-pre-line text-sm md:text-base">
                {selectedFlyer.contenido}
              </div>

              <div className="mt-6 pt-4 border-t flex justify-end">
                <button
                  type="button"
                  onClick={handleCloseFlyer}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm font-medium transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};