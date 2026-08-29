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
        className="flex h-11 w-full items-center justify-between rounded-xl border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all hover:border-[#4e81ee] hover:shadow-md"
      >
        <span
          className={`truncate ${
            allSelected || selectedCount > 0
              ? "text-foreground font-bold"
              : "text-muted-foreground font-bold"
          }`}
        >
          {displayText}
        </span>
        <ChevronDown
          size={16}
          className={`text-muted-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 rounded-xl border border-input bg-background shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-64 overflow-y-auto py-1">
            {onToggleAll && (
              <button
                type="button"
                onClick={() => onToggleAll(!allSelected)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#4e81ee] bg-blue-50/50 border-b border-input transition-colors hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/50"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    allSelected
                      ? "bg-[#4e81ee] border-[#4e81ee]"
                      : "border-input bg-background"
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
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-foreground transition-colors text-left hover:bg-blue-100 hover:text-[#4e81ee] dark:hover:bg-slate-700 dark:hover:text-blue-400"
              >
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                    value.includes(option.value)
                      ? "bg-[#4e81ee] border-[#4e81ee]"
                      : "border-input bg-background"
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
