import { EntradaRanking } from "@/types/ranking.types";

export const asistenciaRankingMock: EntradaRanking[] = [
  { pos: 1, nombre: "Carlos Ruiz", valor: "100%", area: "Ventas", pct: 100, avatar: "CR" },
  { pos: 2, nombre: "Ana Belén", valor: "98%", area: "Marketing", pct: 98, avatar: "AB" },
  { pos: 3, nombre: "Luis Sosa", valor: "97%", area: "IT", pct: 97, avatar: "LS" },
  { pos: 4, nombre: "Marta Gómez", valor: "95%", area: "RH", pct: 95, avatar: "MG" },
  { pos: 5, nombre: "Jorge Rivas", valor: "94%", area: "Logística", pct: 94, avatar: "JR" },
  { pos: 6, nombre: "Elena Sanz", valor: "93%", area: "Ventas", pct: 93, avatar: "ES" },
  { pos: 7, nombre: "Pedro Torres", valor: "91%", area: "IT", pct: 91, avatar: "PT" },
  { pos: 8, nombre: "Sofía Méndez", valor: "90%", area: "Marketing", pct: 90, avatar: "SM" },
];

export const ventasRankingMock: EntradaRanking[] = [
  { pos: 1, nombre: "Roberto Díaz", valor: "$12,450", area: "Ventas Directas", pct: 100, avatar: "RD" },
  { pos: 2, nombre: "Sandra Ruiz", valor: "$10,200", area: "Cuentas Clave", pct: 82, avatar: "SR" },
  { pos: 3, nombre: "Mateo López", valor: "$9,850", area: "Ventas Directas", pct: 79, avatar: "ML" },
  { pos: 4, nombre: "Lucía Marín", valor: "$8,200", area: "Marketing", pct: 66, avatar: "LM" },
  { pos: 5, nombre: "Daniel G.", valor: "$7,400", area: "Ventas Directas", pct: 59, avatar: "DG" },
  { pos: 6, nombre: "Julia Chen", valor: "$6,900", area: "Cuentas Clave", pct: 55, avatar: "JC" },
  { pos: 7, nombre: "Camila Vega", valor: "$6,100", area: "Ventas", pct: 49, avatar: "CV" },
  { pos: 8, nombre: "Andrés Mora", valor: "$5,500", area: "Cuentas Clave", pct: 44, avatar: "AM" },
];
