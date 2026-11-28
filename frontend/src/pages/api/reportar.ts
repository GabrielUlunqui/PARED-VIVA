/**
 * POST /api/reportar — reporte público de un recuerdo.
 * No guarda IP ni datos de quien reporta: la dirección IP solo vive en memoria
 * para el rate limit (5 por minuto) y nunca se escribe en disco.
 */
import type { APIRoute } from 'astro';
import { datos } from '../../lib/datos';
import { campaniaActivaServidor } from '../../lib/admin/registro';
import { agregarReporte, esCidPlausible, esMotivo } from '../../lib/moderacion';

export const prerender = false;

const VENTANA_MS = 60 * 1000;
const MAX_POR_MINUTO = 5;
const MAX_DETALLE = 300;

const pedidos = new Map<string, number[]>();

function limiteSuperado(ip: string): boolean {
  const ahora = Date.now();
  const lista = (pedidos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  const superado = lista.length >= MAX_POR_MINUTO;
  if (!superado) lista.push(ahora);
  pedidos.set(ip, lista);
  // limpieza oportunista para que el mapa no crezca sin límite
  if (pedidos.size > 1000) {
    for (const [clave, ts] of pedidos) if (!ts.some((t) => ahora - t < VENTANA_MS)) pedidos.delete(clave);
  }
  return superado;
}

function responder(cuerpo: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } });
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (limiteSuperado(clientAddress)) {
    return responder({ error: 'Mandaste varios reportes seguidos. Probá de nuevo en un minuto.' }, 429);
  }
  const cuerpo = (await request.json().catch(() => ({}))) as { ladrillo?: unknown; cid?: unknown; motivo?: unknown; detalle?: unknown };

  let total = 0;
  try {
    const campania = await datos.obtenerCampania();
    total = campania.filas * campania.columnas;
  } catch {
    return responder({ error: 'No se pudo leer la pared en este momento. Probá de nuevo en unos segundos.' }, 503);
  }

  const ladrillo = typeof cuerpo.ladrillo === 'string' ? Number(cuerpo.ladrillo) : cuerpo.ladrillo;
  if (typeof ladrillo !== 'number' || !Number.isInteger(ladrillo) || ladrillo < 0 || ladrillo >= total) {
    return responder({ error: 'El número de ladrillo no existe en esta pared.' }, 400);
  }
  if (!esCidPlausible(cuerpo.cid)) {
    return responder({ error: 'La huella del recuerdo no tiene un formato válido.' }, 400);
  }
  // El cid tiene que ser el del recuerdo real del ladrillo: así el admin puede
  // ocultar sin ambigüedad y nadie reporta recuerdos inventados.
  try {
    const datosLadrillo = await datos.obtenerLadrillo(ladrillo);
    if (!datosLadrillo) {
      return responder({ error: 'Ese ladrillo todavía no tiene un recuerdo para reportar.' }, 400);
    }
    if (datosLadrillo.recuerdoCid !== cuerpo.cid) {
      return responder({ error: 'La huella no coincide con el recuerdo de ese ladrillo.' }, 400);
    }
  } catch {
    return responder({ error: 'No se pudo verificar el recuerdo en la red. Probá de nuevo en unos segundos.' }, 503);
  }
  if (!esMotivo(cuerpo.motivo)) {
    return responder({ error: 'Elegí un motivo de la lista.' }, 400);
  }
  let detalle: string | undefined;
  if (typeof cuerpo.detalle === 'string' && cuerpo.detalle.trim()) {
    detalle = cuerpo.detalle.trim().slice(0, MAX_DETALLE);
    if (cuerpo.detalle.trim().length > MAX_DETALLE) {
      return responder({ error: `El detalle puede tener hasta ${MAX_DETALLE} caracteres.` }, 400);
    }
  }

  agregarReporte({ campania: campaniaActivaServidor(), ladrillo, cid: cuerpo.cid, motivo: cuerpo.motivo, ...(detalle ? { detalle } : {}) });
  return responder({ ok: true, mensaje: 'Gracias por avisar. Un administrador va a revisar el recuerdo.' });
};
