/* Brincos dentro de la página: pasan por Lenis para que no se peleen con el desplazamiento suave. */
import type Lenis from "lenis";

let suave: Lenis | null = null;
export const registrar = (l: Lenis | null) => { suave = l; };

/** Brinca directo a una altura de la página. */
export function irA(y: number) {
  if (suave) suave.scrollTo(y, { immediate: true, force: true });
  else scrollTo({ top: y, behavior: "instant" });
}

/** Va directo al paso k de una escena fija, sin recorrer los de en medio. */
export function irAlPaso(zona: HTMLElement, k: number, pasos: number) {
  const r = zona.getBoundingClientRect();
  irA(r.top + scrollY + ((r.height - innerHeight) * (k + 0.4)) / pasos);
}
