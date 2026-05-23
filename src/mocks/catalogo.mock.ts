import { OptionItem } from "@/types/catalogo.types";

export const initialOptionsDataMock: Record<string, OptionItem[]> = {
  bancos: [
    { id: 1, name: "BCP" },
    { id: 2, name: "BBVA" },
    { id: 3, name: "Scotiabank" },
    { id: 4, name: "Banco Nacional" },
  ],
  departamentos: [
    { id: 5, name: "Lima" },
    { id: 6, name: "Arequipa" },
    { id: 7, name: "Cusco" },
  ],
  cargos: [
    { id: 8, name: "Supervisor" },
    { id: 9, name: "Ejecutivo" },
  ]
};
