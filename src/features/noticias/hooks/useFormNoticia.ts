import { useState } from "react";
import { Noticia } from "@/types/noticia.types";
import { noticiasService } from "../services/noticiasService";

export function useFormNoticia(onSuccess?: () => void) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitNoticia = async (noticia: Partial<Noticia>) => {
    setIsSubmitting(true);
    try {
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 1000));
      noticiasService.saveNoticia(noticia);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Error al guardar noticia:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  return {
    isSubmitting,
    handleSubmitNoticia,
    handleImageUpload
  };
}
