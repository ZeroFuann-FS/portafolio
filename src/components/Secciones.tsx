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
  const reduce = useReducedMotion();
  if (i === 0) return <Rotador items={CLIENTES} cada={2200} activo={visto} className="text-sm font-medium text-ac" />;
  if (i === 1) {
    // Línea de 2024 a hoy que se llena, con un punto que late en “hoy”
    return (
      <div className="pt-1.5">
        <div className="relative h-[3px] rounded-full bg-borde">
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-ac" initial={{ width: reduce ? "100%" : "0%" }} animate={{ width: visto ? "100%" : "0%" }} transition={{ duration: 1.6, ease }} />
          <motion.span className="absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-ac" animate={reduce || !visto ? undefined : { scale: [1, 1.6, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 1.8, repeat: Infinity, delay: 1.6 }} />
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-tenue"><span>2024</span><span>2025</span><span className="text-ac">Hoy</span></div>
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
  return <Rotador items={CERTIFICADOS.filter((c) => !c.curso || c.n.startsWith("HCIA")).map((c) => c.n.replace("Certified ", ""))} cada={2600} activo={visto} className="text-sm font-medium text-ac" />;
}

export function Numeros() {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const visto = useInView(ref, { once: true, margin: "-80px" });
  const etiquetas = [
    { es: "empresas como clientes freelance", en: "companies as freelance clients" },
    { es: "trabajando con clientes reales", en: "working with real clients" },
    { es: "proyectos publicados en línea", en: "projects live online" },
    { es: "certificaciones", en: "certifications" },
  ];
  return (
    <section ref={ref} className="relative mx-auto max-w-7xl px-5 py-20 md:px-10">
      <div className="relative grid grid-cols-2 md:grid-cols-4">
        {TEXTOS.numeros.map((n, i) => (
          <Revelar key={i} delay={i * 0.08} className="group relative border-l border-borde px-5 py-5 first:border-l-0 md:px-8 max-md:[&:nth-child(3)]:border-l-0 max-md:[&:nth-child(n+3)]:mt-8">
            {/* Al pasar el mouse, la línea de la izquierda se pinta de morado de arriba a abajo */}
            <span aria-hidden className="absolute -left-px top-0 h-full w-[2px] origin-top scale-y-0 rounded-full bg-ac transition-transform duration-500 ease-out group-hover:scale-y-100" />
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

/* ---------- Sobre mí ---------- */
const DATOS = [
  { k: { es: "Ahora", en: "Now" }, v: { es: "Residencia en ingeniería de software", en: "Software engineering residency" } },
  { k: { es: "Idiomas", en: "Languages" }, v: { es: "Español e inglés (aprendiendo)", en: "Spanish and English (learning)" } },
  { k: { es: "Fuera del código", en: "Off the clock" }, v: { es: "Gym y finanzas personales", en: "Gym and personal finance" } },
];

/** Un hito de “Mi camino”: avisa cuando cruza el centro de la pantalla para que el año grande cambie. */
function Hito({ i, activo, onVer }: { i: number; activo: boolean; onVer: (i: number) => void }) {
  const t = useT();
  const h = TEXTOS.linea[i];
  const ref = useRef<HTMLLIElement>(null);
  const centro = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (centro) onVer(i); }, [centro, i, onVer]);
  return (
    <li ref={ref} className={`relative pb-14 pl-10 transition-opacity duration-500 last:pb-0 lg:pb-20 ${activo ? "opacity-100" : "opacity-40"}`}>
      <span className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-ac transition-colors duration-500 ${activo || h.meta ? "bg-ac" : "bg-bg"}`} />
      <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ac">
        <span className="num lg:hidden">{h.fecha}</span>{t(h.tag)}
      </p>
      <p className={`mt-2 font-display text-2xl font-bold tracking-[-0.02em] md:text-3xl ${h.meta ? "text-ac" : ""}`}>{t(h.titulo)}</p>
      <p className="mt-2 max-w-[46ch] text-[17px] leading-relaxed text-suave">{t(h.t)}</p>
    </li>
  );
}

/** “Mi camino”: a la izquierda un año gigante que se queda fijo y cambia según el hito que estás leyendo;
    a la derecha los hitos, con una línea que se va pintando conforme bajas. */
function LineaTiempo() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  // El último hito no alcanza a llegar al centro de la pantalla: se enciende al terminar la línea
  useMotionValueEvent(scrollYProgress, "change", (v) => { if (v > 0.96) setActivo(TEXTOS.linea.length - 1); });
  const h = TEXTOS.linea[activo];
  return (
    <div className="mt-28">
      <Revelar><p className="lab mb-10">{t(TEXTOS.sobreMi.lineaTitulo)}</p></Revelar>
      <div ref={ref} className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="hidden lg:block">
          <div className="sticky top-[30vh]">
            <div className="relative h-[clamp(7rem,13vw,11rem)] overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p key={activo} initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.5, ease }}
                  className={`num absolute font-display text-[clamp(7rem,13vw,11rem)] font-bold leading-none tracking-[-0.06em] ${h.meta ? "text-ac" : ""}`}>
                  {h.fecha}
                </motion.p>
              </AnimatePresence>
            </div>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">
              {String(activo + 1).padStart(2, "0")} <span className="text-borde">/</span> {String(TEXTOS.linea.length).padStart(2, "0")}
            </p>
          </div>
        </div>
        <div className="relative">
          <div aria-hidden className="absolute bottom-0 left-0 top-2 w-px bg-borde" />
          <motion.div aria-hidden className="absolute bottom-0 left-0 top-2 w-px origin-top bg-ac" style={{ scaleY: scrollYProgress }} />
          <ul>
            {TEXTOS.linea.map((_, i) => <Hito key={i} i={i} activo={i <= activo} onVer={setActivo} />)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Frase que se enciende palabra por palabra conforme bajas. */
function FraseViva({ texto }: { texto: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 35%"] });
  const palabras = `“${texto}”`.split(" ");
  return (
    <p ref={ref} className="font-serif text-3xl italic leading-snug md:text-4xl">
      {palabras.map((w, i) => <Palabra key={i} w={w} p={scrollYProgress} desde={i / palabras.length} hasta={(i + 1) / palabras.length} />)}
    </p>
  );
}
function Palabra({ w, p, desde, hasta }: { w: string; p: ReturnType<typeof useScroll>["scrollYProgress"]; desde: number; hasta: number }) {
  const opacity = useTransform(p, [desde, hasta], [0.18, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

/** Foto que se inclina un poco siguiendo al mouse. */
function FotoInclinable({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [rot, setRot] = useState({ x: 0, y: 0 });
  return (
    <div className="[perspective:1000px]"
      onMouseMove={(e) => { if (reduce) return; const r = e.currentTarget.getBoundingClientRect(); setRot({ x: ((e.clientY - r.top) / r.height - 0.5) * -8, y: ((e.clientX - r.left) / r.width - 0.5) * 10 }); }}
      onMouseLeave={() => setRot({ x: 0, y: 0 })}>
      <div className="transition-transform duration-300 ease-out" style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}>{children}</div>
    </div>
  );
}

export function SobreMi() {
  const t = useT();
  return (
    <section id="sobre-mi" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-10">
      <Encabezado n="01" titulo={t(TEXTOS.sobreMi.titulo)} />
      <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr]">
        <Revelar>
          <div className="relative mx-auto max-w-[400px]">
            <div aria-hidden className="absolute -inset-6 -z-10 rounded-[40px] opacity-80 blur-3xl" style={{ background: "radial-gradient(closest-side, var(--brillo), transparent)" }} />
            <FotoInclinable>
              <div className="relative overflow-hidden rounded-card border border-borde shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)]">
                <img src="/img/foto-noche.webp" alt="Jose Juan Juarez" loading="lazy" className="aspect-[4/5] w-full object-cover object-[55%_40%]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-sm text-white/75">{PERFIL.alias}</p>
                  <p className="font-display text-lg font-bold leading-tight text-white">{PERFIL.nombreCompleto}</p>
                </div>
              </div>
            </FotoInclinable>
          </div>
        </Revelar>

        <div>
          <FraseViva texto={t(TEXTOS.sobreMi.frase)} />
          <div className="mt-7 space-y-4 text-lg leading-relaxed text-suave">
            {TEXTOS.sobreMi.parrafos.slice(0, 2).map((p, i) => <Revelar key={i} delay={i * 0.08}><p>{t(p)}</p></Revelar>)}
          </div>
          {/* Ficha: renglones con línea punteada, sin cajas */}
          <dl className="mt-9">
            {DATOS.map((d, i) => (
              <Revelar key={i} delay={0.1 + i * 0.06}>
                <div className="group flex items-baseline gap-4 border-b border-dashed border-borde py-3.5">
                  <dt className="w-36 shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue transition group-hover:text-ac">{t(d.k)}</dt>
                  <dd className="text-[17px] transition-transform duration-300 group-hover:translate-x-1">{t(d.v)}</dd>
                </div>
              </Revelar>
            ))}
          </dl>
        </div>
      </div>
      <LineaTiempo />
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
