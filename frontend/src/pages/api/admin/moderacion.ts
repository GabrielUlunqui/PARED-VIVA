/**
 * /api/admin/moderacion — gestión de reportes y ocultos (solo con sesión de admin).
 * GET → { reportes, ocultos }; POST { accion: ocultar|restaurar|descartar, campania, ladrillo, cid, motivo? }
 */
import type { APIRoute } from 'astro';
import { adminHabilitado, json, noExiste, rechazoSiNoAdmin } from '../../../lib/admin/guard';
import { descartar, esCidPlausible, esMotivo, leerModeracion, ocultar, restaurar } from '../../../lib/moderacion';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  if (!adminHabilitado()) return noExiste();
  const rechazo = rechazoSiNoAdmin(request);
  if (rechazo) return rechazo;
  const datos = leerModeracion();
  return json({ reportes: datos.reportes, ocultos: datos.ocultos });
};

export const POST: APIRoute = async ({ request }) => {
  if (!adminHabilitado()) return noExiste();
  const rechazo = rechazoSiNoAdmin(request);
  if (rechazo) return rechazo;
  const cuerpo = (await request.json().catch(() => ({}))) as {
    accion?: unknown;
    campania?: unknown;
    ladrillo?: unknown;
    cid?: unknown;
    motivo?: unknown;
  };
  if (cuerpo.accion !== 'ocultar' && cuerpo.accion !== 'restaurar' && cuerpo.accion !== 'descartar') {
    return json({ error: 'La acción tiene que ser ocultar, restaurar o descartar.' }, 400);
  }
  if (typeof cuerpo.campania !== 'string' || !cuerpo.campania) {
    return json({ error: 'Falta la campaña del recuerdo.' }, 400);
  }
  const ladrillo = typeof cuerpo.ladrillo === 'string' ? Number(cuerpo.ladrillo) : cuerpo.ladrillo;
  if (typeof ladrillo !== 'number' || !Number.isInteger(ladrillo) || ladrillo < 0) {
    return json({ error: 'El número de ladrillo no es válido.' }, 400);
  }
  if (!esCidPlausible(cuerpo.cid)) {
    return json({ error: 'La huella del recuerdo no tiene un formato válido.' }, 400);
  }

  if (cuerpo.accion === 'ocultar') {
    if (!esMotivo(cuerpo.motivo)) {
      return json({ error: 'Elegí un motivo de la lista para ocultar.' }, 400);
    }
    ocultar(cuerpo.campania, ladrillo, cuerpo.cid, cuerpo.motivo);
    return json({ ok: true });
  }
  if (cuerpo.accion === 'restaurar') {
    if (!restaurar(cuerpo.campania, ladrillo, cuerpo.cid)) {
      return json({ error: 'Ese recuerdo no estaba oculto.' }, 404);
    }
    return json({ ok: true });
  }
  if (!descartar(cuerpo.campania, ladrillo, cuerpo.cid)) {
    return json({ error: 'No había reportes de ese recuerdo.' }, 404);
  }
  return json({ ok: true });
};
