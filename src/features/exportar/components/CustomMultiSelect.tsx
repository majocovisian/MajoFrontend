import * as React from "react";
import { ChevronDown, Check } from "lucide-react";

interface Option {
  value: string;
  label: string;
  color?: string;
}

interface CustomMultiSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
  options: Option[];
  placeholder?: string;
  allSelected?: boolean;
  onToggleAll?: (checked: boolean) => void;
  renderOptionLabel?: (option: Option) => React.ReactNode;
}

export function CustomMultiSelect({
  value,
  onChange,
  options,
  placeholder = "Seleccionar",
  allSelected = false,
  onToggleAll,
  renderOptionLabel,
}: CustomMultiSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const selectedCount = value.length;
  const displayText = allSelected
    ? "TODOS LOS EMPLEADOS"
    : selectedCount === 0
      ? placeholder
      : `${selectedCount} SELECCIONADO(S)`;

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:border-[#4e81ee] focus:outline-none focus:ring-2 focus:ring-[#4e81ee]/20 transition-all"
      >
        <span
          className={`truncate ${allSelected || selectedCount > 0 ? "text-slate-800" : "text-slate-400"}`}
        >
          {displayText}
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-64 overflow-y-auto py-1">
            {onToggleAll && (
              <button
                type="button"
                onClick={() => onToggleAll(!allSelected)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#4e81ee] bg-blue-50/50 hover:bg-blue-50 border-b border-slate-100 transition-colors"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${allSelected ? "bg-[#4e81ee] border-[#4e81ee]" : "border-slate-300 bg-white"}`}
                >
                  {allSelected && <Check size={12} className="text-white" />}
                </div>
                <span>TODOS LOS EMPLEADOS</span>
              </button>
            )}
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleOption(option.value)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium hover:bg-slate-50 transition-colors text-left"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${value.includes(option.value) ? "bg-[#4e81ee] border-[#4e81ee]" : "border-slate-300 bg-white"}`}
                >
                  {value.includes(option.value) && (
                    <Check size={12} className="text-white" />
                  )}
                </div>
                <span className="truncate">
                  {renderOptionLabel ? renderOptionLabel(option) : option.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
