/* Proyectos: cada uno es una pantalla completa que se queda fija mientras la siguiente se le encima. */
import { useEffect, useRef, useState, type PointerEvent as Puntero, type RefObject } from "react";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { OTROS, PROYECTOS, TEXTOS, type Proyecto } from "../data/contenido";
import { irA } from "../lib/desplazar";
import { TACTIL } from "../lib/aparato";
import { useEstado, useT } from "../lib/estado";
import { Mezcla, Revelar } from "./efectos";
import { IcoExterno } from "./iconos";

/** Laptop y celular con su captura. */
function Pantallas({ p }: { p: Proyecto }) {
  const { tema } = useEstado();
  return (
    <>
      <div className="rounded-[14px] bg-[#1a1a1d] p-[7px] shadow-[0_50px_90px_-30px_rgba(0,0,0,.75)] ring-1 ring-white/15 lg:rounded-[20px] lg:p-[10px]">
        <img src={tema === "claro" && p.imgClaro ? p.imgClaro : p.img} alt={p.nombre} loading="lazy" className="aspect-[1400/875] w-full rounded-[8px] object-cover object-top lg:rounded-[11px]" />
      </div>
      {p.movil && (
        <div className="absolute -bottom-[9%] left-[3%] w-[23%] rounded-[15px] bg-[#1a1a1d] p-[4px] shadow-[0_30px_60px_-15px_rgba(0,0,0,.85)] ring-1 ring-white/20 [transform:translateZ(90px)] lg:-left-[4%] lg:rounded-[24px] lg:p-[6px]">
          <img src={p.movil} alt="" loading="lazy" className="aspect-[600/1200] w-full rounded-[11px] object-cover object-top lg:rounded-[18px]" />
        </div>
      )}
    </>
  );
}

/* El conciliador no tiene pantallas: se ven sus documentos, con renglones reales de los datos del proyecto */
const PARTES = ["ARN-2045", "TOR-M8", "ESP-120"];
const HOJAS = [
  { t: { es: "Pedimento", en: "Customs entry" }, d: { es: "lo que se declaró", en: "what was declared" }, c: ["500", "4,000", "300"] },
  { t: { es: "Factura", en: "Invoice" }, d: { es: "lo que se cobró", en: "what was billed" }, c: ["500", "4,000", "300"] },
  { t: { es: "Inventario", en: "Inventory" }, d: { es: "lo que llegó", en: "what arrived" }, c: ["480", "4,000", "300"] },
];
function Hoja({ i, entra }: { i: number; entra: MotionValue<number> }) {
  const t = useT();
  const h = HOJAS[i];
  // Empiezan encimadas y se separan para compararse
  const x = useTransform(entra, [0.35, 1], [`${(1 - i) * 92}%`, "0%"]);
  const rotate = useTransform(entra, [0.35, 1], [(i - 1) * 9, (i - 1) * 2.5]);
  return (
    <motion.div style={{ x, rotate }} className="will-change-transform bg-[#f6f6f7] px-[7%] pb-[14%] pt-[9%] text-[#0a0a0b] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
      <p className="font-display text-[clamp(.72rem,1.35vw,1.25rem)] font-bold tracking-[-0.02em]">{t(h.t)}</p>
      <p className="text-[clamp(.6rem,.85vw,.82rem)] text-[#63636b]">{t(h.d)}</p>
      <div className="mt-[14%] border-t border-[#0a0a0b]">
        {PARTES.map((p, k) => (
          <div key={p} className={`flex flex-wrap items-baseline justify-between gap-x-2 border-b border-[#d4d4d8] py-[7%] ${k ? "text-[#63636b]" : ""}`}>
            <span className="text-[clamp(.58rem,.85vw,.82rem)]">{p}</span>
            <span className={`num text-[clamp(.75rem,1.2vw,1.15rem)] font-semibold ${!k && i === 2 ? "bg-[#6d28d9] px-1.5 text-white" : ""}`}>{h.c[k]}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
function Documentos({ entra }: { entra: MotionValue<number> }) {
  const t = useT();
  const opacity = useTransform(() => Math.max(0, (entra.get() - 0.8) * 5));
  return (
    <div className="py-[4%]">
      <div className="grid grid-cols-3 gap-[3%]">{HOJAS.map((_, i) => <Hoja key={i} i={i} entra={entra} />)}</div>
      <motion.p style={{ opacity }} className="mt-[7%] flex items-baseline justify-end gap-4 text-right">
        <span className="text-[15px] text-suave">{t({ es: "ARN-2045, se declararon 500 y llegaron 480", en: "ARN-2045, 500 declared and 480 arrived" })}</span>
        <span className="whitespace-nowrap font-display text-2xl font-extrabold tracking-[-0.03em] lg:text-4xl">{t({ es: "faltan 20", en: "20 missing" })}</span>
      </motion.p>
    </div>
  );
}

function Enlaces({ p }: { p: Proyecto }) {
  const t = useT();
  const x = TEXTOS.proyectos;
  const codigo = t(p.vitrina ? x.verCapturas : x.verCodigo);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px] font-semibold">
      <a href={p.vivo ?? p.codigo} target="_blank" rel="noreferrer" className="group inline-flex h-11 items-center gap-2 rounded-full bg-tx px-5 text-bg transition hover:opacity-90 active:scale-[0.97]">
        {p.vivo ? t(x.verSitio) : codigo} <IcoExterno size={16} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
      {p.vivo && p.codigo && <a href={p.codigo} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-suave underline decoration-borde underline-offset-[6px] transition hover:text-tx hover:decoration-tx">{codigo}</a>}
    </div>
  );
}

function Panel({ p, i, marca, sigue }: { p: Proyecto; i: number; marca: RefObject<HTMLDivElement | null>; sigue: RefObject<HTMLDivElement | null> }) {
  const t = useT();
  const quieta = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  // Si la pantalla es más chica que el panel, primero se termina de leer y luego se queda fijo
  // (con lvh y no con innerHeight: en iPhone cambia al esconderse la barra de Safari y la pantalla brincaba)
  const [alto, setAlto] = useState(0);
  useEffect(() => {
    const o = new ResizeObserver(() => setAlto(ref.current!.offsetHeight));
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);

  const { scrollYProgress: llega } = useScroll({ target: marca, offset: ["start end", "start start"] });
  // En celular la pantalla se endereza una sola vez al aparecer: moverla junto con el dedo se traba, sobre todo con bajo consumo
  const pantalla = useRef<HTMLDivElement>(null);
  const seVe = useInView(pantalla, { once: true, amount: 0.25 });
  const sola = useMotionValue(0);
  useEffect(() => {
    if (!TACTIL || !seVe) return;
    const a = animate(sola, 1, { duration: 0.9, ease: [0.22, 1, 0.36, 1] });
    return () => a.stop();
  }, [seVe, sola]);
  const entra = TACTIL ? sola : llega;
  const { scrollYProgress: tapa } = useScroll({ target: sigue, offset: ["start end", "start start"] });
  const ultimo = i === PROYECTOS.length - 1;
  const scale = useTransform(tapa, [0, 1], [1, ultimo ? 1 : 0.92]);
  // En forma de función: con rangos, el navegador anima la opacidad por su cuenta y con estas marcas la calcula mal
  const sombra = useTransform(() => (ultimo ? 0 : tapa.get() * 0.7));

  // La pantalla llega acostada y se endereza; el mouse la inclina un poco
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 18 }), sy = useSpring(my, { stiffness: 90, damping: 18 });
  const rotateX = useTransform(() => (1 - entra.get()) * 38 + 5 - sy.get() * 7);
  const rotateY = useTransform(() => -13 + entra.get() * 3 + sx.get() * 10);
  const y = useTransform(entra, [0, 1], [TACTIL ? 40 : 150, 0]);
  const nombreX = useTransform(entra, [0, 1], ["9%", "0%"]);
  const mover = (e: Puntero) => {
    if (quieta || e.pointerType !== "mouse") return;
    mx.set((e.clientX / innerWidth) * 2 - 1); my.set((e.clientY / innerHeight) * 2 - 1);
  };

  return (
    <article ref={ref} onPointerMove={mover} style={{ top: `min(0px, calc(100lvh - ${alto}px))` }} className="sticky">
      <motion.div style={quieta || TACTIL ? undefined : { scale }} className="relative min-h-svh origin-top rounded-t-[28px] lg:overflow-hidden border-t border-borde bg-bg2 lg:rounded-t-[44px]">
        <div className="mx-auto flex min-h-svh max-w-7xl flex-col px-5 pb-24 pt-10 md:px-10 lg:pb-[76px] lg:pt-[max(7svh,72px)]">
          <motion.h3 style={{ whiteSpace: "nowrap", x: quieta || TACTIL ? 0 : nombreX, fontSize: `min(${(118 / Math.max(p.nombre.length, 6.5)).toFixed(1)}vw, ${Math.round(1900 / Math.max(p.nombre.length, 6.5))}px, 21.5svh)` }}
            className="will-change-transform font-display font-extrabold leading-[0.95] tracking-[-0.055em]">{p.nombre}</motion.h3>
          <div className="relative z-10 grid flex-1 gap-x-14 gap-y-12 max-lg:mt-2 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col justify-center max-lg:order-2 lg:pt-6">
              <p className="text-[15px] text-tenue">{t(p.tipo)}</p>
              <p className="mt-4 text-[17px] leading-relaxed text-tenue">{t(p.problema)}</p>
              <p className="mt-3 text-[17px] leading-relaxed text-suave"><Mezcla texto={t(p.solucion)} /></p>
              <ul className="mt-5 border-t border-linea">
                {p.logros.map((l, j) => <li key={j} className="border-b border-linea py-2.5 text-[15px] leading-snug text-tenue"><Mezcla texto={t(l)} /></li>)}
              </ul>
              <p className="mb-6 mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-tenue">{p.tec.map((x) => <span key={x}>{x}</span>)}</p>
              <Enlaces p={p} />
            </div>
            <div ref={pantalla} className="flex items-center [perspective:1500px] max-lg:mb-6 lg:-mt-[17svh]">
              <motion.div style={quieta ? undefined : { rotateX, rotateY, y }} className="relative w-full will-change-transform [transform-style:preserve-3d]">
                {p.img ? <Pantallas p={p} /> : <Documentos entra={entra} />}
              </motion.div>
            </div>
          </div>
        </div>
        {!quieta && !TACTIL && <motion.div aria-hidden style={{ opacity: sombra }} className="pointer-events-none absolute inset-0 z-30 bg-black will-change-[opacity]" />}
      </motion.div>
    </article>
  );
}

type Marcas = RefObject<HTMLDivElement | null>[];

/** Barra que se queda abajo mientras ves los proyectos: un clic y vas directo a cualquiera. */
function Botones({ marcas }: { marcas: Marcas }) {
  const t = useT();
  const fila = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", () => setActivo(Math.max(0, PROYECTOS.filter((_, i) => marcas[i].current!.getBoundingClientRect().top < innerHeight / 2).length - 1)));
  // En celular la fila se recorre sola para que se vea el proyecto actual
  useEffect(() => {
    const f = fila.current!, b = f.children[activo] as HTMLElement;
    f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [activo]);
  // Mismo lugar al que llega el menú: el proyecto ya acomodado y sin que la barra de arriba lo tape
  const ir = (i: number) => {
    const m = marcas[i].current!, sobra = (m.nextElementSibling as HTMLElement).offsetHeight - innerHeight;
    irA(m.getBoundingClientRect().top + scrollY.get() + (innerWidth < 1024 ? -50 : sobra > 60 ? 0 : Math.max(40, sobra)));
  };
  return (
    <nav aria-label={t(TEXTOS.proyectos.titulo)} className="sticky bottom-0 z-40 border-t border-linea bg-bg2">
      <div ref={fila} className="relative mx-auto flex w-full gap-x-7 overflow-x-auto px-5 [scrollbar-width:none] lg:w-fit lg:gap-x-10 [&::-webkit-scrollbar]:hidden">
        {PROYECTOS.map((p, i) => (
          <button key={p.id} onClick={() => ir(i)} aria-pressed={i === activo} className={`flex h-14 shrink-0 items-center gap-2.5 whitespace-nowrap text-lg outline-none transition-colors focus-visible:text-ac ${i === activo ? "font-semibold text-tx" : "text-tenue hover:text-suave"}`}>
            <span aria-hidden className={`h-2 w-2 rounded-full transition ${i === activo ? "bg-ac" : "scale-50 bg-tenue"}`} />{p.nombre}
          </button>
        ))}
      </div>
    </nav>
  );
}

function Lista() {
  const t = useT();
  return (
    <div className="relative z-10 mx-auto max-w-7xl px-5 py-24 md:px-10">
      <Revelar><h3 className="mb-8 font-display text-2xl font-bold tracking-[-0.025em] md:text-3xl">{t(TEXTOS.proyectos.otros)}</h3></Revelar>
      <div className="border-t border-linea">
        {OTROS.map((o) => (
          <a key={o.nombre} href={o.url} target="_blank" rel="noreferrer" className="group relative grid items-baseline gap-x-8 gap-y-1 border-b border-linea py-5 md:grid-cols-[1fr_1.3fr_170px_20px]">
            <span className="font-display text-xl font-bold tracking-[-0.025em] transition-transform duration-300 group-hover:translate-x-2 md:text-2xl">{o.nombre}</span>
            <span className="text-[15px] text-tenue transition-colors group-hover:text-suave">{t(o.t)}</span>
            <span className="text-sm text-tenue">{o.tec.replace(" · ", ", ")}</span>
            <IcoExterno size={17} className="hidden self-center text-tenue transition group-hover:text-ac md:block" />
            {o.img && <img src={o.img} alt="" loading="lazy" className="pointer-events-none absolute right-9 top-1/2 z-10 hidden w-48 -translate-y-1/2 rotate-3 scale-90 rounded-lg opacity-0 shadow-2xl transition duration-300 group-hover:rotate-0 group-hover:scale-100 group-hover:opacity-100 lg:block" />}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Proyectos() {
  const t = useT();
  // Marcas sin alto antes de cada panel: miden el avance aunque el panel esté fijo
  const marcas = useRef(Array.from({ length: PROYECTOS.length + 1 }, () => ({ current: null as HTMLDivElement | null }))).current;
  return (
    <section aria-label={t(TEXTOS.proyectos.titulo)}>
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-20 md:px-10 md:pb-20">
        <Revelar>
          <h2 className="font-display text-5xl font-extrabold tracking-[-0.04em] md:text-7xl">{t(TEXTOS.proyectos.titulo)}</h2>
          <p className="mt-4 max-w-2xl text-lg text-tenue">{t(TEXTOS.proyectos.sub)}</p>
        </Revelar>
      </div>
      <div className="relative">
        {/* El menú llega aquí: con Brío ya acomodado, no a la mitad */}
        <div id="proyectos" aria-hidden className="absolute top-[20px] lg:top-[110px]" />
        {PROYECTOS.flatMap((p, i) => [
          <div key={`m${p.id}`} ref={marcas[i]} aria-hidden />,
          <Panel key={p.id} p={p} i={i} marca={marcas[i]} sigue={marcas[i + 1]} />,
          // Tramo en que el proyecto se queda quieto para leerlo
          <div key={`p${p.id}`} aria-hidden className="h-[45svh] lg:h-[80svh]" />,
        ])}
        <div ref={marcas[PROYECTOS.length]} aria-hidden />
        <Botones marcas={marcas} />
      </div>
      <Lista />
    </section>
  );
}
