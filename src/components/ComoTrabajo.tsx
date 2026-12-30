/* Cómo trabajo: un caso real de Brío en cuatro pasos. El buscador de la izquierda cambia conforme bajas. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { useT } from "../lib/estado";
import { Mezcla, Revelar, ease } from "./efectos";

function Paso({ i, activo, onVer }: { i: number; activo: boolean; onVer: (i: number) => void }) {
  const t = useT();
  const ref = useRef<HTMLLIElement>(null);
  const centro = useInView(ref, { margin: "-58% 0px -41% 0px" });
  useEffect(() => { if (centro) onVer(i); }, [centro, i, onVer]);
  const p = TEXTOS.ia.pasos[i];
  return (
    <li ref={ref} className={`flex min-h-[44svh] flex-col justify-center transition-opacity duration-500 lg:min-h-[56svh] ${activo ? "" : "opacity-25"}`}>
      <h3 className="font-display text-4xl font-extrabold tracking-[-0.04em] md:text-6xl">{t(p.t)}</h3>
      <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-tenue md:text-lg"><Mezcla texto={t(p.d)} /></p>
    </li>
  );
}

/** El buscador de Brío, antes y después del cambio. */
function Buscador({ paso }: { paso: number }) {
  const t = useT();
  const quieta = useReducedMotion() ?? false;
  const c = TEXTOS.ia.caso;
  const palabras = t(c.busqueda).split(" ");
  const entra = (d: number) => ({ initial: quieta ? false as const : { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: d, ease } });
  return (
    <div className="w-full">
      <p className="text-[15px] text-tenue">{t(c.titulo)}</p>
      {/* La búsqueda, en grande; al diseñar se tacha la palabra que estorbaba */}
      <p className="mt-4 flex flex-wrap items-baseline gap-x-[0.28em] border-b-2 border-tx pb-3 font-display text-[clamp(1.35rem,3vw,2.65rem)] font-bold leading-tight tracking-[-0.035em]">
        {palabras.map((w, i) => {
          const sobra = i === 1 && paso >= 1;
          return (
            <span key={w} className={`relative transition-colors duration-500 ${sobra ? "text-tenue" : ""}`}>{w}
              {i === 1 && <span aria-hidden className={`absolute left-0 top-[56%] h-[2px] w-full origin-left bg-ac transition-transform duration-500 ${sobra ? "scale-x-100" : "scale-x-0"}`} />}
            </span>
          );
        })}
        <span aria-hidden className="h-[0.85em] w-[3px] animate-pulse self-center bg-ac" />
      </p>
      <div className="relative h-[150px] pt-4 lg:h-[270px] lg:pt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={paso} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {paso === 0 && <motion.p {...entra(0)} className="font-display text-2xl font-bold tracking-[-0.03em] text-tenue lg:text-4xl">{t(c.nada)}</motion.p>}
            {paso === 1 && c.diseno.map((x, i) => <motion.p key={i} {...entra(i * 0.12)} className="border-b border-linea py-2 text-[15px] text-suave lg:py-3.5 lg:text-lg"><Mezcla texto={t(x)} /></motion.p>)}
            {paso === 2 && (
              <motion.div {...entra(0)} className="flex items-start gap-5">
                <span className="num font-display text-6xl font-extrabold leading-[0.9] tracking-[-0.05em] lg:text-8xl">28</span>
                <span className="text-[15px] leading-relaxed text-suave lg:text-lg">{t(c.nuevos)}</span>
              </motion.div>
            )}
            {paso === 3 && c.resultados.map((x, i) => (
              <motion.p key={i} {...entra(i * 0.12)} className={`flex items-baseline gap-3 border-b border-linea py-2 text-[15px] lg:py-3.5 lg:text-lg ${i ? "text-tenue" : "font-semibold text-tx"}`}>
                <span aria-hidden className={`h-2 w-2 shrink-0 -translate-y-0.5 rounded-full ${i ? "bg-borde" : "bg-ac"}`} />{t(x)}
              </motion.p>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ComoTrabajo() {
  const t = useT();
  const [paso, setPaso] = useState(0);
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-10 lg:py-28">
      <Revelar>
        <h2 className="font-display text-5xl font-extrabold tracking-[-0.04em] md:text-7xl">{t(TEXTOS.ia.titulo)}</h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-tenue"><Mezcla texto={t(TEXTOS.ia.sub)} /></p>
      </Revelar>
      <div className="mt-10 grid lg:mt-0 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="max-lg:sticky max-lg:top-0 max-lg:z-10 max-lg:-mx-5 max-lg:bg-bg max-lg:px-5 max-lg:pt-20 md:max-lg:-mx-10 md:max-lg:px-10">
          <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:items-center"><Buscador paso={paso} /></div>
        </div>
        <ol className="lg:py-[22svh]">{TEXTOS.ia.pasos.map((_, i) => <Paso key={i} i={i} activo={i === paso} onVer={setPaso} />)}</ol>
      </div>
    </section>
  );
}
