/**
 * Moderación de recuerdos: reportes del público y lista de recuerdos ocultos.
 * Vive en frontend/data/moderacion.json (gitignored): escritura atómica, sin IPs
 * ni datos personales de quien reporta. Ocultar NO borra nada de IPFS ni de la red:
 * solo hace que esta web deje de mostrar el recuerdo.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';

const ARCHIVO = join(process.cwd(), 'data', 'moderacion.json');

export const MOTIVOS = ['datos-personales', 'menores', 'ofensivo', 'intimo', 'spam', 'otro'] as const;
export type Motivo = (typeof MOTIVOS)[number];

export interface Reporte {
  id: string;
  campania: string;
  ladrillo: number;
  cid: string;
  motivo: Motivo;
  detalle?: string;
  creado: number;
}

export interface Oculto {
  campania: string;
  ladrillo: number;
  cid: string;
  motivo: Motivo;
  creado: number;
}

interface Moderacion {
  reportes: Reporte[];
  ocultos: Oculto[];
}

function vacia(): Moderacion {
  return { reportes: [], ocultos: [] };
}

export function leerModeracion(): Moderacion {
  try {
    if (existsSync(ARCHIVO)) {
      const crudo = JSON.parse(readFileSync(ARCHIVO, 'utf-8')) as Moderacion;
      if (crudo && typeof crudo === 'object') {
        return {
          reportes: Array.isArray(crudo.reportes) ? crudo.reportes : [],
          ocultos: Array.isArray(crudo.ocultos) ? crudo.ocultos : [],
        };
      }
    }
  } catch {
    // archivo roto: arranca vacío (no se pierde nada on-chain; los ocultos se pueden rehacer)
  }
  return vacia();
}

function guardarModeracion(datos: Moderacion): void {
  mkdirSync(dirname(ARCHIVO), { recursive: true });
  const temporal = `${ARCHIVO}.tmp`;
  writeFileSync(temporal, JSON.stringify(datos, null, 2));
  renameSync(temporal, ARCHIVO);
}

export function agregarReporte(entrada: Omit<Reporte, 'id' | 'creado'>): Reporte {
  const datos = leerModeracion();
  const reporte: Reporte = { ...entrada, id: randomBytes(8).toString('hex'), creado: Math.floor(Date.now() / 1000) };
  datos.reportes.push(reporte);
  guardarModeracion(datos);
  return reporte;
}

function mismoRecuerdo(a: { campania: string; ladrillo: number; cid: string }, campania: string, ladrillo: number, cid: string): boolean {
  return a.campania === campania && a.ladrillo === ladrillo && a.cid === cid;
}

/** Oculta el recuerdo y da por atendidos los reportes que le corresponden. */
export function ocultar(campania: string, ladrillo: number, cid: string, motivo: Motivo): void {
  const datos = leerModeracion();
  if (!datos.ocultos.some((o) => mismoRecuerdo(o, campania, ladrillo, cid))) {
    datos.ocultos.push({ campania, ladrillo, cid, motivo, creado: Math.floor(Date.now() / 1000) });
  }
  datos.reportes = datos.reportes.filter((r) => !mismoRecuerdo(r, campania, ladrillo, cid));
  guardarModeracion(datos);
}

export function restaurar(campania: string, ladrillo: number, cid: string): boolean {
  const datos = leerModeracion();
  const antes = datos.ocultos.length;
  datos.ocultos = datos.ocultos.filter((o) => !mismoRecuerdo(o, campania, ladrillo, cid));
  if (datos.ocultos.length === antes) return false;
  guardarModeracion(datos);
  return true;
}

/** Descarta los reportes de un recuerdo sin ocultarlo. */
export function descartar(campania: string, ladrillo: number, cid: string): boolean {
  const datos = leerModeracion();
  const antes = datos.reportes.length;
  datos.reportes = datos.reportes.filter((r) => !mismoRecuerdo(r, campania, ladrillo, cid));
  if (datos.reportes.length === antes) return false;
  guardarModeracion(datos);
  return true;
}

export function estaOculto(campania: string, ladrillo: number, cid: string): boolean {
  return leerModeracion().ocultos.some((o) => mismoRecuerdo(o, campania, ladrillo, cid));
}

/** Mapa ladrillo → true para los ocultos de una campaña (para marcar listados server-side). */
export function ocultosDeCampania(campania: string): Map<number, string> {
  const mapa = new Map<number, string>();
  for (const o of leerModeracion().ocultos) {
    if (o.campania === campania) mapa.set(o.ladrillo, o.cid);
  }
  return mapa;
}

export function esMotivo(valor: unknown): valor is Motivo {
  return typeof valor === 'string' && (MOTIVOS as readonly string[]).includes(valor);
}

/** Formato plausible de CID (v0 tipo Qm… o v1 tipo bafy…): alfanumérico razonable. */
export function esCidPlausible(valor: unknown): valor is string {
  return typeof valor === 'string' && /^[a-zA-Z0-9]{20,120}$/.test(valor);
}
