// src/data/recibosMock.ts

export interface ReciboHonorarios {
  id: number;
  empleado: string;
  estado: 'Subido' | 'En Proceso' | 'No subido';
  fecha: string;
  fileUrl?: string;
}

export const recibosHonorarios: ReciboHonorarios[] = [
  { id: 1, empleado: "AARON SANCHEZ PINEDA", estado: "Subido", fecha: "19/03/24" },
  { id: 2, empleado: "ANDRE FABRIZZIO LLERENA DELGADO", estado: "En Proceso", fecha: "14/04/24" },
  { id: 3, empleado: "ANDREINA ALESSANDRA RIVADENEYRA QUISPE", estado: "No subido", fecha: "---" },
  { id: 4, empleado: "ARIANA VALENTINA HUACCHA MELGAREJO", estado: "No subido", fecha: "---" },
  { id: 5, empleado: "CARMEN LILIANA BARRERA QUINTERO", estado: "En Proceso", fecha: "20/03/24" },
  { id: 6, empleado: "DANIELLA KARYME CHUQUIVIGUEL SAMAME", estado: "En Proceso", fecha: "20/03/24" },
  { id: 7, empleado: "DOURELYS DEL VALLE NUÑEZ", estado: "En Proceso", fecha: "20/03/24" },
  { id: 8, empleado: "EMILI MAGDI VASQUEZ PEÑA", estado: "En Proceso", fecha: "20/03/24" },
  { id: 9, empleado: "ENRIQUE CORONADO ROJAS", estado: "En Proceso", fecha: "20/03/24" },
  { id: 10, empleado: "LUIS EDUARDO RAMIREZ RIVADENEYRA", estado: "Subido", fecha: "15/03/24" },
];