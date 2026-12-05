/* Inicio: propuestas para comparar en vivo (?hero=4, 1, 2 o 3). Al elegir una, las otras se borran.
   4 · Muro + tipografía viva (combinación elegida para revisar)  1 · Tipografía viva  2 · Muro de pantallas  3 · Texto de fondo + cinta */
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { PERFIL, TEXTOS } from "../data/contenido";
import { useT } from "../lib/estado";
import { ease } from "./efectos";
import { IcoDescargar, IcoFlecha } from "./iconos";

const PANTALLAS = [
  { src: "/img/brio-laptop-oscuro.webp", nombre: "Brío" },
  { src: "/img/systco-laptop-oscuro.webp", nombre: "SystCo IA" },
  { src: "/img/nexus-laptop.webp", nombre: "Nexus-TIC" },
  { src: "/img/minea-laptop.webp", nombre: "Minea Company" },
  { src: "/img/lupac-laptop.webp", nombre: "Lupac Industrial" },
  { src: "/img/manbal-laptop.webp", nombre: "Grupo MANBAL" },
  { src: "/img/fana-laptop.webp", nombre: "FANA" },
];
const CELULARES = ["/img/brio-hoy.webp", "/img/systco-celular.webp", "/img/nexus-celular.webp", "/img/minea-celular.webp", "/img/brio-menu.webp", "/img/brio-entreno.webp"];

const entra = (reduce: boolean | null, delay: number) => ({
  initial: reduce ? false : { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.7, ease },
});

function Encabezado({ delay = 0.1 }: { delay?: number }) {
  const t = useT();
  const reduce = useReducedMotion();
  return (
    <motion.p {...entra(reduce, delay)} className="relative z-30 flex flex-wrap justify-between gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">
      <span>{PERFIL.alias} · {PERFIL.ubicacion}</span>
      <span>{t(TEXTOS.hero.estado)}</span>
    </motion.p>
  );
}

function Frase({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <h1 className={`font-serif font-normal leading-[1.15] tracking-[-0.015em] ${className}`}>
      {t(TEXTOS.hero.linea1)} {t(TEXTOS.hero.linea2)} <em className="text-ac">{t(TEXTOS.hero.linea3)}</em>
    </h1>
  );
}

function Enlaces() {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[15px] font-semibold">
      <a href="#proyectos" className="group inline-flex items-center gap-2 text-ac">
        {t(TEXTOS.hero.verProyectos)} <IcoFlecha size={16} className="transition group-hover:translate-x-1" />
      </a>
      <a href={PERFIL.cv} download className="group inline-flex items-center gap-2 text-tx underline decoration-borde underline-offset-[6px] transition hover:decoration-ac">
        {t(TEXTOS.hero.cv)} <IcoDescargar size={16} className="transition group-hover:translate-y-0.5" />
      </a>
    </div>
  );
}

/** Cinta de proyectos que se desliza sola; se pausa al pasar el mouse. */
function Cinta({ delay = 1 }: { delay?: number }) {
  const reduce = useReducedMotion();
  const lista = [...PANTALLAS, ...PANTALLAS];
  return (
    <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay, duration: 0.8 }}
      className="group/cinta relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className={`flex w-max gap-5 ${reduce ? "" : "animate-[cinta_45s_linear_infinite] group-hover/cinta:[animation-play-state:paused]"}`}>
        {lista.map((p, i) => (
          <a key={i} href="#proyectos" className="group/item block w-[clamp(200px,22vw,300px)] shrink-0" aria-hidden={i >= PANTALLAS.length}>
            <div className="overflow-hidden rounded-[10px] border border-borde transition duration-300 group-hover/item:-translate-y-1.5 group-hover/item:border-ac">
              <img src={p.src} alt={p.nombre} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
            </div>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-tenue transition group-hover/item:text-ac">{p.nombre}</p>
          </a>
        ))}
      </div>
    </motion.div>
  );
}

/* ---------------- 1 · Tipografía viva ---------------- */
function TipografiaViva() {
  const reduce = useReducedMotion();
  const letras = "ZeroFuann".split("");
  const ref = useRef<HTMLDivElement>(null);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const [pesos, setPesos] = useState<number[]>(letras.map(() => 800));
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 14 }), sy = useSpring(py, { stiffness: 120, damping: 14 });
  const [libre, setLibre] = useState(false);
  const mover = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const caja = ref.current.getBoundingClientRect();
    setPesos(spans.current.map((s) => {
      if (!s) return 800;
      const r = s.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      return Math.round(900 - Math.min(d / 380, 1) * 650);
    }));
    setLibre(true);
    px.set(e.clientX - caja.left);
    py.set(e.clientY - caja.top);
  };
  const salir = () => { setPesos(letras.map(() => 800)); setLibre(false); };
  return (
    <div className="mx-auto flex min-h-[clamp(620px,92vh,900px)] max-w-7xl flex-col px-5 pt-6 md:px-10">
      <Encabezado />
      <div ref={ref} onMouseMove={mover} onMouseLeave={salir} className="relative mt-[6vh] select-none">
        <motion.p initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.15 }}
          aria-label="ZeroFuann." className="flex items-end font-display text-[clamp(3.2rem,12.4vw,11.8rem)] leading-[0.9] tracking-[-0.055em]">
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
      <motion.div {...entra(reduce, 0.6)} className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <Frase className="max-w-[26ch] text-[clamp(1.5rem,2.3vw,2.1rem)]" />
        <Enlaces />
      </motion.div>
      <div className="mt-auto pb-8 pt-12"><Cinta delay={0.9} /></div>
    </div>
  );
}

/* ---------------- 2 · Muro de pantallas ---------------- */
function Columna({ imgs, dur, sube }: { imgs: string[]; dur: number; sube: boolean }) {
  const reduce = useReducedMotion();
  const lista = [...imgs, ...imgs];
  return (
    <div className="overflow-hidden">
      <div className="flex flex-col gap-5" style={reduce ? undefined : { animation: `${sube ? "muro-sube" : "muro-baja"} ${dur}s linear infinite` }}>
        {lista.map((s, i) => <img key={i} src={s} alt="" loading="eager" className="w-full rounded-[18px] border border-borde" />)}
      </div>
    </div>
  );
}

function MuroDePantallas() {
  const reduce = useReducedMotion();
  const rot = (n: number) => CELULARES.map((_, i) => CELULARES[(i + n) % CELULARES.length]);
  return (
    <div className="relative isolate min-h-[clamp(620px,92vh,900px)] overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 [perspective:1400px]">
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 0.5 }} transition={{ duration: 1.2 }}
          className="absolute left-1/2 top-1/2 grid w-[170vw] max-w-[2400px] grid-cols-8 gap-4 opacity-45 [transform:translate(-50%,-50%)_rotateX(28deg)_rotateZ(-14deg)_scale(1.15)] md:w-[135vw]">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <Columna key={n} imgs={rot(n)} dur={46 + n * 6} sube={n % 2 === 0} />)}
        </motion.div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 52% 48% at 50% 52%, color-mix(in srgb, var(--bg) 92%, transparent) 0%, color-mix(in srgb, var(--bg) 70%, transparent) 55%, color-mix(in srgb, var(--bg) 35%, transparent) 100%)" }} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>
      <div className="mx-auto flex min-h-[clamp(620px,92vh,900px)] max-w-7xl flex-col px-5 pt-6 md:px-10">
        <Encabezado />
        <div className="my-auto flex flex-col items-center py-16 text-center">
          <motion.p {...entra(reduce, 0.3)} className="font-display text-[clamp(1rem,1.6vw,1.25rem)] font-extrabold tracking-[-0.03em]">
            ZeroFuann<span className="text-ac">.</span>
          </motion.p>
          <motion.div {...entra(reduce, 0.45)}><Frase className="mt-5 max-w-[22ch] text-[clamp(2rem,4.2vw,3.6rem)]" /></motion.div>
          <motion.div {...entra(reduce, 0.65)} className="mt-9 flex justify-center"><Enlaces /></motion.div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3 · Texto de fondo + cinta ---------------- */
function TextoYCinta() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [luz, setLuz] = useState({ x: -999, y: -999 });
  const mover = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setLuz({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const fila = (relleno: boolean): ReactNode => (
    <div className={`flex w-max gap-[5vw] whitespace-nowrap font-display text-[clamp(6rem,19vw,19rem)] font-extrabold leading-[0.95] tracking-[-0.05em] ${reduce ? "" : "animate-[cinta_40s_linear_infinite]"} ${relleno ? "text-ac" : "text-transparent [-webkit-text-stroke:1.5px_var(--borde)]"}`}>
      {Array.from({ length: 4 }, (_, i) => <span key={i}>ZeroFuann.</span>)}
    </div>
  );
  const mascara = `radial-gradient(circle 190px at ${luz.x}px ${luz.y}px, #000 0%, #000 45%, transparent 100%)`;
  return (
    <div className="mx-auto flex min-h-[clamp(620px,92vh,900px)] max-w-7xl flex-col px-5 pt-6 md:px-10">
      <Encabezado />
      <div ref={ref} onMouseMove={mover} onMouseLeave={() => setLuz({ x: -999, y: -999 })}
        className="relative -mx-5 mt-[7vh] select-none overflow-hidden md:-mx-10" aria-label="ZeroFuann.">
        {fila(false)}
        {/* Relleno morado que se pinta donde pasa el mouse */}
        <div aria-hidden className="absolute inset-0" style={{ WebkitMaskImage: mascara, maskImage: mascara }}>{fila(true)}</div>
      </div>
      <motion.div {...entra(reduce, 0.5)} className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <Frase className="max-w-[26ch] text-[clamp(1.5rem,2.3vw,2.1rem)]" />
        <Enlaces />
      </motion.div>
      <div className="mt-auto pb-8 pt-12"><Cinta delay={0.8} /></div>
    </div>
  );
}

/* ---------------- 4 · Muro + tipografía viva (la combinación que les gustó) ---------------- */
// Todos los proyectos: versiones ligeras en /img/muro (≈330 KB en total)
const MURO = [
  "brio-hoy", "nexus-laptop", "systco-celular", "minea-productos", "lupac-celular", "manbal-laptop", "brio-menu",
  "fana-laptop", "systco-laptop-oscuro", "minea-celular", "lupac-laptop", "nexus-celular", "brio-laptop-claro",
  "manbal-servicios", "brio-entreno", "fana-carreteras", "lupac-catalogo", "systco-laptop-claro", "nexus-empresas",
  "minea-laptop", "brio-laptop-oscuro",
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

function MuroVivo() {
  const reduce = useReducedMotion();
  // 10 columnas con capturas distintas: cada una arranca en otro punto de la lista para que no se repitan lado a lado
  const col = (n: number) => Array.from({ length: 7 }, (_, i) => MURO[(n * 3 + i * 7) % MURO.length]);
  return (
    <div className="relative isolate min-h-[clamp(640px,94vh,940px)] overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 [perspective:1400px]">
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 0.55 }} transition={{ duration: 1.4 }}
          className="absolute left-1/2 top-1/2 grid w-[230vw] max-w-[3000px] grid-cols-10 gap-3 [transform:translate(-50%,-50%)_rotateX(30deg)_rotateZ(-14deg)] md:w-[150vw] md:gap-4">
          {Array.from({ length: 10 }, (_, n) => <Columna key={n} imgs={col(n)} dur={50 + (n % 5) * 8} sube={n % 2 === 0} />)}
        </motion.div>
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 46% at 50% 52%, color-mix(in srgb, var(--bg) 94%, transparent) 0%, color-mix(in srgb, var(--bg) 74%, transparent) 55%, color-mix(in srgb, var(--bg) 35%, transparent) 100%)" }} />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-bg to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>
      <div className="mx-auto flex min-h-[clamp(640px,94vh,940px)] max-w-7xl flex-col px-5 pt-6 md:px-10">
        <Encabezado />
        <div className="my-auto flex flex-col items-center py-14 text-center">
          <NombreVivo />
          <motion.div {...entra(reduce, 0.55)}><Frase className="mt-7 max-w-[24ch] text-[clamp(1.5rem,2.6vw,2.3rem)]" /></motion.div>
          <motion.div {...entra(reduce, 0.75)} className="mt-9 flex justify-center"><Enlaces /></motion.div>
          <motion.p {...entra(reduce, 0.95)} className="mt-10 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">
            Brío · SystCo IA · Nexus-TIC · Minea · Lupac · MANBAL · FANA
          </motion.p>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 5 · Muro denso + nombres que encienden sus pantallas ---------------- */
const PROYECTOS_MURO = [
  { id: "brio", n: "Brío" }, { id: "systco", n: "SystCo IA" }, { id: "nexus", n: "Nexus-TIC" }, { id: "minea", n: "Minea" },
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
              className={`w-full rounded-[12px] border transition duration-500 ${suyo ? "border-borde" : "border-transparent"} ${activo && suyo ? "border-ac shadow-[0_0_40px_var(--brillo)]" : ""}`}
              style={{ opacity: suyo ? 1 : 0.12, filter: activo && !suyo ? "grayscale(1)" : undefined }} />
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
      <p className="flex flex-wrap gap-x-6"><span>{PERFIL.alias}</span><span>{PERFIL.ubicacion.replace(" · ", ", ")}</span></p>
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
  const [activo, setActivo] = useState<string | null>(null);
  const N = 14;
  // 14 columnas angostas con 24 capturas cada una (aunque todas fueran de laptop, la copia mide más que la columna)
  const col = (n: number) => Array.from({ length: 24 }, (_, i) => MURO[(n * 5 + i * 8) % MURO.length]);
  return (
    <div className="relative isolate min-h-[clamp(640px,94vh,940px)] overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10 [perspective:1600px]">
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: activo ? 0.9 : 0.6 }} transition={{ duration: activo ? 0.4 : 1.4 }}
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

const OPCIONES = [
  { n: "5", t: "Muro denso", C: MuroDenso },
  { n: "4", t: "Muro + tipografía", C: MuroVivo },
  { n: "1", t: "Tipografía viva", C: TipografiaViva },
  { n: "2", t: "Muro de pantallas", C: MuroDePantallas },
  { n: "3", t: "Texto + cinta", C: TextoYCinta },
];

export default function Hero() {
  const [op, setOp] = useState(() => new URLSearchParams(location.search).get("hero") ?? "5");
  useEffect(() => { const u = new URL(location.href); u.searchParams.set("hero", op); history.replaceState(null, "", u); }, [op]);
  const actual = OPCIONES.find((o) => o.n === op) ?? OPCIONES[0];
  return (
    <section className="relative pt-20">
      <style>{`@keyframes cinta{to{transform:translateX(-50%)}}@keyframes muro-sube{to{transform:translateY(-50%)}}@keyframes muro-baja{from{transform:translateY(-50%)}to{transform:translateY(0)}}`}</style>
      <actual.C key={actual.n} />
      {/* Selector temporal para comparar (se quita al elegir) */}
      <div className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 gap-1 rounded-full border border-borde bg-tarjeta/90 p-1 text-xs backdrop-blur">
        {OPCIONES.map((o) => (
          <button key={o.n} onClick={() => setOp(o.n)} className={`rounded-full px-3 py-1.5 transition ${o.n === op ? "bg-ac text-white" : "text-suave hover:text-tx"}`}>{o.n} · {o.t}</button>
        ))}
      </div>
    </section>
  );
}
