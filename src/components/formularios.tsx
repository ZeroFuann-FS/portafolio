/* Piezas que comparten los formularios (libro de visitas y contacto). */
import { useState } from "react";
import { motion } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { IcoCopiar, IcoPalomita } from "./iconos";

// Campos de una sola línea abajo, sin cajas
export const campo = "w-full border-0 border-b border-borde bg-transparent px-0 py-3 text-lg text-tx outline-none transition placeholder:text-tenue hover:border-tenue focus:border-ac";
export const boton = "group inline-flex h-12 items-center gap-2 rounded-full bg-tx px-7 text-base font-semibold text-bg transition hover:opacity-90 active:scale-[0.97] disabled:opacity-60";

/** Palomita que se dibuja (confirma que algo salió bien). */
export function PalomitaDibujada({ tam = 56 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" className="text-ac" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <motion.path d="m3 12.500 5.500 5.500L21 5.500" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }} />
    </svg>
  );
}

/** Texto del botón mientras se envía. */
export function Enviando() {
  const { idioma } = useEstado();
  return <span className="inline-flex items-center gap-2"><span className="cargando" aria-hidden />{idioma === "es" ? "Enviando…" : "Sending…"}</span>;
}

/** Línea debajo de los formularios con el enlace al aviso de privacidad. */
export function NotaPrivacidad() {
  const { idioma } = useEstado();
  return (
    <p className="text-sm text-tenue">
      {idioma === "es" ? "Al enviar aceptas el " : "By sending you accept the "}
      <a href="/privacidad" className="text-suave underline underline-offset-4 transition hover:text-ac">{idioma === "es" ? "aviso de privacidad" : "privacy notice"}</a>
    </p>
  );
}

export function BotonCopiar({ texto }: { texto: string }) {
  const t = useT();
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={() => navigator.clipboard?.writeText(texto).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); })}
      aria-live="polite" className="inline-flex min-h-11 items-center gap-1.5 text-base text-tenue transition hover:text-tx">
      {ok ? <><IcoPalomita size={16} className="text-ac" />{t(TEXTOS.contacto.copiado)}</> : <><IcoCopiar size={16} />{t(TEXTOS.contacto.copiar)}</>}
    </button>
  );
}
