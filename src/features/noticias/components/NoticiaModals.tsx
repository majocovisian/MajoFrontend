import * as React from "react";
import { ImageIcon, Trophy, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BannerPrincipal, CategoriaNoticia, ImportanciaNoticia, Noticia } from "@/types/noticia.types";

interface BasesModalProps {
  onClose: () => void;
  banner: BannerPrincipal;
}

export function BasesModal({ onClose, banner }: BasesModalProps) {
  return (
    <RequirementsModal
      title={banner.title}
      category={banner.categoria}
      description={banner.description}
      requisitos={banner.requisitos ?? []}
      onClose={onClose}
    />
  );
}

interface RequirementsModalProps {
  title: string;
  category: string;
  description: string;
  requisitos: string[];
  onClose: () => void;
}

export function RequirementsModal({ title, category, description, requisitos, onClose }: RequirementsModalProps) {
  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-[34px] bg-white shadow-2xl dark:bg-[#111827]">
        <div className="relative bg-[#004a99] p-7 text-left text-white">
          <button title="Cerrar modal" onClick={onClose} className="absolute right-5 top-5 rounded-full bg-white/10 p-2 hover:bg-white/20">
            <X size={20} />
          </button>
          <div className="mb-2 flex items-center gap-4">
            <Trophy className="text-yellow-400" size={30} />
            <h2 className="text-2xl font-black uppercase leading-none tracking-tighter">{category}</h2>
          </div>
          <p className="max-w-xl text-sm font-semibold text-blue-100">{title}</p>
        </div>
        <div className="space-y-5 p-7 text-left">
          <p className="text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-300">{description}</p>
          <div className="grid gap-3">
            {(requisitos.length ? requisitos : ["Sin requisitos adicionales registrados."]).map((req, index) => (
              <div key={`${req}-${index}`} className="flex gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-xs font-black text-[#004a99]">{index + 1}</div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{req}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end border-t bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900">
          <Button onClick={onClose} className="h-10 rounded-xl bg-slate-900 px-8 text-[11px] font-black uppercase text-white dark:bg-[#004a99]">Entendido</Button>
        </div>
      </div>
    </div>
  );
}

interface BannerEditorProps {
  onClose: () => void;
  banner: BannerPrincipal;
  setBanner: (b: BannerPrincipal) => void;
  categorias: readonly { value: CategoriaNoticia; color: string }[];
}

export function BannerEditorModal({ onClose, banner, setBanner, categorias }: BannerEditorProps) {
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setBanner({ ...banner, image: reader.result as string });
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-6 backdrop-blur-md">
      <div className="w-full max-w-2xl overflow-hidden rounded-[34px] bg-white shadow-2xl dark:bg-[#111827]">
        <ModalHeader title="Editar banner principal" subtitle="La noticia destacada ocupa la primera vista" onClose={onClose} />
        <div className="space-y-4 bg-slate-50 p-7 text-left dark:bg-slate-950">
          <Input value={banner.title} onChange={(event) => setBanner({ ...banner, title: event.target.value })} placeholder="Título principal" />
          <Textarea value={banner.description} onChange={(event) => setBanner({ ...banner, description: event.target.value })} placeholder="Descripción" />
          <NativeSelect value={banner.categoria} onChange={(value) => setBanner({ ...banner, categoria: value as CategoriaNoticia, tag: value.toUpperCase() })}>
            {categorias.map((cat) => <option key={cat.value} value={cat.value}>{cat.value}</option>)}
          </NativeSelect>
          <Textarea value={(banner.requisitos ?? []).join("\n")} onChange={(event) => setBanner({ ...banner, requisitos: event.target.value.split("\n").map((item) => item.trim()).filter(Boolean) })} placeholder="Requisitos, uno por línea" />
          <label className="flex cursor-pointer items-center justify-center gap-3 rounded-2xl bg-slate-900 p-4 text-[11px] font-black uppercase text-white hover:bg-slate-800">
            <Upload size={18} /> Cambiar imagen
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>
        <ModalFooter onClose={onClose} />
      </div>
    </div>
  );
}

interface AdminModalProps {
  onClose: () => void;
  categorias?: readonly { value: CategoriaNoticia; color: string }[];
  onSave: (noticia: Omit<Noticia, "id" | "tipo" | "activa" | "createdAt"> | Noticia) => void;
  noticia?: Noticia | null;
  fallbackImage: string;
}

export function AdminNoticiasModal({ onClose, onSave, noticia, fallbackImage }: AdminModalProps) {
  const [form, setForm] = React.useState({
    titulo: noticia?.titulo ?? "",
    descripcion: noticia?.descripcion ?? "",
    imageUrl: noticia?.imageUrl ?? "",
    importancia: noticia?.importancia ?? ("Media" as ImportanciaNoticia),
    posicion: noticia?.posicion ?? 1,
    fechaVencimiento: noticia?.fechaVencimiento
      ? new Date(noticia.fechaVencimiento).toISOString().split("T")[0]
      : "",
  });

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.src = reader.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1000; // Ancho máximo conservando calidad alta
        const scaleFactor = MAX_WIDTH / img.width;

        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleFactor;

        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Comprime la imagen a JPEG al 70% de calidad
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
        setForm((prev) => ({ ...prev, imageUrl: compressedBase64 }));
      };
    };
    reader.readAsDataURL(file);
  };

  const saveNews = () => {
   if (
      !form.titulo.trim() || 
      !form.descripcion.trim() || 
      !form.importancia || 
      !form.posicion || 
      !form.fechaVencimiento
    ) {
      alert("Por favor, completa todos los campos obligatorios antes de publicar el anuncio.");
      return;
    }
    // CONSTRUIMOS UN PAYLOAD LIMPIO SIN 'categoria' NI 'requisitos'
    const cleanData = {
      titulo: form.titulo.trim(),
      descripcion: form.descripcion.trim(),
      imageUrl: form.imageUrl || fallbackImage,
      importancia: form.importancia,
      posicion: Number(form.posicion) || 1,
      fechaVencimiento: form.fechaVencimiento ? form.fechaVencimiento : null,
    };

    if (noticia) {
      // Caso Edición: pasamos la Noticia con su id obligatorio
      const updatedNoticia: Noticia = {
        ...noticia,
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        imageUrl: form.imageUrl || fallbackImage,
        importancia: form.importancia,
        posicion: Number(form.posicion) || 1,
        fechaVencimiento: form.fechaVencimiento ? form.fechaVencimiento : null,
      };
      onSave(updatedNoticia);
    } else {
      // Caso Creación: Omitimos por completo el id
      const newNoticia = {
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        imageUrl: form.imageUrl || fallbackImage,
        importancia: form.importancia,
        posicion: Number(form.posicion) || 1,
        fechaVencimiento: form.fechaVencimiento ? form.fechaVencimiento : null,
      };
      onSave(newNoticia as Omit<Noticia, "id" | "tipo" | "activa" | "createdAt">);
    }

    onClose();
  };
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-6 backdrop-blur-md">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[34px] bg-white shadow-2xl dark:bg-[#111827]">
        <ModalHeader
          title={noticia ? "Editar Anuncio" : "Crear nuevo Anuncio"}
          subtitle="Define prioridad, orden, fecha de vencimiento e imagen"
          onClose={onClose}
        />
        <div className="grid gap-5 overflow-y-auto bg-slate-50 p-7 text-left dark:bg-slate-950 md:grid-cols-2">

          <Field label="Título del Anuncio">
            <Input
              value={form.titulo}
              onChange={(event) => setForm((prev) => ({ ...prev, titulo: event.target.value }))}
              placeholder="Título del anuncio"
            />
          </Field>

          <Field label="Importancia / Prioridad">
            <NativeSelect
              value={form.importancia}
              onChange={(value) => setForm((prev) => ({ ...prev, importancia: value as ImportanciaNoticia }))}
            >
              <option value="Alta">Alta - aparece primero</option>
              <option value="Media">Media</option>
              <option value="Baja">Baja</option>
            </NativeSelect>
          </Field>

          <Field label="Posición">
            <Input
              type="number"
              min={1}
              value={form.posicion}
              onChange={(event) => setForm((prev) => ({ ...prev, posicion: Number(event.target.value) }))}
              placeholder="1"
            />
          </Field>

          {/* SELECTOR DE FECHA CON CALENDARIO */}
          <Field label="Fecha de Vencimiento">
            <Input
              type="date"
              value={form.fechaVencimiento}
              onChange={(event) => setForm((prev) => ({ ...prev, fechaVencimiento: event.target.value }))}
              className="w-full text-slate-700 dark:text-white"
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Descripción del Anuncio">
              <Textarea
                value={form.descripcion}
                onChange={(event) => setForm((prev) => ({ ...prev, descripcion: event.target.value }))}
                placeholder="Escribe el contenido del anuncio..."
                className="min-h-28"
              />
            </Field>
          </div>

          <label className="md:col-span-2 flex cursor-pointer items-center justify-center gap-3 rounded-2xl bg-blue-50 p-4 text-[11px] font-black uppercase text-[#004a99] hover:bg-blue-100 dark:bg-slate-900 dark:text-blue-200">
            <ImageIcon size={16} /> {form.imageUrl ? "Imagen cargada" : "Subir imagen promocional"}
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
          <Button onClick={onClose} variant="outline" className="h-11 rounded-2xl px-7 text-xs font-black uppercase">
            Cancelar
          </Button>
          <Button onClick={saveNews} className="h-11 rounded-2xl bg-[#004a99] px-8 text-xs font-black uppercase text-white hover:bg-[#0061bd]">
            {noticia ? "Guardar cambios" : "Publicar Anuncio"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ModalHeader({ title, subtitle, onClose }: { title: string; subtitle: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between bg-slate-900 p-7 text-left text-white dark:bg-[#0b1220]">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tighter">{title}</h2>
        <p className="mt-1 text-[10px] font-bold uppercase text-slate-400">{subtitle}</p>
      </div>
      <button title="Cerrar editor" onClick={onClose} className="rounded-full bg-white/10 p-2 hover:bg-white/20">
        <X size={24} />
      </button>
    </div>
  );
}

function ModalFooter({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex justify-end border-t bg-white p-5 dark:border-slate-700 dark:bg-[#111827]">
      <Button onClick={onClose} className="h-11 rounded-2xl bg-slate-900 px-8 text-xs font-black uppercase text-white dark:bg-[#004a99]">Guardar</Button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">{label}</Label>
      {children}
    </div>
  );
}

function NativeSelect({ value, onChange, children }: { value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none ring-offset-white focus:ring-2 focus:ring-[#004a99] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
    >
      {children}
    </select>
  );
}
