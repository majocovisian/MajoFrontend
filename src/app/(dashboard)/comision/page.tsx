"use client";

import { ComisionContainer } from "@/features/comision/components/ComisionContainer";

export default function ComisionPage() {
  return (
    <div className="relative w-full h-full bg-[#f8fafc] overflow-hidden">
      {/* Background elements to match the original gradient/shadow look */}
      <div className="absolute top-0 left-0 w-full h-[300px] bg-gradient-to-br from-[#8ec3f8] to-[#0061bd] opacity-100 z-0" />
      <div className="absolute top-[300px] left-0 w-full h-full bg-[#f8fafc] z-0" />
      
      <ComisionContainer />
    </div>
  );
}
