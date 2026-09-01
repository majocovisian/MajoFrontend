"use client";

import { useState, useEffect } from "react";
import { noticiasService } from "@/features/noticias/services/noticiasService";
import type { Noticia, CategoriaNoticia, ImportanciaNoticia } from "@/types/noticia.types";

export default function AdminAnunciosSection() {
  const [anuncios, setAnuncios] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(false);
  const [anuncioSeleccionado, setAnuncioSeleccionado] = useState<Noticia | null>(null);
  const [modoModal, setModoModal] = useState<"ver" | "editar" | "crear" | null>(null);

  // Estado local para los campos del formulario
  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    categoria: "Comunicado RRHH" as CategoriaNoticia,
    importancia: "Media" as ImportanciaNoticia,
    posicion: 1,
    fechaVencimiento: "",
  });

  const cargarAnuncios = async () => {
    try {
      setLoading(true);
      const data = await noticiasService.getNoticias();
      setAnuncios(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarAnuncios();
  }, []);

  const abrirCrear = () => {
    setAnuncioSeleccionado(null);
    setFormData({
      titulo: "",
      descripcion: "",
      categoria: "Comunicado RRHH",
      importancia: "Media",
      posicion: 1,
      fechaVencimiento: "",
    });
    setModoModal("crear");
  };

  const abrirEditar = (anuncio: Noticia) => {
    setAnuncioSeleccionado(anuncio);
    setFormData({
      titulo: anuncio.titulo,
      descripcion: anuncio.descripcion,
      categoria: anuncio.categoria,
      importancia: anuncio.importancia,
      posicion: anuncio.posicion,
      // Convertimos el formato ISO recibido a YYYY-MM-DD para el input date
      fechaVencimiento: anuncio.fechaVencimiento
        ? new Date(anuncio.fechaVencimiento).toISOString().split("T")[0]
        : "",
    });
    setModoModal("editar");
  };

  const abrirVerDetalle = (anuncio: Noticia) => {
    setAnuncioSeleccionado(anuncio);
    setModoModal("ver");
  };

  const handleEliminar = async (id: number) => {
    if (confirm("¿Estás seguro de eliminar este anuncio?")) {
      try {
        await noticiasService.deleteNoticia(id);
        await cargarAnuncios();
      } catch (error) {
        alert("Ocurrió un error al eliminar");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await noticiasService.saveNoticia({
        ...(anuncioSeleccionado?.id ? { id: anuncioSeleccionado.id } : {}),
        ...formData,
      });
      setModoModal(null);
      await cargarAnuncios();
    } catch (error: any) {
      alert(error.message || "Error al guardar el anuncio");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Publicación de Anuncios Internos</h2>
        <button
          onClick={abrirCrear}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
        >
          + Publicar Anuncio
        </button>
      </div>

      {/* TABLA CON SCROLL INDEPENDIENTE */}
      <div className="bg-white rounded-lg border shadow-sm max-h-[480px] overflow-y-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-gray-100 z-10 border-b">
            <tr>
              <th className="p-3 text-sm font-semibold">Pos.</th>
              <th className="p-3 text-sm font-semibold">Título</th>
              <th className="p-3 text-sm font-semibold">Categoría</th>
              <th className="p-3 text-sm font-semibold">Prioridad</th>
              <th className="p-3 text-sm font-semibold">Vencimiento</th>
              <th className="p-3 text-sm font-semibold text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center p-4">Cargando anuncios...</td>
              </tr>
            ) : anuncios.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center p-4">No hay anuncios publicados</td>
              </tr>
            ) : (
              anuncios.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 text-sm">
                  <td className="p-3 font-bold">{item.posicion}</td>
                  <td className="p-3 max-w-[180px] truncate">{item.titulo}</td>
                  <td className="p-3">{item.categoria}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        item.importancia === "Alta"
                          ? "bg-red-100 text-red-700"
                          : item.importancia === "Media"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {item.importancia}
                    </span>
                  </td>
                  <td className="p-3">
                    {item.fechaVencimiento
                      ? new Date(item.fechaVencimiento).toLocaleDateString("es-PE")
                      : "Sin fecha"}
                  </td>
                  <td className="p-3 text-center space-x-2">
                    <button
                      onClick={() => abrirVerDetalle(item)}
                      className="text-gray-600 hover:text-black font-medium"
                    >
                      Ver
                    </button>
                    <button
                      onClick={() => abrirEditar(item)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleEliminar(item.id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CREAR / EDITAR */}
      {(modoModal === "crear" || modoModal === "editar") && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg max-w-md w-full space-y-4 shadow-xl">
            <h3 className="text-lg font-bold">
              {modoModal === "editar" ? "Editar Anuncio" : "Nuevo Anuncio"}
            </h3>

            <input
              type="text"
              placeholder="Título del anuncio"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              className="w-full border p-2 rounded text-sm"
              required
            />

            <textarea
              placeholder="Descripción del anuncio..."
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              className="w-full border p-2 rounded text-sm h-24"
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Prioridad</label>
                <select
                  value={formData.importancia}
                  onChange={(e) => setFormData({ ...formData, importancia: e.target.value as ImportanciaNoticia })}
                  className="w-full border p-2 rounded text-sm"
                >
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Posición</label>
                <input
                  type="number"
                  min="1"
                  value={formData.posicion}
                  onChange={(e) => setFormData({ ...formData, posicion: Number(e.target.value) })}
                  className="w-full border p-2 rounded text-sm"
                />
              </div>
            </div>

            {/* SELECTOR DE CALENDARIO PARA VENCIMIENTO */}
            <div>
              <label className="block text-xs font-semibold mb-1">Fecha de Vencimiento (Calendario)</label>
              <input
                type="date"
                value={formData.fechaVencimiento}
                onChange={(e) => setFormData({ ...formData, fechaVencimiento: e.target.value })}
                className="w-full border p-2 rounded text-sm text-gray-700"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setModoModal(null)}
                className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-100 text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL VER DETALLE */}
      {modoModal === "ver" && anuncioSeleccionado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg max-w-lg w-full space-y-3 shadow-xl">
            <h3 className="text-xl font-bold">{anuncioSeleccionado.titulo}</h3>
            <p className="text-gray-700 text-sm">{anuncioSeleccionado.descripcion}</p>
            <div className="text-xs text-gray-500 border-t pt-2 space-y-1">
              <p><strong>Categoría:</strong> {anuncioSeleccionado.categoria}</p>
              <p><strong>Posición:</strong> {anuncioSeleccionado.posicion}</p>
              <p><strong>Prioridad:</strong> {anuncioSeleccionado.importancia}</p>
              <p>
                <strong>Vence el:</strong>{" "}
                {anuncioSeleccionado.fechaVencimiento
                  ? new Date(anuncioSeleccionado.fechaVencimiento).toLocaleDateString("es-PE")
                  : "Sin fecha limite de vencimiento"}
              </p>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setModoModal(null)}
                className="px-4 py-2 bg-gray-800 text-white rounded text-sm"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}