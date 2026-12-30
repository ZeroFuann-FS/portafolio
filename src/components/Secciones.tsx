import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { CERTIFICADOS, OTROS, PERFIL, PROYECTOS, TEXTOS, type Proyecto } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { Contador, Encabezado, Revelar, ease } from "./efectos";
import { IcoExterno, IcoPalomita } from "./iconos";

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

/* ---------- Proyectos: a la izquierda la historia de cada uno, a la derecha una vista fija que cambia de proyecto ---------- */
const sinPunto = (x: string) => x.split(" · ");

/** Pantallas del proyecto: laptop + celular encima. */
function Pantallas({ p, className = "" }: { p: Proyecto; className?: string }) {
  const { tema } = useEstado();
  const img = tema === "claro" && p.imgClaro ? p.imgClaro : p.img;
  return (
    <div className={`relative pb-8 ${className}`}>
      <div className="overflow-hidden rounded-[14px] border border-borde bg-bg2 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.7)]">
        <img src={img} alt={`${p.nombre} en computadora`} loading="lazy" className="w-full" />
      </div>
      {p.movil && <img src={p.movil} alt={`${p.nombre} en celular`} loading="lazy" className="absolute -bottom-2 right-4 w-[23%] rounded-[16px] border-[3px] border-[#111] shadow-2xl" />}
    </div>
  );
}

function TextoProyecto({ p, i, total, activo, onVer }: { p: Proyecto; i: number; total: number; activo: boolean; onVer: (i: number) => void }) {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const centro = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (centro) onVer(i); }, [centro, i, onVer]);
  return (
    <article ref={ref} className={`py-14 transition-opacity duration-500 lg:flex lg:min-h-[88vh] lg:flex-col lg:justify-center lg:py-0 ${activo ? "lg:opacity-100" : "lg:opacity-30"}`}>
      <Pantallas p={p} className="mb-10 lg:hidden" />
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">
        <span className="text-ac">{String(i + 1).padStart(2, "0")}</span> <span className="text-borde">/</span> {String(total).padStart(2, "0")}
      </p>
      <h3 className="mt-4 font-display text-5xl font-bold tracking-[-0.04em] md:text-6xl">{p.nombre}</h3>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-tenue">
        {sinPunto(t(p.tipo)).map((x) => <span key={x}>{x}</span>)}{p.anio && <span>{p.anio}</span>}
      </p>
      {p.estado && <p className="mt-2 text-sm text-tenue">{t(p.estado)}</p>}
      <div className="mt-8 space-y-5">
        <div><p className="font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{t(TEXTOS.proyectos.problema)}</p><p className="mt-2 text-suave">{t(p.problema)}</p></div>
        <div><p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ac">{t(TEXTOS.proyectos.solucion)}</p><p className="mt-2 text-[17px] text-tx">{t(p.solucion)}</p></div>
      </div>
      <ol className="mt-7 border-t border-dashed border-borde">
        {p.logros.map((l, j) => (
          <li key={j} className="flex gap-4 border-b border-dashed border-borde py-3 text-[15px] text-suave">
            <span className="num w-5 shrink-0 font-mono text-xs leading-6 text-ac">{String(j + 1).padStart(2, "0")}</span>{t(l)}
          </li>
        ))}
      </ol>
      <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-tenue">{p.tec.map((x) => <span key={x}>{x}</span>)}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px] font-semibold">
        {(p.vivo || (p.codigo && p.vitrina)) && (
          <a href={p.vivo ?? p.codigo} target="_blank" rel="noreferrer" className="group inline-flex h-11 items-center gap-2 rounded-full bg-tx px-6 text-bg transition hover:-translate-y-0.5 hover:opacity-90">
            {t(p.vivo ? TEXTOS.proyectos.verSitio : TEXTOS.proyectos.verVitrina)} <IcoExterno size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        )}
        {p.vivo && p.codigo && p.vitrina && <a href={p.codigo} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 text-suave underline decoration-borde underline-offset-[6px] transition hover:text-tx hover:decoration-tx">{t(TEXTOS.proyectos.verCapturas)} <IcoExterno size={15} /></a>}
        {p.codigo && !p.vitrina && <a href={p.codigo} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 text-suave underline decoration-borde underline-offset-[6px] transition hover:text-tx hover:decoration-tx">{t(TEXTOS.proyectos.verCodigo)} <IcoExterno size={15} /></a>}
      </div>
    </article>
  );
}

/** Vista fija de la derecha: cambia de proyecto con un deslizamiento suave. */
function VistaFija({ activo }: { activo: number }) {
  const p = PROYECTOS[activo];
  return (
    <div className="sticky top-[14vh] hidden h-[72vh] items-center lg:flex">
      <div className="relative w-full">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={p.id} initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -40, scale: 0.97 }}
            transition={{ duration: 0.6, ease }}>
            <Pantallas p={p} />
          </motion.div>
        </AnimatePresence>
        {/* Puntos: en qué proyecto vas */}
        <div className="mt-8 flex justify-center gap-2">
          {PROYECTOS.map((x, k) => <span key={x.id} className={`h-1.5 rounded-full transition-all duration-500 ${k === activo ? "w-8 bg-ac" : "w-1.5 bg-borde"}`} />)}
        </div>
      </div>
    </div>
  );
}

function ListaProyectos() {
  const [activo, setActivo] = useState(0);
  return (
    <div className="grid gap-x-16 border-t border-borde lg:grid-cols-[0.9fr_1.1fr]">
      <div>{PROYECTOS.map((p, i) => <TextoProyecto key={p.id} p={p} i={i} total={PROYECTOS.length} activo={i === activo} onVer={setActivo} />)}</div>
      <VistaFija activo={activo} />
    </div>
  );
}

export function Proyectos() {
  const t = useT();
  return (
    <section id="proyectos" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-10">
      <Encabezado n="02" titulo={t(TEXTOS.proyectos.titulo)} sub={t(TEXTOS.proyectos.sub)} />
      <ListaProyectos />

      <Revelar className="mt-20"><p className="lab mb-6">{t(TEXTOS.proyectos.otros)}</p></Revelar>
      <div className="border-t border-borde">
        {OTROS.map((o, i) => {
          const Fila = o.url ? "a" : "div";
          return (
            <Revelar key={o.nombre} delay={i * 0.05}>
              <Fila {...(o.url ? { href: o.url, target: "_blank", rel: "noreferrer" } : {})}
                className="group relative grid grid-cols-[40px_1fr] items-baseline gap-x-4 border-b border-linea py-5 md:grid-cols-[60px_1fr_1.4fr_200px_30px]">
                <span className="num text-sm text-tenue">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-xl font-bold tracking-[-0.02em] transition group-hover:translate-x-2 group-hover:text-ac md:text-2xl">{o.nombre}</span>
                <span className="col-start-2 text-sm text-suave md:col-start-auto">{t(o.t)}</span>
                <span className="col-start-2 flex flex-wrap gap-x-3 font-mono text-xs text-tenue md:col-start-auto">{o.tec.split(" · ").map((x) => <span key={x}>{x}</span>)}</span>
                <span className="hidden text-ac opacity-0 transition group-hover:opacity-100 md:block">{o.url ? <IcoExterno size={18} /> : null}</span>
                {o.img && <img src={o.img} alt="" aria-hidden loading="lazy"
                  className="pointer-events-none absolute right-24 top-1/2 z-10 hidden w-56 -translate-y-1/2 scale-95 rounded-lg border border-borde opacity-0 shadow-xl transition duration-300 group-hover:scale-100 group-hover:opacity-100 lg:block" />}
              </Fila>
            </Revelar>
          );
        })}
      </div>
    </section>
  );
}
