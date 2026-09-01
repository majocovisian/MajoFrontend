import React, { useState } from 'react';
import { Noticia } from '../../../types/noticia.types';
import { NoticiaCard } from './NoticiaCard';

interface CarruselProps {
  noticias: Noticia[];
  isAdmin?: boolean;
  onEdit?: (noticia: Noticia) => void;
  onDelete?: (id: number) => void;
  onViewRequirements?: (noticia: Noticia) => void;
  onViewDetails?: (noticia: Noticia) => void;
}

export const CarruselEmpleados = ({ 
  noticias, 
  isAdmin = false, 
  onEdit, 
  onDelete, 
  onViewRequirements,
  onViewDetails,
}: CarruselProps) => {
  const [paginaActual, setPaginaActual] = useState(0);

  const anunciosVigentes = noticias.filter((n) => {
    if (!n || n.activa === false) return false;

    if (!n.fechaVencimiento) return true;

    const fechaVencimiento = new Date(n.fechaVencimiento);
    if (Number.isNaN(fechaVencimiento.getTime())) return true;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return fechaVencimiento >= hoy;
  });

  const ITEMS_POR_PAGINA = 3;
  const totalPaginas = Math.ceil(anunciosVigentes.length / ITEMS_POR_PAGINA);

  const anunciosVisibles = anunciosVigentes.slice(
    paginaActual * ITEMS_POR_PAGINA,
    (paginaActual + 1) * ITEMS_POR_PAGINA
  );

  if (anunciosVigentes.length === 0) {
    return (
      <div className="w-full text-center py-8 text-slate-400 font-bold">
        No hay anuncios vigentes disponibles.
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[380px]">
        {anunciosVisibles.map((item) => (
          <div key={item.id} className="w-full h-full">
            <NoticiaCard 
              news={item} 
              isAdmin={isAdmin}
              onEdit={onEdit} 
              onDelete={onDelete}
              onViewDetails={onViewDetails ?? onViewRequirements}
            />
          </div>
        ))}
      </div>

      {totalPaginas > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6 mb-2">
          {Array.from({ length: totalPaginas }).map((_, index) => (
            <button
              key={index}
              onClick={() => setPaginaActual(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                paginaActual === index
                  ? 'w-6 bg-[#004a99]'
                  : 'w-2.5 bg-slate-300 hover:bg-slate-400'
              }`}
              aria-label={`Ir a la página ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};