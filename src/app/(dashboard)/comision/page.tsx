"use client";

import { ComisionContainer } from "@/features/comision/components/ComisionContainer";

export default function ComisionPage() {
  return (
    <div className="relative w-full h-full bg-white overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[300px] bg-white z-0" />
      <div className="absolute top-[300px] left-0 w-full h-full bg-white z-0" />
      
      <ComisionContainer />
    </div>
  );
}
