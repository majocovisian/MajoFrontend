import * as React from "react";
import { CheckCircle2, Smile, Plus, ThumbsUp, ThumbsDown, XCircle, Trash2, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Chiste } from "@/types/noticia.types";

interface Props {
  jokes: Chiste[];
  onPostJoke: (text: string) => void;
  pendingJokes: Chiste[];
  onApproveJoke: (id: number) => void;
  onRejectJoke: (id: number) => void;
  onDeleteJoke?: (id: number) => void;
  onDeleteAllJokes?: () => void; // <-- Nueva prop para borrar todo
}

export function NoticiaJokes({ 
  jokes, 
  onPostJoke, 
  pendingJokes, 
  onApproveJoke, 
  onRejectJoke,
  onDeleteJoke,
  onDeleteAllJokes
}: Props) {
  const [showJokeForm, setShowJokeForm] = React.useState(false);
  const [jokeInput, setJokeInput] = React.useState("");
  const [showAllJokes, setShowAllJokes] = React.useState(false);
  const [reactions, setReactions] = React.useState<Record<number, { likes: number; dislikes: number }>>({});

  const handleSubmit = () => {
    if (!jokeInput.trim()) return;
    onPostJoke(jokeInput);
    setJokeInput("");
    setShowJokeForm(false);
  };

  const handleReaction = (joke: Chiste, type: "likes" | "dislikes") => {
    setReactions((prev) => {
      const current = prev[joke.id] ?? { likes: joke.likes, dislikes: joke.dislikes };
      return {
        ...prev,
        [joke.id]: {
          ...current,
          [type]: current[type] + 1,
        },
      };
    });
  };

  return (
    <div className="flex-1 space-y-4 text-left">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-[13px] font-[1000] uppercase flex items-center gap-2 text-slate-800">
          <Smile size={20} className="text-[#0089bd]"/> Comunidad de Humor
        </h3>
        <div className="flex items-center gap-2">
          {/* Botón para eliminar todos los chistes (Reinicio mensual) */}
          {onDeleteAllJokes && (jokes.length > 0 || pendingJokes.length > 0) && (
            <Button 
              onClick={onDeleteAllJokes} 
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 rounded-full px-4 h-9 font-black text-[11px] uppercase transition-all"
              title="Vaciar todos los chistes del mes"
            >
              <Trash size={14} className="mr-1.5" /> Limpiar Mes
            </Button>
          )}

          <Button 
            onClick={() => setShowJokeForm(!showJokeForm)} 
            className="bg-[#0089bd] text-white rounded-full px-6 h-9 font-black text-[11px] uppercase shadow-md active:scale-95 transition-all"
          >
            <Plus size={16} className="mr-2" /> {showJokeForm ? "Cerrar" : "Postear un Chiste"}
          </Button>
        </div>
      </div>

      {showJokeForm && (
        <div className="bg-white rounded-[30px] p-6 border-2 border-dashed border-blue-100 shadow-xl animate-in slide-in-from-top-4">
          <textarea 
            value={jokeInput} 
            onChange={(e) => setJokeInput(e.target.value)} 
            placeholder="Escribe algo gracioso..." 
            className="w-full bg-slate-50 rounded-2xl p-4 text-sm outline-none min-h-[100px] mb-3" 
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
            <Button onClick={handleSubmit} className="bg-[#0089bd] text-white uppercase font-black text-[11px] rounded-xl px-8 h-10">
              Enviar chiste
            </Button>
          </div>
        </div>
      )}

      {pendingJokes.length > 0 && (
        <div className="rounded-[30px] border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-[#111827]">
          <p className="mb-3 text-[10px] font-black uppercase tracking-widest text-amber-700 dark:text-amber-300">Revisión admin</p>
          <div className="space-y-3">
            {pendingJokes.map((joke) => (
              <div key={joke.id} className="rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900 relative">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[11px] font-black uppercase text-slate-900 dark:text-white">{joke.author}</p>
                    <p className="mt-2 text-sm font-medium italic text-slate-600 dark:text-slate-200">&quot;{joke.text}&quot;</p>
                    <p className="mt-2 text-[10px] font-bold text-amber-700 dark:text-amber-300">{joke.motivoRevision}</p>
                  </div>
                  
                  {onDeleteJoke && (
                    <button 
                      onClick={() => onDeleteJoke(joke.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-1"
                      title="Eliminar chiste permanentemente"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>

                <div className="mt-3 flex justify-end gap-2">
                  <Button size="sm" variant="outline" className="rounded-full text-red-600" onClick={() => onRejectJoke(joke.id)}>
                    <XCircle className="mr-1 h-4 w-4" /> Rechazar
                  </Button>
                  <Button size="sm" className="rounded-full bg-emerald-600 text-white" onClick={() => onApproveJoke(joke.id)}>
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Publicar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {(showAllJokes ? jokes : jokes.slice(0, 2)).map((joke) => {
          const counts = reactions[joke.id] ?? { likes: joke.likes, dislikes: joke.dislikes };

          return (
          <div key={joke.id} className="bg-white rounded-[30px] p-6 border border-slate-200 shadow-sm relative group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10"><AvatarFallback>{joke.initials}</AvatarFallback></Avatar>
                <div>
                  <p className="text-[12px] font-[1000] text-slate-900 uppercase leading-none">{joke.author}</p>
                  <p className="text-[10px] text-slate-400 font-bold">{joke.ago}</p>
                </div>
              </div>

              {onDeleteJoke && (
                <button 
                  onClick={() => onDeleteJoke(joke.id)}
                  className="text-slate-300 hover:text-red-500 transition-colors p-2"
                  title="Eliminar chiste"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
            
            <p className="text-[13px] text-slate-700 font-medium italic mb-4">&quot;{joke.text}&quot;</p>
            
            <div className="flex items-center gap-4">
              <button onClick={() => handleReaction(joke, "likes")} className="flex items-center gap-1.5 text-slate-400 hover:text-blue-500">
                <ThumbsUp size={16} /> <span className="text-[11px] font-black">{counts.likes}</span>
              </button>
              <button onClick={() => handleReaction(joke, "dislikes")} className="flex items-center gap-1.5 text-slate-400 hover:text-red-500">
                <ThumbsDown size={16} /> <span className="text-[11px] font-black">{counts.dislikes}</span>
              </button>
            </div>
          </div>
          );
        })}
        {jokes.length > 2 && (
          <Button 
            onClick={() => setShowAllJokes(!showAllJokes)} 
            variant="link" 
            className="w-full text-[#0089bd] font-black uppercase text-[11px] hover:no-underline"
          >
            {showAllJokes ? "Ver menos" : `Ver más chistes (${jokes.length - 2})`}
          </Button>
        )}
      </div>
    </div>
  );
}