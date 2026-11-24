import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}

export function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
}: TablePaginationProps) {
  const conSelector = Boolean(onPageSizeChange && pageSizeOptions?.length);
  if (totalItems <= pageSize && !conSelector) return null;

  const firstItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:flex-row">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {conSelector && (
          <label className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            Mostrar
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange?.(Number(e.target.value))}
              className="h-8 cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0061bd] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {pageSizeOptions?.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </select>
            por página
          </label>
        )}
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Mostrando {firstItem}-{lastItem} de {totalItems}
        </p>
      </div>
      <div className={totalPages > 1 ? "flex items-center gap-2" : "hidden"}>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="min-w-24 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
          Página {currentPage} de {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 border-slate-200 dark:border-slate-700 dark:bg-slate-900"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}