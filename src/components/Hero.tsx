/* Inicio: muro de pantallas de todos los proyectos + nombre con tipografía viva.
   Al pasar por el nombre de un proyecto se encienden sus pantallas en el muro. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { PERFIL, TEXTOS } from "../data/contenido";
import { useT } from "../lib/estado";
import { ease } from "./efectos";
import { IcoDescargar, IcoFlecha } from "./iconos";

const entra = (reduce: boolean | null, delay: number) => ({
  initial: reduce ? false : { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.7, ease },
});

function Frase({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <h1 className={`font-serif font-normal leading-[1.15] tracking-[-0.015em] ${className}`}>
      {t(TEXTOS.hero.linea1)} {t(TEXTOS.hero.linea2)} <em className="text-ac">{t(TEXTOS.hero.linea3)}</em>
    </h1>
  );
}

// Todos los proyectos: versiones ligeras en /img/muro (≈330 KB en total)
const MURO = [
  "brio-hoy", "nexus-laptop", "systco-celular", "minea-productos", "lupac-celular", "manbal-laptop", "brio-menu",
  "fana-laptop", "systco-laptop-oscuro", "minea-celular", "lupac-laptop", "nexus-celular", "brio-laptop-claro",
  "manbal-servicios", "brio-entreno", "fana-carreteras", "lupac-catalogo", "systco-laptop-claro", "nexus-empresas",
  "minea-laptop", "brio-laptop-oscuro", "alitas-laptop", "alitas-celular", "alitas-panel",
].map((n) => `/img/muro/${n}.webp`);

function NombreVivo() {
  const reduce = useReducedMotion();
  const letras = "ZeroFuann".split("");
  const ref = useRef<HTMLDivElement>(null);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const [pesos, setPesos] = useState<number[]>(letras.map(() => 800));
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 14 }), sy = useSpring(py, { stiffness: 120, damping: 14 });
  const [libre, setLibre] = useState(false);
  const [toque, setToque] = useState(false);
  const pesar = (x: number, y: number) => spans.current.map((s) => {
    if (!s) return 800;
    const r = s.getBoundingClientRect();
    return Math.round(900 - Math.min(Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) / 380, 1) * 650);
  });
  const mover = (x: number, y: number) => {
    if (reduce || !ref.current) return;
    const caja = ref.current.getBoundingClientRect();
    setPesos(pesar(x, y)); setLibre(true);
    px.set(x - caja.left); py.set(y - caja.top);
  };
  const salir = () => { setPesos(letras.map(() => 800)); setLibre(false); };
  // En celular no hay mouse: una ola suave recorre las letras hasta que la toquen
  useEffect(() => {
    if (reduce || toque || !matchMedia("(hover: none)").matches) return;
    let f = 0, t0 = performance.now();
    const paso = (t: number) => {
      const fase = ((t - t0) / 2600) % 1 * (letras.length + 4) - 2;
      setPesos(letras.map((_, i) => Math.round(250 + 650 * Math.max(0, 1 - Math.abs(i - fase) / 2.2))));
      f = requestAnimationFrame(paso);
    };
    f = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(f);
  }, [reduce, toque, letras.length]);
  return (
    <div ref={ref} onMouseMove={(e) => mover(e.clientX, e.clientY)} onMouseLeave={salir}
      onTouchMove={(e) => { setToque(true); mover(e.touches[0].clientX, e.touches[0].clientY); }} onTouchEnd={salir}
      className="relative select-none touch-pan-y">
      <motion.p initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.2 }}
        aria-label="ZeroFuann." className="flex items-end justify-center font-display text-[clamp(3.4rem,13vw,12rem)] leading-[0.9] tracking-[-0.055em]">
        {letras.map((l, i) => (
          <span key={i} ref={(el) => { spans.current[i] = el; }} aria-hidden className="inline-block transition-[font-variation-settings] duration-300 ease-out"
            style={{ fontVariationSettings: `"wght" ${pesos[i]}` } as CSSProperties}>{l}</span>
        ))}
        <span aria-hidden className={`mb-[0.11em] ml-[0.04em] inline-block h-[0.17em] w-[0.17em] rounded-full bg-ac transition-opacity ${libre ? "opacity-0" : "opacity-100"}`} />
      </motion.p>
      {!reduce && (
        <motion.span aria-hidden style={{ left: sx, top: sy }}
          className={`pointer-events-none absolute h-[clamp(14px,2.6vw,40px)] w-[clamp(14px,2.6vw,40px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ac mix-blend-screen transition-opacity duration-300 ${libre ? "opacity-100" : "opacity-0"}`} />
      )}
    </div>
  );
}

const PROYECTOS_MURO = [
  { id: "brio", n: "Brío" }, { id: "systco", n: "SystCo IA" }, { id: "alitas", n: "Alitas Lita" }, { id: "nexus", n: "Nexus-TIC" }, { id: "minea", n: "Minea" },
  { id: "lupac", n: "Lupac" }, { id: "manbal", n: "MANBAL" }, { id: "fana", n: "FANA" },
];

/** Columna de altura fija: cada copia de la lista mide más que la columna, así nunca se ve un hueco al dar la vuelta. */
function ColumnaP({ imgs, dur, sube, activo }: { imgs: string[]; dur: number; sube: boolean; activo: string | null }) {
  const reduce = useReducedMotion();
  const lista = [...imgs, ...imgs];
  return (
    <div className="h-[min(max(120vw,175vh),2600px)] overflow-hidden">
      <div className="flex flex-col gap-3" style={reduce ? undefined : { animation: `${sube ? "muro-sube" : "muro-baja"} ${dur}s linear infinite` }}>
        {lista.map((s, i) => {
          const suyo = !activo || s.includes(`/${activo}-`);
          return (
            <img key={i} src={s} alt="" loading="eager"
              className={`w-full rounded-[12px] border transition-opacity duration-300 ${activo && suyo ? "border-ac" : "border-borde"}`}
              style={{ opacity: suyo ? 1 : 0.12 }} />
          );
        })}
      </div>
    </div>
  );
}

/** Línea de arriba sin puntos medios: cada dato en su propio bloque, separados por espacio. */
function EncabezadoLimpio() {
  const t = useT();
  const reduce = useReducedMotion();
  const partes = (txt: string) => txt.split(" · ").map((x) => x.charAt(0).toUpperCase() + x.slice(1));
  return (
    <motion.div {...entra(reduce, 0.1)} className="relative z-30 flex flex-wrap justify-between gap-x-10 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">
      <p className="flex flex-wrap gap-x-6"><span>{PERFIL.alias}</span><span>{PERFIL.ubicacion}</span></p>
      <p className="flex flex-wrap gap-x-6">{partes(t(TEXTOS.hero.estado)).map((x) => <span key={x}>{x}</span>)}</p>
    </motion.div>
  );
}

/** Botones principales: uno lleno (proyectos) y uno con borde (CV), grandes y claros. */
function BotonesFuertes() {
  const t = useT();
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <a href="#proyectos" className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-tx px-7 text-[15px] font-semibold text-bg shadow-[0_12px_40px_-14px_var(--tx)] transition hover:-translate-y-0.5 hover:opacity-90">
        {t(TEXTOS.hero.verProyectos)} <IcoFlecha size={17} className="transition group-hover:translate-x-1" />
      </a>
      <a href={PERFIL.cv} download className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-tx/25 bg-bg/60 px-7 text-[15px] font-semibold text-tx backdrop-blur transition hover:-translate-y-0.5 hover:border-tx/60">
        {t(TEXTOS.hero.cv)} <IcoDescargar size={17} className="transition group-hover:translate-y-0.5" />
      </a>
    </div>
  );
}

function MuroDenso() {
  const reduce = useReducedMotion();
  const [activo, setActivoYa] = useState<string | null>(null);
  // Solo se enciende si el mouse se queda un momento en el nombre: pasar rápido por encima no mueve el muro
  const espera = useRef<number | undefined>(undefined);
  const setActivo = (id: string | null) => {
    clearTimeout(espera.current);
    if (id === null) return setActivoYa(null);
    espera.current = window.setTimeout(() => setActivoYa(id), 140);
  };
  useEffect(() => () => clearTimeout(espera.current), []);
  const N = 14;
  // 14 columnas angostas con 24 capturas cada una (aunque todas fueran de laptop, la copia mide más que la columna)
  const col = (n: number) => Array.from({ length: 24 }, (_, i) => MURO[(n * 5 + i * 8) % MURO.length]);
  return (
    <div className="relative isolate min-h-[clamp(640px,94vh,940px)] overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 [perspective:1600px]">
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: activo ? 0.9 : 0.6 }} transition={{ duration: 0.4 }}
          className="absolute left-1/2 top-1/2 grid w-[300vw] max-w-[4200px] items-start gap-3 [transform:translate(-50%,-50%)_rotateX(24deg)_rotateZ(-16deg)] md:w-[190vw]"
          style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
          {Array.from({ length: N }, (_, n) => <ColumnaP key={n} imgs={col(n)} dur={60 + (n % 5) * 9} sube={n % 2 === 0} activo={activo} />)}
        </motion.div>
        {/* Viñeta: el centro queda limpio para el nombre, las orillas muestran el muro */}
        <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: activo ? 0.55 : 1, background: "radial-gradient(ellipse 50% 40% at 50% 50%, color-mix(in srgb, var(--bg) 86%, transparent) 0%, color-mix(in srgb, var(--bg) 55%, transparent) 60%, color-mix(in srgb, var(--bg) 18%, transparent) 100%)" }} />
        {/* Halo morado detrás del nombre */}
        <div className="absolute left-1/2 top-[46%] h-[46vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[90px]" style={{ background: "radial-gradient(closest-side, var(--brillo), transparent)" }} />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>
      <div className="mx-auto flex min-h-[clamp(640px,94vh,940px)] max-w-7xl flex-col px-5 pt-6 md:px-10">
        <EncabezadoLimpio />
        <div className="my-auto flex flex-col items-center py-14 text-center">
          <NombreVivo />
          <motion.div {...entra(reduce, 0.55)}><Frase className="mt-7 max-w-[24ch] text-[clamp(1.5rem,2.6vw,2.3rem)]" /></motion.div>
          <motion.div {...entra(reduce, 0.75)} className="mt-10 flex justify-center"><BotonesFuertes /></motion.div>
          {/* Al pasar por un proyecto se encienden sus pantallas en el muro */}
          <motion.ul {...entra(reduce, 0.95)} onMouseLeave={() => setActivo(null)}
            className="mt-12 flex max-w-[46rem] flex-wrap items-center justify-center gap-y-2 text-[15px] font-medium">
            {PROYECTOS_MURO.map((p, i) => (
              <li key={p.id} className="flex items-center">
                {i > 0 && <span aria-hidden className="mx-3 text-tenue/60">/</span>}
                <a href="#proyectos" onMouseEnter={() => setActivo(p.id)} onFocus={() => setActivo(p.id)} onBlur={() => setActivo(null)}
                  className={`relative py-1 transition ${activo === p.id ? "text-ac" : "text-suave hover:text-tx"}`}>
                  {p.n}
                  <span aria-hidden className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-ac transition-transform duration-300 ${activo === p.id ? "scale-x-100" : "scale-x-0"}`} />
                </a>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative pt-20">
      <style>{`@keyframes muro-sube{to{transform:translateY(-50%)}}@keyframes muro-baja{from{transform:translateY(-50%)}to{transform:translateY(0)}}`}</style>
      <MuroDenso />
    </section>
  );
}
