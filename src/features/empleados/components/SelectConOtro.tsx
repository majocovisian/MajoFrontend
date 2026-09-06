"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  otroPlaceholder?: string;
}

export function SelectConOtro({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  otroPlaceholder,
}: Props) {
  const [otroActivo, setOtroActivo] = useState(false);
  // ✅✅ Derivado: si el valor viene de edición y no está en el catálogo → modo "otro"
  const modoOtro =
    otroActivo || (value !== "" && !options.includes(value));

  return (
    <div>
      <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </Label>
      <Select
        value={modoOtro ? "__otro__" : value || undefined}
        onValueChange={(v) => {
          if (v === "__otro__") {
            setOtroActivo(true);
            onChange("");
          } else {
            setOtroActivo(false);
            onChange(v);
          }
        }}
        disabled={disabled}
      >
        <SelectTrigger className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white text-left dark:border-white/10 dark:bg-slate-900">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
          <SelectItem value="__otro__">Otro (escribirlo)</SelectItem>
        </SelectContent>
      </Select>
      {modoOtro && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={otroPlaceholder ?? "Escribe el valor"}
          className="mt-2"
        />
      )}
    </div>
  );
}