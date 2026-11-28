/**
 * GET /api/ocultos?campania=... — lista pública de recuerdos ocultos por moderación.
 * La usa el front para no mostrar esos contenidos; no expone motivos ni reportes.
 */
import type { APIRoute } from 'astro';
import { leerModeracion } from '../../lib/moderacion';
import { campaniaActivaServidor } from '../../lib/admin/registro';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const campania = url.searchParams.get('campania') ?? campaniaActivaServidor();
  const ocultos = leerModeracion()
    .ocultos.filter((o) => o.campania === campania)
    .map((o) => ({ ladrillo: o.ladrillo, cid: o.cid }));
  return new Response(JSON.stringify({ ocultos }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=30' },
  });
};
