// src/features/noticias/components/RuletaNoticias.tsx
"use client";

import * as React from "react";
import { noticiasExternasService, type NoticiaExterna } from "../services/noticiasExternasService";

export function RuletaNoticias() {
  const [noticias, setNoticias] = React.useState<NoticiaExterna[]>([]);
  const [pais, setPais] = React.useState<"pe" | "es">("pe");
  const [loading, setLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    let isMounted = true;

    async function cargar() {
      setLoading(true);
      const data = await noticiasExternasService.getNoticiasPorPais(pais);
      if (isMounted) {
        setNoticias(data);
        setLoading(false);
      }
    }

    cargar();

    return () => {
      isMounted = false;
    };
  }, [pais]); // Solo se ejecuta al cambiar de país

  return (
    <div className="bg-white dark:bg-[#151c2c] rounded-3xl p-6 border border-slate-200 dark:border-[#243049] shadow-md text-left">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black uppercase tracking-tight text-slate-800 dark:text-white">
          Noticias Destacadas ({pais === "pe" ? "Perú 🇵🇪" : "España 🇪🇸"})
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setPais("pe")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              pais === "pe"
                ? "bg-[#004a99] text-white"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            🇵🇪 Perú
          </button>
          <button
            onClick={() => setPais("es")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              pais === "es"
                ? "bg-[#004a99] text-white"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            🇪🇸 España
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-8 text-center text-sm font-semibold text-slate-400 animate-pulse">
          Cargando noticias externas...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {noticias.map((item, index) => (
            <a
              key={`${item.url}-${index}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between bg-slate-50 dark:bg-[#0b0f19] p-4 rounded-2xl border border-slate-100 dark:border-[#243049] hover:shadow-lg transition-all"
            >
              <div>
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-36 object-cover rounded-xl mb-3"
                  />
                )}
                <span className="text-[10px] font-black uppercase text-[#0061bd]">
                  {item.source.name}
                </span>
                <h4 className="text-xs font-black text-slate-900 dark:text-white line-clamp-2 mt-1 group-hover:text-[#004a99] transition-colors">
                  {item.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                  {item.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}