// Utilidades compartidas para mostrar adjuntos
export interface InfoTipoArchivo {
  icon: string;
  color: string;
  label: string;
}

export function getIconoTipo(tipo: string): InfoTipoArchivo {
  const t = tipo.toLowerCase();

  // ✅ CATEGORÍA UNIFICADA DE DOCUMENTOS
  // Detecta Word, Excel, PowerPoint, PDF, CSV, TXT y otros documentos de oficina
  if (
    t.includes("word") ||
    t.includes("document") ||
    t.includes("docx") ||
    t.includes("doc") ||
    t.includes("excel") ||
    t.includes("sheet") ||
    t.includes("xls") ||
    t.includes("xlsx") ||
    t.includes("powerpoint") ||
    t.includes("presentation") ||
    t.includes("ppt") ||
    t.includes("pdf") ||
    t.includes("text") ||
    t.includes("txt") ||
    t.includes("csv") ||
    t.includes("rtf") ||
    t.includes("odt") ||
    t.includes("ods")
  ) {
    return {
      icon: "📄", // Icono universal de documento
      color: "bg-blue-600", // Color corporativo profesional
      label: "DOC", // Etiqueta limpia y corta
    };
  }

  // ✅ ARCHIVOS COMPRIMIDOS
  if (
    t.includes("zip") ||
    t.includes("rar") ||
    t.includes("7z") ||
    t.includes("tar") ||
    t.includes("gz")
  ) {
    return { icon: "", color: "bg-yellow-600", label: "ZIP" };
  }

  // ✅ AUDIO
  if (
    t.includes("audio") ||
    t.includes("mp3") ||
    t.includes("wav") ||
    t.includes("ogg") ||
    t.includes("m4a") ||
    t.includes("flac")
  ) {
    return { icon: "🎵", color: "bg-purple-600", label: "AUDIO" };
  }

  // ✅ IMÁGENES
  if (
    t.includes("image") ||
    t.includes("jpg") ||
    t.includes("jpeg") ||
    t.includes("png") ||
    t.includes("webp") ||
    t.includes("gif") ||
    t.includes("svg")
  ) {
    return { icon: "️", color: "bg-indigo-600", label: "IMG" };
  }

  // ✅ FALLBACK GENÉRICO
  return {
    icon: "📎",
    color: "bg-gray-500",
    label: "ARCHIVO",
  };
}

export function formatFileSize(bytes: string | number | null | undefined) {
  if (!bytes) return "";
  const n = Number(bytes);
  if (isNaN(n)) return "";

  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
