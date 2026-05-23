import { initialOptionsDataMock } from "@/mocks/catalogo.mock";
import { OptionItem } from "@/types/catalogo.types";

export const formulariosService = {
  getCatalogos: (): Record<string, OptionItem[]> => {
    return initialOptionsDataMock;
  },

  updateCatalogo: async (categoria: string, opciones: OptionItem[]): Promise<void> => {
    console.log(`Guardando cambios en catálogo: ${categoria}`, opciones);
    // Simular persistencia
  }
};
