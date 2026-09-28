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
        className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0061bd] disabled:cursor-not-allowed disabled:opacity-50 transition-all hover:border-[#004a99]/40 dark:border-slate-700 dark:bg-slate-900"
      >
        <span
          className={`truncate text-xs font-bold ${
            allSelected || selectedCount > 0
              ? "text-slate-900 dark:text-white"
              : "text-slate-400"
          }`}
        >
          {displayText}
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 dark:border-slate-700 dark:bg-slate-800">
          <div className="max-h-64 overflow-y-auto py-1">
            {onToggleAll && (
              <button
                type="button"
                onClick={() => onToggleAll(!allSelected)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-black uppercase text-[#004a99] dark:text-[#5C9DFF] bg-[#004a99]/5 border-b border-slate-100 dark:border-slate-700 dark:bg-[#5C9DFF]/10 transition-colors hover:bg-[#004a99]/10 dark:hover:bg-[#5C9DFF]/20"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    allSelected
                      ? "bg-[#004a99] border-[#004a99]"
                      : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
                  }`}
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
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors text-left hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                    value.includes(option.value)
                      ? "bg-[#004a99] border-[#004a99]"
                      : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900"
                  }`}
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
