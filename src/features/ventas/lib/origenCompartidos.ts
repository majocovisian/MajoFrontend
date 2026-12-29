export const ORIGENES_COMPARTIDOS = {
  tablas: { href: "/ventas", compartidos: "/ventas/compartidos", volver: "Mis tablas" },
  base: { href: "/bases", compartidos: "/bases/compartidos", volver: "Mi base Vodafone" },
};

export type OrigenCompartidos = keyof typeof ORIGENES_COMPARTIDOS;
