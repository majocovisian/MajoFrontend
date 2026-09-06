// Utilidades compartidas para mostrar adjuntos.
export interface InfoTipoArchivo {
  icon: string;
  color: string;
  label: string;
}

export function getIconoTipo(tipo: string): InfoTipoArchivo {
  if (
    tipo.includes("word") ||
    tipo.includes("document") ||
    tipo.includes("docx") ||
    tipo.includes("doc")
  )
    return { icon: "📘", color: "bg-blue-600", label: "DOC" };

  if (
    tipo.includes("excel") ||
    tipo.includes("sheet") ||
    tipo.includes("xls") ||
    tipo.includes("xlsx")
  )
    return { icon: "📗", color: "bg-green-600", label: "XLS" };

  if (
    tipo.includes("powerpoint") ||
    tipo.includes("presentation") ||
    tipo.includes("ppt")
  )
    return { icon: "📙", color: "bg-orange-600", label: "PPT" }; // ✅ Icono corregido

  if (tipo.includes("pdf"))
    return { icon: "📕", color: "bg-red-600", label: "PDF" };

  if (tipo.includes("zip") || tipo.includes("rar") || tipo.includes("7z"))
    return { icon: "📦", color: "bg-yellow-600", label: "ZIP" };

  if (tipo.includes("text") || tipo.includes("txt"))
    return { icon: "📄", color: "bg-gray-600", label: "TXT" };

  if (tipo.includes("csv"))
    return { icon: "📊", color: "bg-green-700", label: "CSV" };

  // ✅ Agregados para mayor robustez (útil en listas de archivos)
  if (
    tipo.includes("audio") ||
    tipo.includes("mp3") ||
    tipo.includes("wav") ||
    tipo.includes("ogg")
  )
    return { icon: "🎵", color: "bg-purple-600", label: "AUDIO" };

  if (
    tipo.includes("image") ||
    tipo.includes("jpg") ||
    tipo.includes("png") ||
    tipo.includes("webp")
  )
    return { icon: "🖼️", color: "bg-indigo-600", label: "IMG" };

  return {
    icon: "📎",
    color: "bg-gray-500",
    label: tipo.split("/")[1]?.toUpperCase() || "ARCHIVO",
  };
}

export function formatFileSize(bytes: string | number | null | undefined) {
  if (!bytes) return "";
  const n = Number(bytes);
  if (isNaN(n)) return "";

  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;

  // ✅ Como tu backend limita a 25MB, llegar a MB es más que suficiente.
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
