import * as React from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BannerPrincipal } from "@/types/noticia.types";

interface Props {
  banner: BannerPrincipal;
  onShowBases: () => void;
}

export function NoticiaBanner({ banner, onShowBases }: Props) {
  return (
    <div className="flex-1 relative rounded-[40px] overflow-hidden min-h-[400px] shadow-2xl border-4 border-white text-left">
      <Image src={banner.image} fill unoptimized className="absolute inset-0 object-cover" alt="Banner" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-10 space-y-4">
        <Badge className="bg-yellow-400 text-black font-black text-[12px] uppercase px-4 py-1.5 rounded-full w-fit">{banner.tag}</Badge>
        <h1 className="text-white text-[52px] font-[1000] tracking-tighter leading-none uppercase">{banner.title}</h1>
        <p className="text-gray-200 text-lg font-medium max-w-2xl italic">{banner.description}</p>
        <Button onClick={onShowBases} className="bg-[#0070f3] text-white rounded-2xl px-10 h-14 font-black text-[14px] uppercase mt-2 w-fit">
          {banner.categoria === "Sorteo" ? "Consultar requisitos" : "Ver detalles"}
        </Button>
      </div>
    </div>
  );
}
