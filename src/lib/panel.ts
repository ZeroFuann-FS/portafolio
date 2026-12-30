/* Datos del panel privado: lee y cambia mensajes y reseñas. Las reglas de Supabase solo dejan pasar a administradores. */
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

export const sb = createClient(import.meta.env.VITE_SUPABASE_URL as string, import.meta.env.VITE_SUPABASE_ANON_KEY as string, {
  auth: { storageKey: "zf-admin", persistSession: true, detectSessionInUrl: true },
});

export interface Resena { id: number; nombre: string; rol: string | null; mensaje: string; estrellas: number | null; aprobado: boolean; creado: string }
export interface Mensaje { id: number; origen: "portafolio" | "servicios"; tipo: string | null; nombre: string; contacto: string; empresa: string | null; mensaje: string; atendido: boolean; creado: string }
export interface Aviso { texto: string; deshacer?: () => void }
type Tabla = "portafolio_comentarios" | "portafolio_mensajes";

const CADA = 60_000; // vuelve a leer cada minuto, por si llega algo con el panel abierto

export function usePanel() {
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [listo, setListo] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const reloj = useRef<number | undefined>(undefined);

  const cargar = useCallback(async () => {
    const [r, m] = await Promise.all([
      sb.from("portafolio_comentarios").select("*").order("creado", { ascending: false }),
      sb.from("portafolio_mensajes").select("*").order("creado", { ascending: false }),
    ]);
    if (r.error || m.error) { setError("No se pudieron cargar los datos. Revisa tu internet y recarga la página."); return; }
    setError("");
    setResenas(r.data as Resena[]);
    setMensajes(m.data as Mensaje[]);
    setListo(true);
  }, []);

  useEffect(() => {
    const leer = () => { if (!document.hidden) void cargar(); };
    leer();
    const id = setInterval(leer, CADA);
    document.addEventListener("visibilitychange", leer);
    return () => { clearInterval(id); clearTimeout(reloj.current); document.removeEventListener("visibilitychange", leer); };
  }, [cargar]);

  const avisar = (a: Aviso) => {
    clearTimeout(reloj.current);
    setAviso(a);
    reloj.current = window.setTimeout(() => setAviso(null), 7000);
  };

  /** Pide de vuelta la fila: si las reglas no dejan cambiarla, Supabase no da error, solo regresa vacío. */
  const aplicar = async (consulta: PromiseLike<{ data: unknown[] | null; error: unknown }>, texto: string, deshacer?: () => void) => {
    setOcupado(true);
    const { data, error: e } = await consulta;
    if (e || !data?.length) setError("No se pudo guardar el cambio. Inténtalo otra vez.");
    else { await cargar(); avisar({ texto, deshacer }); }
    setOcupado(false);
  };

  const atender = (m: Mensaje, valor: boolean): Promise<void> =>
    aplicar(sb.from("portafolio_mensajes").update({ atendido: valor }).eq("id", m.id).select("id"), valor ? "Quedó como atendido." : "Regresó a nuevos.", () => void atender(m, !valor));
  const publicar = (r: Resena, valor: boolean): Promise<void> =>
    aplicar(sb.from("portafolio_comentarios").update({ aprobado: valor }).eq("id", r.id).select("id"), valor ? "Ya se ve en tu página." : "Ya no se ve en tu página.", () => void publicar(r, !valor));
  const borrar = (tabla: Tabla, id: number) => aplicar(sb.from(tabla).delete().eq("id", id).select("id"), "Borrado.");

  return { resenas, mensajes, listo, ocupado, error, aviso, atender, publicar, borrar };
}
export type DatosPanel = ReturnType<typeof usePanel>;
