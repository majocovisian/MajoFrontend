"use client";
import * as React from "react";
import { X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ImportanciaNoticia } from "@/types/noticia.types";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: {
        titulo: string;
        descripcion: string;
        importancia: ImportanciaNoticia;
        fechaVencimiento: string;
        imageUrl?: string;
    }) => void;
}

export function ModalCrearAnuncio({ open, onClose, onSave }: Props) {
    const [form, setForm] = React.useState({
        titulo: "",
        descripcion: "",
        importancia: "Media" as ImportanciaNoticia,
        fechaVencimiento: "",
        imageUrl: "",
    });

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const img = new window.Image();
            img.src = reader.result as string;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 1200;
                const scaleFactor = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
                canvas.width = img.width * scaleFactor;
                canvas.height = img.height * scaleFactor;
                const ctx = canvas.getContext("2d");
                ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
                setForm((prev) => ({ ...prev, imageUrl: compressedBase64 }));
            };
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = () => {
        if (!form.titulo.trim() || !form.descripcion.trim() || !form.fechaVencimiento) {
            alert("Por favor, completa todos los campos obligatorios");
            return;
        }
        onSave(form);
        setForm({
            titulo: "",
            descripcion: "",
            importancia: "Media",
            fechaVencimiento: "",
            imageUrl: "",
        });
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between bg-slate-900 dark:bg-slate-950 p-6 text-white">
                    <div>
                        <h2 className="text-2xl font-black uppercase tracking-tighter">Crear Nuevo Anuncio</h2>
                        <p className="mt-1 text-[10px] font-bold uppercase text-slate-400">
                            Define prioridad, fecha de vencimiento e imagen
                        </p>
                    </div>
                    <button onClick={onClose} className="rounded-full bg-white/10 p-2 hover:bg-white/20 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Título del Anuncio *
                        </Label>
                        <Input
                            value={form.titulo}
                            onChange={(e) => setForm((prev) => ({ ...prev, titulo: e.target.value }))}
                            placeholder="Ej: Nueva política de vacaciones"
                            className="h-11 rounded-xl"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Importancia / Prioridad
                            </Label>
                            <select
                                value={form.importancia}
                                onChange={(e) => setForm((prev) => ({ ...prev, importancia: e.target.value as ImportanciaNoticia }))}
                                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-semibold text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-[#0061bd]"
                            >
                                <option value="Alta">Alta - aparece primero</option>
                                <option value="Media">Media</option>
                                <option value="Baja">Baja</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Fecha de Vencimiento *
                            </Label>
                            <Input
                                type="date"
                                value={form.fechaVencimiento}
                                onChange={(e) => setForm((prev) => ({ ...prev, fechaVencimiento: e.target.value }))}
                                className="h-11 rounded-xl"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Descripción del Anuncio *
                        </Label>
                        <Textarea
                            value={form.descripcion}
                            onChange={(e) => setForm((prev) => ({ ...prev, descripcion: e.target.value }))}
                            placeholder="Escribe el contenido del anuncio..."
                            className="min-h-[120px] rounded-xl"
                        />
                    </div>

                    {form.imageUrl && (
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Vista previa de la imagen
                            </Label>
                            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 dark:border-slate-700">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={form.imageUrl}
                                    alt="Vista previa del anuncio"
                                    className="h-48 w-full object-contain"
                                />
                                <button
                                    type="button"
                                    onClick={() => setForm((prev) => ({ ...prev, imageUrl: "" }))}
                                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-red-600"
                                    title="Quitar imagen"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                    <label className="flex cursor-pointer items-center justify-center gap-3 rounded-2xl bg-blue-50 dark:bg-slate-900 p-4 text-[11px] font-black uppercase text-[#004a99] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-slate-800 transition-colors border-2 border-dashed border-blue-200 dark:border-slate-700">
                        <ImageIcon size={16} />
                        {form.imageUrl ? "Cambiar imagen" : "Subir imagen promocional (opcional)"}
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                handleImageUpload(e);
                                e.target.value = "";
                            }}
                        />
                    </label>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                    <Button onClick={onClose} variant="outline" className="h-11 rounded-xl px-7 text-xs font-black uppercase">
                        Cancelar
                    </Button>
                    <Button onClick={handleSubmit} className="h-11 rounded-xl bg-[#004a99] px-8 text-xs font-black uppercase text-white hover:bg-[#0061bd]">
                        Publicar Anuncio
                    </Button>
                </div>
            </div>
        </div>
    );
}