"use client";

import { ComisionContainer } from "@/features/comision/components/ComisionContainer";

export default function ComisionPage() {
  return (
    <div className="relative w-full h-full bg-white overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-75 bg-white z-0" />
      <div className="absolute top-75 left-0 w-full h-full bg-white z-0" />
      
      <ComisionContainer />
    </div>
  );
}
