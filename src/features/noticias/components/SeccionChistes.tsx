"use client";
import * as React from "react";
import { Smile, Plus, ThumbsUp, ThumbsDown, Trash2, Settings, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Chiste } from "@/types/noticia.types";
import { noticiasService } from "@/features/noticias/services/noticiasService";

interface Props {
    jokes: Chiste[];
    pendingJokes: Chiste[];
    onPostJoke: (text: string) => void;
    onApproveJoke?: (id: number) => void;
    onRejectJoke?: (id: number) => void;
    onDeleteJoke?: (id: number) => void;
    onOpenGestion?: () => void;
    onOpenSolicitudes?: () => void;
    userRole: string;
}

export function SeccionChistes({
    jokes, pendingJokes, onPostJoke, onApproveJoke, onRejectJoke, onDeleteJoke, onOpenGestion, onOpenSolicitudes, userRole
}: Props) {
    const [showJokeForm, setShowJokeForm] = React.useState(false);
    const [jokeInput, setJokeInput] = React.useState("");

    const isAdmin = userRole === "admin";

    const handleCancel = () => {
        setJokeInput("");
        setShowJokeForm(false);
    };

    const handleSubmit = () => {
        if (!jokeInput.trim()) return;
        onPostJoke(jokeInput);
        setJokeInput("");
        setShowJokeForm(false);
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-lg">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-black uppercase flex items-center gap-2 text-slate-800 dark:text-white">
                    <Smile size={24} className="text-[#0089bd]" /> Comunidad de Humor
                </h3>
                <div className="flex items-center gap-2">
                    {isAdmin && pendingJokes.length > 0 && (
                        <Button onClick={onOpenSolicitudes} variant="outline" className="h-9 rounded-xl border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-xs font-black uppercase relative">
                            <Clock size={14} className="mr-1.5" /> Solicitudes
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">{pendingJokes.length}</span>
                        </Button>
                    )}
                    {isAdmin && (
                        <Button onClick={onOpenGestion} variant="outline" className="h-9 rounded-xl border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-black uppercase">
                            <Settings size={14} className="mr-1.5" /> Gestionar
                        </Button>
                    )}
                    <Button onClick={() => setShowJokeForm(!showJokeForm)} className="bg-[#004a99] text-white rounded-xl px-4 h-9 font-black text-xs uppercase shadow-md hover:bg-[#0061bd]">
                        <Plus size={14} className="mr-1.5" /> {showJokeForm ? "Cerrar" : "Postear"}
                    </Button>
                </div>
            </div>

            {/* Formulario */}
            {showJokeForm && (
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-5 border-2 border-dashed border-blue-200 dark:border-blue-800 mb-6 animate-in slide-in-from-top-2">
                    <textarea value={jokeInput} onChange={(e) => setJokeInput(e.target.value)} placeholder="Escribe algo gracioso..." className="w-full bg-white dark:bg-slate-900 rounded-xl p-4 text-sm outline-none min-h-[100px] mb-3 border border-slate-200 dark:border-slate-700" />
                    <div className="flex justify-end gap-2">
                        <Button onClick={handleCancel} variant="outline" className="uppercase font-black text-xs rounded-xl px-6 h-10">Cancelar</Button>
                        <Button onClick={handleSubmit} className="bg-[#0089bd] text-white uppercase font-black text-xs rounded-xl px-6 h-10">Enviar chiste</Button>
                    </div>
                </div>
            )}

            {/* Lista de chistes */}
            <div className="space-y-4">
                {jokes.length > 0 ? (
                    jokes.map((joke) => {
                        // ✅ Extrae el nombre real que envía el backend
                        const autor = (joke as any).author || "Usuario";
                        const initials = (joke as any).initials || autor.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

                        return (
                            <div key={joke.id} className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10 bg-gradient-to-br from-[#004a99] to-[#0089bd]">
                                            <AvatarFallback className="text-white font-black text-xs">{initials}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-xs font-black text-slate-900 dark:text-white uppercase">{autor}</p>
                                            <p className="text-[10px] text-slate-400 font-bold">{joke.ago || "Reciente"}</p>
                                        </div>
                                    </div>
                                    {isAdmin && onDeleteJoke && (
                                        <button onClick={() => onDeleteJoke(joke.id)} className="text-slate-300 hover:text-red-500 transition-colors p-2" title="Eliminar"><Trash2 size={16} /></button>
                                    )}
                                </div>
                                <p className="text-sm text-slate-700 dark:text-slate-200 font-medium italic mb-4">"{joke.text}"</p>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-12 text-slate-400">
                        <Smile size={48} className="mx-auto mb-3 opacity-50" />
                        <p className="text-sm font-bold">Aún no hay chistes publicados</p>
                    </div>
                )}
            </div>
        </div>
    );
}