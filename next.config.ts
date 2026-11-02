import type { NextConfig } from "next";

const URLS_RENOMBRADAS: Record<string, string> = {
  "/menu_principal": "/inicio",
  "/reporte_diario": "/reporte-diario",
  "/asistencia": "/control-asistencia",
  "/tiempos": "/horarios-feriados",
  "/comision": "/comisiones",
  "/exportar": "/reportes",
  "/formularios": "/formularios-rrhh",
};

const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(URLS_RENOMBRADAS).flatMap(([origen, destino]) => [
      { source: origen, destination: destino, permanent: false },
      { source: `${origen}/:path*`, destination: `${destino}/:path*`, permanent: false },
    ]);
  },
  reactCompiler: true,
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api.majocovisian.es",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
