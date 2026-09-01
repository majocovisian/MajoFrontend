// src/app/api/noticias/route.ts
import { NextResponse } from "next/server";

let cacheNoticias: Record<string, any> = {};
let lastFetchTime: Record<string, number> = {};

const CACHE_DURATION_MS = 60 * 60 * 1000; // 1 hora de caché

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const paisParam = searchParams.get("pais")?.toLowerCase();
  const pais = paisParam === "es" ? "es" : "pe";

  const apiKey = process.env.NEXT_PUBLIC_GNEWS_API_KEY;
  const now = Date.now();

  // Entregar caché si tiene menos de 1 hora para el país seleccionado
  if (cacheNoticias[pais] && now - (lastFetchTime[pais] || 0) < CACHE_DURATION_MS) {
    return NextResponse.json(cacheNoticias[pais]);
  }

  try {
    // 1. Definir términos de búsqueda explícitos según el país elegido
    const busquedaPais = pais === "pe" ? "Perú OR Lima" : "España OR Madrid";
    const queryTerm = `(politica OR economia OR gobierno) AND (${busquedaPais})`;
    const query = encodeURIComponent(queryTerm);

    // 2. Consulta a GNews reforzada con lenguaje y país exacto
    const url = `https://gnews.io/api/v4/search?q=${query}&country=${pais}&lang=es&sortby=publishedAt&max=9&apikey=${apiKey}`;

    const res = await fetch(url);

    if (!res.ok) {
      if (cacheNoticias[pais]) return NextResponse.json(cacheNoticias[pais]);
      return NextResponse.json([], { status: res.status });
    }

    const data = await res.json();
    const articles = data.articles || [];

    // Guardar en la caché aislada del país
    cacheNoticias[pais] = articles;
    lastFetchTime[pais] = now;

    return NextResponse.json(articles);
  } catch (error) {
    return NextResponse.json(cacheNoticias[pais] || [], { status: 500 });
  }
}