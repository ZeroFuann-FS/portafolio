/* Piezas que comparten las dos secciones del panel. */
import { useEffect, useState, type ReactNode } from "react";

export const primario = "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-tx px-6 text-base font-semibold text-bg transition hover:opacity-90 active:scale-[0.97] disabled:opacity-50";
export const secundario = "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-borde px-6 text-base font-medium text-tx transition hover:border-tx active:scale-[0.97] disabled:opacity-50";

const DIA = 86_400_000;
/** «Hoy, 3:10 p.m.», «Ayer, …» o la fecha completa. */
export function cuando(s: string) {
  const d = new Date(s);
  const dias = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(s).setHours(0, 0, 0, 0)) / DIA);
  const hora = d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
  if (dias === 0) return `Hoy, ${hora}`;
  if (dias === 1) return `Ayer, ${hora}`;
  return d.toLocaleDateString("es-MX", { day: "numeric", month: "long", ...(d.getFullYear() !== new Date().getFullYear() && { year: "numeric" }) });
}

/** Filtros como texto, con el punto morado en el que está elegido. */
export function Filtros<T extends string>({ valor, opciones, cambiar }: { valor: T; opciones: readonly (readonly [T, string, number])[]; cambiar: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-x-7">
      {opciones.map(([id, texto, n]) => (
        <button key={id} onClick={() => cambiar(id)} aria-pressed={valor === id}
          className={`inline-flex min-h-11 items-center gap-2.5 text-base transition ${valor === id ? "font-semibold text-tx" : "text-tenue hover:text-tx"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${valor === id ? "bg-ac" : "bg-borde"}`} />{texto}<span className="num font-normal text-tenue">{n}</span>
        </button>
      ))}
    </div>
  );
}

/** Borrar en dos pasos, sin la ventana del navegador. */
export function Borrar({ ocupado, borrar }: { ocupado: boolean; borrar: () => void }) {
  const [seguro, setSeguro] = useState(false);
  useEffect(() => {
    if (!seguro) return;
    const id = setTimeout(() => setSeguro(false), 6000);
    return () => clearTimeout(id);
  }, [seguro]);
  if (!seguro) return <button onClick={() => setSeguro(true)} disabled={ocupado} className="h-12 px-3 text-base text-tenue underline-offset-4 transition hover:text-tx hover:underline">Borrar</button>;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-4 text-base">
      <span className="text-suave">¿Borrar para siempre?</span>
      <button autoFocus onClick={borrar} disabled={ocupado} className="h-12 font-semibold text-tx underline underline-offset-4">Sí, borrar</button>
      <button onClick={() => setSeguro(false)} className="h-12 text-tenue hover:text-tx">No</button>
    </span>
  );
}

export function Vacio({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="py-20 md:py-28">
      <p className="font-display text-2xl font-bold tracking-[-0.03em] md:text-3xl">{titulo}</p>
      <p className="mt-3 max-w-[46ch] text-lg text-suave">{children}</p>
    </div>
  );
}
