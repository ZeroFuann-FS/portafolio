/**
 * Conexiones externas, sin librerías:
 * - Libro de visitas: tabla `portafolio_comentarios` en Supabase (proyecto de Brío). La llave anon es pública;
 *   la seguridad está en las políticas RLS (solo se leen los aprobados y solo se insertan sin aprobar).
 * - Formulario de contacto: tabla `portafolio_mensajes`, solo inserción; se leen en /admin.
 */
const URL_SB = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const LLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
/** Tope de espera por petición: si un servicio no contesta, no deja el formulario colgado. */
const TOPE_MS = 12000;
const cab = () => ({ apikey: LLAVE ?? "", Authorization: `Bearer ${LLAVE ?? ""}`, "Content-Type": "application/json" });

export interface Comentario { id: number; nombre: string; rol: string | null; mensaje: string; estrellas: number | null; creado: string }

export async function leerComentarios(): Promise<Comentario[]> {
  if (!URL_SB || !LLAVE) return [];
  const r = await fetch(`${URL_SB}/rest/v1/portafolio_comentarios?select=id,nombre,rol,mensaje,estrellas,creado&order=creado.desc&limit=30`, { headers: cab() });
  if (!r.ok) throw new Error("No se pudieron leer");
  return r.json();
}

export async function enviarComentario(c: { nombre: string; rol?: string; mensaje: string; estrellas?: number }) {
  if (!URL_SB || !LLAVE) throw new Error("Sin configuración");
  const r = await fetch(`${URL_SB}/rest/v1/portafolio_comentarios`, {
    method: "POST", headers: { ...cab(), Prefer: "return=minimal" },
    body: JSON.stringify({ nombre: c.nombre.trim().slice(0, 60), rol: c.rol?.trim().slice(0, 60) || null, mensaje: c.mensaje.trim().slice(0, 500), estrellas: c.estrellas || null }),
  });
  if (!r.ok) throw new Error("No se pudo enviar");
}

/** Guarda el mensaje en Supabase (tabla portafolio_mensajes, solo inserción). */
export async function guardarMensaje(m: { tipo?: string; nombre: string; contacto: string; empresa?: string; mensaje: string }) {
  if (!URL_SB || !LLAVE) throw new Error("Sin configuración");
  const r = await fetch(`${URL_SB}/rest/v1/portafolio_mensajes`, {
    method: "POST", signal: AbortSignal.timeout(TOPE_MS), headers: { ...cab(), Prefer: "return=minimal" },
    body: JSON.stringify({ origen: "portafolio", tipo: m.tipo?.slice(0, 40) || null, nombre: m.nombre.trim().slice(0, 80), contacto: m.contacto.trim().slice(0, 120), empresa: m.empresa?.trim().slice(0, 80) || null, mensaje: m.mensaje.trim().slice(0, 2000) }),
  });
  if (!r.ok) throw new Error("No se pudo guardar");
}
