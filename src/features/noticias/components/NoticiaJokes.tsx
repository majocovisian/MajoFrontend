import * as React from "react";
import { Smile, Plus, ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Chiste } from "@/types/noticia.types";

interface Props {
  jokes: Chiste[];
  onPostJoke: (text: string) => void;
}

export function NoticiaJokes({ jokes, onPostJoke }: Props) {
  const [showJokeForm, setShowJokeForm] = React.useState(false);
  const [jokeInput, setJokeInput] = React.useState("");
  const [showAllJokes, setShowAllJokes] = React.useState(false);

  const handleSubmit = () => {
    if (!jokeInput.trim()) return;
    onPostJoke(jokeInput);
    setJokeInput("");
    setShowJokeForm(false);
  };

  return (
    <div className="flex-1 space-y-4 text-left">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-[13px] font-[1000] uppercase flex items-center gap-2 text-slate-800">
          <Smile size={20} className="text-[#0089bd]"/> Comunidad de Humor
        </h3>
        <Button 
          onClick={() => setShowJokeForm(!showJokeForm)} 
          className="bg-[#0089bd] text-white rounded-full px-6 h-9 font-black text-[11px] uppercase shadow-md active:scale-95 transition-all"
        >
          <Plus size={16} className="mr-2" /> {showJokeForm ? "Cerrar" : "Postear un Chiste"}
        </Button>
      </div>

      {showJokeForm && (
        <div className="bg-white rounded-[30px] p-6 border-2 border-dashed border-blue-100 shadow-xl animate-in slide-in-from-top-4">
          <textarea 
            value={jokeInput} 
            onChange={(e) => setJokeInput(e.target.value)} 
            placeholder="Escribe algo gracioso..." 
            className="w-full bg-slate-50 rounded-2xl p-4 text-sm outline-none min-h-[100px] mb-3" 
          />
          <div className="flex justify-end">
            <Button onClick={handleSubmit} className="bg-[#0089bd] text-white uppercase font-black text-[11px] rounded-xl px-8 h-10">Publicar 🚀</Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {(showAllJokes ? jokes : jokes.slice(0, 2)).map((joke) => (
          <div key={joke.id} className="bg-white rounded-[30px] p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Avatar className="h-10 w-10"><AvatarFallback>{joke.initials}</AvatarFallback></Avatar>
              <div>
                <p className="text-[12px] font-[1000] text-slate-900 uppercase leading-none">{joke.author}</p>
                <p className="text-[10px] text-slate-400 font-bold">{joke.ago}</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-700 font-medium italic mb-4">"{joke.text}"</p>
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-1.5 text-slate-400 hover:text-blue-500"><ThumbsUp size={16} /> <span className="text-[11px] font-black">{joke.likes}</span></button>
              <button className="flex items-center gap-1.5 text-slate-400 hover:text-red-500"><ThumbsDown size={16} /> <span className="text-[11px] font-black">{joke.dislikes}</span></button>
            </div>
          </div>
        ))}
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
