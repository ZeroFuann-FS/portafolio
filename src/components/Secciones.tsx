import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { CERTIFICADOS, TEXTOS } from "../data/contenido";
import { useT } from "../lib/estado";
import { Contador, Revelar, ease } from "./efectos";

/* ---------- Números ---------- */
/** Cambia de elemento cada cierto tiempo mientras se ve (texto que sube y se reemplaza). */
function useRotar(n: number, cada: number, activo: boolean) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!activo || reduce || n < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), cada);
    return () => clearInterval(id);
  }, [activo, reduce, n, cada]);
  return i;
}

function Rotador({ items, cada, activo, className = "" }: { items: string[]; cada: number; activo: boolean; className?: string }) {
  const i = useRotar(items.length, cada, activo);
  return (
    <span className={`relative block h-[1.4em] overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={i} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease }} className="absolute inset-x-0 truncate">{items[i]}</motion.span>
      </AnimatePresence>
    </span>
  );
}

const CLIENTES = ["Alitas Lita", "Minea Company", "Lupac Industrial", "Grupo MANBAL", "FANA"];
const MINIS = ["brio-hoy", "alitas-celular", "systco-celular", "nexus-celular", "minea-celular", "lupac-celular", "brio-menu"].map((n) => `/img/muro/${n}.webp`);

/** Detalle vivo debajo de cada número. */
function Detalle({ i, visto }: { i: number; visto: boolean }) {
  const t = useT();
  const reduce = useReducedMotion();
  if (i === 0) return <Rotador items={CLIENTES} cada={2200} activo={visto} className="text-sm font-medium text-suave" />;
  if (i === 1) {
    // Línea de 2024 a hoy que se llena, con un punto que late en “hoy”
    return (
      <div className="pt-1.5">
        <div className="relative h-[3px] rounded-full bg-borde">
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-tenue" initial={{ width: reduce ? "100%" : "0%" }} animate={{ width: visto ? "100%" : "0%" }} transition={{ duration: 1.6, ease }} />
          <motion.span className="absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-ac" animate={reduce || !visto ? undefined : { scale: [1, 1.6, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 1.8, repeat: Infinity, delay: 1.6 }} />
        </div>
        <div className="mt-2 flex justify-between num text-xs text-tenue"><span>2024</span><span>2025</span><span className="text-tx">{t({ es: "Hoy", en: "Now" })}</span></div>
      </div>
    );
  }
  if (i === 2) {
    // Abanico de pantallas: se abre al aparecer y al pasar el mouse
    return (
      <div className="group/minis flex h-12 items-end pl-1">
        {MINIS.map((src, k) => (
          <motion.img key={src} src={src} alt="" loading="lazy" className="-ml-2 h-12 w-7 rounded-[5px] border border-borde object-cover object-top shadow-md transition-transform duration-300 group-hover/minis:-translate-y-1.5 group-hover/minis:ml-1"
            initial={{ opacity: 0, y: 10, rotate: 0 }} animate={visto ? { opacity: 1, y: 0, rotate: (k - 2.5) * 5 } : undefined}
            transition={{ delay: 0.3 + k * 0.08, duration: 0.5, ease }} style={{ transitionDelay: `${k * 25}ms` }} />
        ))}
      </div>
    );
  }
  return <Rotador items={CERTIFICADOS.filter((c) => !c.curso || c.n.startsWith("HCIA")).map((c) => c.n.replace("Certified ", ""))} cada={2600} activo={visto} className="text-sm font-medium text-suave" />;
}

export function Numeros() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const visto = useInView(ref, { once: true, margin: "-80px" });
  const etiquetas = [
    { es: "negocios con los que he trabajado", en: "businesses I've worked with" },
    { es: "trabajando con clientes reales", en: "working with real clients" },
    { es: "proyectos publicados en línea", en: "projects live online" },
    { es: "certificaciones", en: "certifications" },
  ];
  return (
    <section ref={ref} className="relative mx-auto max-w-7xl px-5 py-16 md:px-10">
      <div className="relative grid grid-cols-2 md:grid-cols-4">
        {TEXTOS.numeros.map((n, i) => (
          <Revelar key={i} delay={i * 0.08} className="group relative border-l border-borde px-5 py-5 first:border-l-0 md:px-8 max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(n+3)]:mt-8">
            {/* Al pasar el mouse, la línea de la izquierda se pinta de morado de arriba a abajo */}
            <span aria-hidden className="absolute -left-px top-0 h-full w-[2px] origin-top scale-y-0 rounded-full bg-tenue transition-transform duration-500 ease-out group-hover:scale-y-100" />
            <p className="num font-display text-4xl font-bold tracking-[-0.04em] transition-transform duration-300 group-hover:-translate-y-0.5 md:text-5xl">
              <Contador valor={n.valor} sufijo={n.sufijo} sinAnimar={n.sinAnimar} />
            </p>
            <p className="mt-2 text-sm text-suave">{t(etiquetas[i] ?? n.t)}</p>
            <div className="mt-4 min-h-12"><Detalle i={i} visto={visto} /></div>
          </Revelar>
        ))}
      </div>
    </section>
  );
}
