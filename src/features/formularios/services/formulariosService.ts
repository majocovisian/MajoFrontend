import { catalogosMetaMock, initialOptionsDataMock } from "@/mocks/catalogo.mock";
import type { CatalogosFormularios, OptionItem } from "@/types/catalogo.types";

export const formulariosService = {
  getCatalogos: (): CatalogosFormularios => {
    return initialOptionsDataMock;
  },
  getCatalogosMeta: () => catalogosMetaMock,

  updateCatalogo: async (categoria: string, opciones: OptionItem[]): Promise<void> => {
    console.log(`Guardando cambios en catálogo: ${categoria}`, opciones);
    // Simular persistencia
  }
};
