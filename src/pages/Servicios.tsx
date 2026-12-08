/* Página para clientes (solo español). */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { PERFIL } from "../data/contenido";
import { enlaceWhatsApp, enviarMensaje } from "../lib/servicios-externos";
import { IcoCopiar, IcoCorreo, IcoEnviar, IcoExterno, IcoFlecha, IcoMas, IcoPalomita, IcoWhatsApp } from "../components/iconos";
import { Encabezado, Revelar, TextoDividido, ease } from "../components/efectos";
import { NotaPrivacidad } from "../components/Final";

const WA = enlaceWhatsApp("¡Hola Jose Juan! Vi tu página y me gustaría cotizar un proyecto.");
// Campos con relleno suave, sin borde hasta que los tocas (igual que en el portafolio)
const campo = "w-full rounded-xl border border-transparent bg-tarjeta px-4 py-3.5 text-tx outline-none transition placeholder:text-tenue hover:border-borde focus:border-ac";

/* Sitios reales que van pasando en la ventana del inicio */
const VITRINA = [
  { tipo: "Pedidos y panel de ventas", n: "Alitas Lita", url: "alitas-lita.pages.dev", img: "/img/alitas-laptop.webp" },
  { tipo: "Catálogo industrial", n: "Lupac Industrial", url: "lu-pac.com", img: "/img/lupac-laptop.webp" },
  { tipo: "Tienda en línea", n: "Minea Company", url: "minea05-company.vercel.app", img: "/img/minea-productos.webp" },
  { tipo: "Sitio con cotizador", n: "Grupo MANBAL", url: "zerofuann-fs.github.io/manbal", img: "/img/manbal-laptop.webp" },
  { tipo: "Sistema web completo", n: "Brío", url: "mi-brio.vercel.app", img: "/img/brio-laptop-oscuro.webp" },
];

const ICONOS = {
  web: <path d="M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01" />,
  tienda: <path d="M4 7h16l-1.5 11h-13zM9 7a3 3 0 0 1 6 0" />,
  sistema: <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />,
  soporte: <path d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2M21 3v5h-5" />,
};

const SERVICIOS: { n: string; i: keyof typeof ICONOS; t: string; d: string; inc: string[]; ideal: string }[] = [
  { n: "01", i: "web", t: "Páginas web", d: "Que tu negocio aparezca en Google y te contacten.", inc: ["Diseño con tu marca", "Adaptable a celular", "SEO desde el inicio", "WhatsApp, mapa y formulario"], ideal: "Negocios locales, despachos, profesionistas" },
  { n: "02", i: "tienda", t: "Tiendas y catálogos", d: "Muestra tus productos y recibe pedidos sin complicarte.", inc: ["Catálogo con fotos y precios", "Pedidos por WhatsApp", "Fácil de actualizar", "Rápida con muchos productos"], ideal: "Emprendimientos, distribuidores, artesanos" },
  { n: "03", i: "sistema", t: "Sistemas a la medida", d: "Deja el papel y Excel con herramientas hechas para ti.", inc: ["Cotizadores y calculadoras", "Reservas y citas", "Usuarios y paneles", "Inventarios y reportes"], ideal: "Empresas con procesos que hoy son manuales" },
  { n: "04", i: "soporte", t: "Mantenimiento", d: "Tu página al día, sin que tengas que pensar en ella.", inc: ["Cambios de textos y fotos", "Dominio y alojamiento", "Respaldos y seguridad", "Soporte directo conmigo"], ideal: "Quien ya tiene página y quiere olvidarse de ella" },
];

/** Trabajos entregados. estado: aclaración honesta cuando el negocio ya cerró (el sitio sigue como muestra). */
const TRABAJOS: { n: string; g: string; d: string; img: string; url?: string; estado?: string }[] = [
  { n: "Alitas Lita", g: "Alitas y boneless", d: "Página de pedidos por WhatsApp con panel de ventas, gastos y promos para la dueña.", img: "/img/alitas-laptop.webp", url: "https://alitas-lita.pages.dev" },
  { n: "Lupac Industrial", g: "Maquinaria industrial", d: "Catálogo por modelos con enfoque en SEO y dominio propio.", img: "/img/lupac-laptop.webp", url: "https://lu-pac.com" },
  { n: "Minea Company", g: "Dulces artesanales", d: "Tienda en línea con carrito que arma el pedido para WhatsApp.", img: "/img/minea-productos.webp", url: "https://minea05-company.vercel.app", estado: "El negocio ya cerró, el sitio queda como muestra." },
  { n: "Grupo MANBAL", g: "Topografía", d: "Sitio con cotizador en línea de medición de terrenos.", img: "/img/manbal-laptop.webp", url: "https://zerofuann-fs.github.io/manbal/", estado: "El negocio ya cerró, el sitio queda como muestra." },
  { n: "FANA", g: "Ingeniería vial", d: "Sitio informativo con proyectos y normativas.", img: "/img/fana-laptop.webp", url: "https://zerofuann-fs.github.io/fana/", estado: "El negocio ya cerró, el sitio queda como muestra." },
];

const PASOS = [
  { t: "Platicamos", d: "Me cuentas tu negocio y lo que necesitas. Sin compromiso y sin tecnicismos." },
  { t: "Propuesta", d: "Te mando por escrito qué incluye, cuánto tarda y cuánto cuesta." },
  { t: "Desarrollo", d: "Construyo y te enseño avances para que opines en cada etapa." },
  { t: "Publicación", d: "Lo pongo en línea con tu dominio y te explico cómo usarlo." },
];

const RAZONES = [
  { t: "Hablas directo conmigo", d: "Quien te atiende es quien programa. Sin intermediarios ni mensajes que se pierden.", p: "4 negocios atendidos así desde 2024" },
  { t: "Pensado para el celular", d: "La mayoría de tus clientes te va a ver desde el teléfono, así que diseño primero para ahí.", p: "Todos mis sitios se adaptan a cualquier pantalla" },
  { t: "Que te encuentren", d: "Títulos, descripciones y velocidad cuidados para que Google entienda tu página.", p: "Lupac está en línea con su propio dominio" },
  { t: "No te quedas solo", d: "Te explico cómo hacer cambios sencillos y sigo disponible cuando necesites algo más.", p: "Ajustes después de publicar" },
];

const PREGUNTAS = [
  { p: "¿Cuánto cuesta una página?", r: "Depende de lo que necesites: no cuesta lo mismo una página de presentación que una tienda o un sistema. Platícame tu idea y te mando una cotización gratis con todo por escrito, sin costos escondidos." },
  { p: "¿Cuánto tiempo tarda?", r: "Una página sencilla suele estar en una o dos semanas. Tiendas y sistemas dependen de lo que lleven, y el tiempo exacto va en la propuesta antes de empezar." },
  { p: "¿Necesito tener dominio y alojamiento?", r: "No. Te ayudo a elegir y comprar tu dominio (por ejemplo, tunegocio.com) y me encargo de publicarla. El dominio queda a tu nombre." },
  { p: "¿Qué necesito para empezar?", r: "Saber qué ofreces y a quién. Si tienes logo, fotos o textos, perfecto; si no, te guío para conseguirlos o los preparamos juntos." },
  { p: "¿Puedo hacer cambios después?", r: "Sí. Te enseño a cambiar lo básico y, si prefieres que yo me encargue, puedo darle mantenimiento." },
  { p: "¿Trabajas con negocios de otras ciudades?", r: "Sí. Trabajo en línea con negocios de cualquier parte de México. Platicamos por videollamada o WhatsApp y te enseño avances por el mismo medio." },
];

function Carta({ img, n, d, abre, frente }: { img: string; n: string; d: number; abre: MotionValue<number>; frente: boolean }) {
  const x = useTransform(abre, (a) => `${d * 34 * a}%`);
  return (
    <motion.div style={{ x }}>
      <div className={`overflow-hidden rounded-[14px] border bg-bg2 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.75)] transition-colors ${frente ? "border-ac/60" : "border-borde"}`}>
        <img src={img} alt={n} className="aspect-[16/10] w-full object-cover object-top" />
      </div>
    </motion.div>
  );
}

/** Abanico de sitios reales debajo del título: el elegido al frente, los demás detrás inclinados.
    Al bajar se abren un poco más. No cambia solo: se elige con clic o con los nombres. */
function Abanico() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const abre = useTransform(scrollYProgress, [0.2, 0.6], [1, 1.35]);
  const n = VITRINA.length;
  return (
    <div ref={ref} className="relative">
      <div className="relative mx-auto h-[clamp(220px,42vw,520px)] max-w-6xl [perspective:1600px]">
        {VITRINA.map((v, k) => {
          // Posición relativa al elegido: -2, -1, 0, 1 (en círculo)
          let d = k - i; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
          const frente = d === 0;
          return (
            <motion.button key={v.n} onClick={() => setI(k)} aria-label={`Ver ${v.n}`} aria-pressed={frente}
              className="absolute left-1/2 top-0 w-[min(78%,760px)] origin-bottom"
              style={{ zIndex: 10 - Math.abs(d), x: "-50%" }}
              animate={reduce ? undefined : { rotate: d * 7, y: Math.abs(d) * 26, scale: 1 - Math.abs(d) * 0.07, opacity: Math.abs(d) > 1 ? 0.55 : 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 22 }}
              whileHover={frente ? { y: -6 } : { y: Math.abs(d) * 26 - 12 }}>
              <Carta img={v.img} n={v.n} d={d} abre={abre} frente={frente} />
            </motion.button>
          );
        })}
      </div>
      {/* Nombres para elegir */}
      <div className="relative z-20 mt-6 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 text-[15px] font-medium">
        {VITRINA.map((v, k) => (
          <span key={v.n} className="flex items-center">
            {k > 0 && <span aria-hidden className="mx-3 text-tenue/60">/</span>}
            <button onClick={() => setI(k)} aria-pressed={k === i} className={`relative py-1 transition ${k === i ? "text-tx" : "text-tenue hover:text-suave"}`}>
              {v.n}
              <span aria-hidden className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-ac transition-transform duration-300 ${k === i ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          </span>
        ))}
      </div>
      <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{VITRINA[i].tipo}</p>
    </div>
  );
}

/** Pregunta frecuente: renglón con línea, se abre con un clic. */
function Pregunta({ p, r, i }: { p: string; r: string; i: number }) {
  const [a, setA] = useState(i === 0);
  return (
    <div className="border-b border-borde">
      <button onClick={() => setA(!a)} aria-expanded={a} className="group flex w-full items-center justify-between gap-4 py-6 text-left">
        <span className={`font-display text-lg font-bold transition md:text-xl ${a ? "text-tx" : "text-suave group-hover:text-tx"}`}>{p}</span>
        <motion.span animate={{ rotate: a ? 45 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="shrink-0 text-ac"><IcoMas size={20} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {a && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="max-w-[62ch] overflow-hidden pb-6 text-[17px] leading-relaxed text-suave">{r}</motion.p>}
      </AnimatePresence>
    </div>
  );
}

function CopiarCorreo() {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={() => navigator.clipboard?.writeText(PERFIL.correo).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); })}
      aria-live="polite" className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-borde px-3 py-1.5 text-xs font-medium text-suave transition hover:border-ac hover:text-tx active:scale-95">{ok ? <><IcoPalomita size={13} className="text-ac" />Copiado</> : <><IcoCopiar size={13} />Copiar</>}</button>
  );
}

function FormCotizacion() {
  const [f, setF] = useState({ nombre: "", negocio: "", servicio: "Página web", contacto: "", mensaje: "", _honey: "" });
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (f._honey) return;
    setEstado("enviando");
    try { await enviarMensaje({ origen: "servicios", tipo: f.servicio, nombre: f.nombre, contacto: f.contacto, empresa: f.negocio, mensaje: f.mensaje }, `Cotización: ${f.servicio} · ${f.negocio || f.nombre}`); setEstado("ok"); }
    catch { setEstado("error"); }
  };
  if (estado === "ok") return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="grid min-h-[360px] place-items-center text-center">
      <div><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-tx text-bg"><IcoPalomita size={26} /></span><p className="mt-4 font-display text-3xl font-bold">¡Gracias!</p><p className="mt-3 text-suave">Recibí tu mensaje. Te contacto muy pronto.</p></div>
    </motion.div>
  );
  return (
    <form onSubmit={enviar} className="space-y-5">
      <div>
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">¿Qué necesitas?</p>
        <div className="flex flex-wrap gap-2">
          {["Página web", "Tienda o catálogo", "Sistema a la medida", "Mantenimiento", "No sé todavía"].map((x) => (
            <button type="button" key={x} onClick={() => setF({ ...f, servicio: x })} aria-pressed={f.servicio === x}
              className={`rounded-full border px-4 py-2 text-sm transition active:scale-95 ${f.servicio === x ? "border-tx bg-tx text-bg" : "border-borde text-suave hover:border-tx/40 hover:text-tx"}`}>{x}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={campo} placeholder="Tu nombre" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required />
        <input className={campo} placeholder="Tu negocio (opcional)" value={f.negocio} onChange={(e) => setF({ ...f, negocio: e.target.value })} />
      </div>
      <input className={campo} placeholder="Tu WhatsApp o correo" value={f.contacto} onChange={(e) => setF({ ...f, contacto: e.target.value })} required />
      <textarea className={`${campo} min-h-[130px] resize-none`} placeholder="Cuéntame un poco de tu idea" value={f.mensaje} onChange={(e) => setF({ ...f, mensaje: e.target.value })} required />
      <input className="hidden" tabIndex={-1} autoComplete="off" value={f._honey} onChange={(e) => setF({ ...f, _honey: e.target.value })} aria-hidden />
      <div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="max-w-xs space-y-1">
          <p className="text-xs text-tenue">La cotización es gratis y sin compromiso. Te respondo lo antes posible.</p>
          <NotaPrivacidad />
        </div>
        <button disabled={estado === "enviando"} className="group inline-flex h-12 items-center gap-2 rounded-full bg-tx px-7 text-[15px] font-semibold text-bg transition hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60">{estado === "enviando" ? <><span className="cargando" aria-hidden />Enviando…</> : <>Pedir cotización <IcoEnviar className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></>}</button>
      </div>
      {estado === "error" && <p className="text-sm text-red-400">No se pudo enviar. Escríbeme por WhatsApp o a {PERFIL.correo}.</p>}
    </form>
  );
}

/** Pasos del proceso: la línea se pinta conforme bajas. */
function Proceso() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  return (
    <div ref={ref} className="relative">
      <div aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-px bg-borde md:block" />
      <motion.div aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-px origin-left bg-ac md:block" style={{ scaleX: scrollYProgress }} />
      <ol className="grid gap-10 md:grid-cols-4 md:gap-8">
        {PASOS.map((p, i) => (
          <Revelar key={p.t} delay={i * 0.1}>
            <li className="relative">
              <span className="relative z-10 block h-[15px] w-[15px] rounded-full border-2 border-ac bg-bg" />
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ac">Paso {i + 1}</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">{p.t}</h3>
              <p className="mt-2 text-suave">{p.d}</p>
            </li>
          </Revelar>
        ))}
      </ol>
    </div>
  );
}

export default function Servicios() {
  useEffect(() => { document.title = "Desarrollo web y sistemas para negocios | ZeroFuann"; document.documentElement.lang = "es"; }, []);
  return (
    <>
      {/* Inicio: título al centro y debajo un abanico con sitios reales */}
      <section className="relative overflow-hidden pt-28 md:pt-32">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[38%] -z-10 h-[60vh] w-[80vw] -translate-x-1/2 rounded-full opacity-70 blur-[110px]" style={{ background: "radial-gradient(closest-side, var(--brillo), transparent)" }} />
        <div className="mx-auto max-w-5xl px-5 text-center md:px-10">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap justify-center gap-x-6 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">
            <span>Desarrollo web y sistemas</span><span>Para negocios de todo México</span>
          </motion.p>
          <h1 className="mt-6 font-display text-[clamp(2.2rem,4.8vw,4.3rem)] font-extrabold leading-[0.97] tracking-[-0.05em]">
            <TextoDividido texto="Páginas, tiendas y sistemas" delay={0.1} />
            <span className="block text-ac"><TextoDividido texto="que trabajan por tu negocio." delay={0.4} /></span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-suave md:text-xl">
            Desde la primera plática hasta que está publicado y tus clientes lo usan. Hablas directo conmigo, sin intermediarios.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <a href={WA} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#25d366] px-7 text-[15px] font-semibold text-[#062b14] transition hover:-translate-y-0.5 hover:brightness-105"><IcoWhatsApp size={20} />Escríbeme por WhatsApp</a>
            <a href="#contacto" className="group inline-flex items-center gap-2 text-[15px] font-semibold text-tx underline decoration-borde underline-offset-[6px] transition hover:decoration-ac">Cotiza gratis <IcoFlecha size={16} className="transition group-hover:translate-x-1" /></a>
          </motion.div>
        </div>
        <motion.div className="mt-14 px-5" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.9, ease }}>
          <Abanico />
        </motion.div>
        <div className="relative mx-auto mt-24 grid max-w-7xl grid-cols-2 px-5 md:grid-cols-4 md:px-10">
          {[["5", "negocios atendidos"], ["2024", "trabajando con clientes"], ["100%", "se ven bien en celular"], ["1 a 1", "hablas directo conmigo"]].map(([v, l], i) => (
            <Revelar key={l} delay={i * 0.06} className="group relative border-l border-borde px-5 py-4 first:border-l-0 md:px-8 max-md:[&:nth-child(3)]:border-l-0">
              <span aria-hidden className="absolute -left-px top-0 h-full w-[2px] origin-top scale-y-0 bg-ac transition-transform duration-500 group-hover:scale-y-100" />
              <p className="num font-display text-4xl font-bold tracking-[-0.04em]">{v}</p><p className="mt-2 text-sm text-suave">{l}</p>
            </Revelar>
          ))}
        </div>
      </section>

      {/* Servicios: un renglón por servicio, sin tarjetas */}
      <section id="servicios" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-28 md:px-10">
        <Encabezado titulo="Lo que puedo hacer por tu negocio" />
        <div className="border-t border-borde">
          {SERVICIOS.map((x, i) => (
            <Revelar key={x.n} delay={i * 0.06}>
              <article className="group relative grid gap-x-10 gap-y-5 border-b border-borde py-10 md:grid-cols-[90px_1fr] lg:grid-cols-[90px_1fr_1.1fr]">
                <span aria-hidden className="absolute -left-px top-0 hidden h-full w-[2px] origin-top scale-y-0 bg-ac transition-transform duration-500 group-hover:scale-y-100 md:block" />
                <div className="flex items-center gap-4 md:block md:pl-5">
                  <span className="text-ac"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{ICONOS[x.i]}</svg></span>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-tenue md:mt-3">{x.n}</p>
                </div>
                <div>
                  <h3 className="font-display text-3xl font-bold tracking-[-0.03em]">{x.t}</h3>
                  <p className="mt-3 max-w-[40ch] text-lg text-suave">{x.d}</p>
                  <p className="mt-5 text-sm text-tenue"><span className="font-semibold text-ac">Ideal para:</span> {x.ideal}</p>
                </div>
                <ol className="border-t border-dashed border-borde md:col-start-2 lg:col-start-auto">
                  {x.inc.map((y, j) => (
                    <li key={y} className="flex gap-4 border-b border-dashed border-borde py-3 text-[15px] text-suave">
                      <span className="num w-5 shrink-0 font-mono text-xs leading-6 text-ac">{String(j + 1).padStart(2, "0")}</span>{y}
                    </li>
                  ))}
                </ol>
              </article>
            </Revelar>
          ))}
        </div>
      </section>

      {/* Trabajos: lista; al pasar el mouse aparece la captura del sitio */}
      <section id="trabajos" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 md:px-10">
        <Encabezado titulo="Trabajos entregados" sub="Sitios que hice para negocios reales. Algunos ya cerraron, pero sus páginas siguen en línea como muestra." />
        <div className="border-t border-borde">
          {TRABAJOS.map((w, i) => (
            <Revelar key={w.n} delay={i * 0.06}>
              <a href={w.url} target={w.url ? "_blank" : undefined} rel="noreferrer" className="group relative grid items-center gap-x-8 gap-y-4 border-b border-borde py-8 md:grid-cols-[1fr_1.3fr_40px]">
                <img src={w.img} alt={w.n} loading="lazy" className="aspect-[16/10] w-full rounded-[12px] border border-borde object-cover object-top md:hidden" />
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{w.g}</p>
                  <h3 className="mt-1.5 font-display text-3xl font-bold tracking-[-0.03em] transition group-hover:translate-x-1 group-hover:text-ac md:text-4xl">{w.n}</h3>
                </div>
                <div>
                  <p className="text-[17px] text-suave">{w.d}</p>
                  {w.estado && <p className="mt-1.5 text-sm text-tenue">{w.estado}</p>}
                </div>
                {w.url && <span className="hidden text-tenue transition group-hover:text-ac md:block"><IcoExterno size={20} /></span>}
                <img src={w.img} alt="" aria-hidden loading="lazy"
                  className="pointer-events-none absolute right-24 top-1/2 z-10 hidden w-72 -translate-y-1/2 rotate-2 scale-95 rounded-[12px] border border-borde opacity-0 shadow-2xl transition duration-300 group-hover:rotate-0 group-hover:scale-100 group-hover:opacity-100 lg:block" />
              </a>
            </Revelar>
          ))}
        </div>
      </section>

      {/* Proceso */}
      <section id="proceso" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-28 md:px-10">
        <Encabezado titulo="Así trabajamos" sub="Cuatro pasos claros. Siempre sabes en qué va tu proyecto." />
        <Proceso />
      </section>

      {/* Por qué conmigo */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-10">
        <Revelar><h2 className="font-display text-4xl font-bold tracking-[-0.03em] md:text-6xl">¿Por qué conmigo?</h2></Revelar>
        <div className="mt-12 grid gap-x-16 md:grid-cols-2">
          {RAZONES.map((r, i) => (
            <Revelar key={r.t} delay={i * 0.06}>
              <div className="flex gap-5 border-t border-borde py-7">
                <span className="num font-mono text-xs leading-8 text-ac">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-display text-2xl font-bold tracking-[-0.02em]">{r.t}</p>
                  <p className="mt-2 text-suave">{r.d}</p>
                  <p className="mt-3 text-sm text-tenue">{r.p}</p>
                </div>
              </div>
            </Revelar>
          ))}
        </div>
      </section>

      {/* Preguntas */}
      <section id="preguntas" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-10">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <Revelar>
            <h2 className="font-display text-4xl font-bold tracking-[-0.03em] md:text-5xl">Lo que más me preguntan</h2>
            <p className="mt-4 text-suave">¿Tienes otra duda? <a href={WA} target="_blank" rel="noreferrer" className="text-ac underline-offset-4 hover:underline">Pregúntame por WhatsApp</a>.</p>
          </Revelar>
          <div className="border-t border-borde">{PREGUNTAS.map((q, i) => <Revelar key={q.p} delay={i * 0.04}><Pregunta {...q} i={i} /></Revelar>)}</div>
        </div>
      </section>

      {/* Contacto */}
      <section id="contacto" className="relative scroll-mt-20 py-28">
        <div className="relative mx-auto max-w-7xl px-5 md:px-10">
          <Revelar>
            <h2 className="font-display text-[clamp(2.6rem,8vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.05em]">Cuéntame tu idea<span className="text-ac">.</span></h2>
            <p className="mt-6 max-w-xl text-xl text-suave">Escríbeme por donde te acomode. Platicamos sin compromiso.</p>
          </Revelar>
          <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20 [&>*]:min-w-0">
            <div className="min-w-0 self-start">
              <Revelar>
                <a href={WA} target="_blank" rel="noreferrer" className="group flex items-center gap-4 border-y border-borde py-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#25d366] text-[#062b14] transition group-hover:-translate-y-0.5"><IcoWhatsApp size={20} /></span>
                  <span className="min-w-0 flex-1"><span className="block font-display text-[17px] font-bold transition group-hover:text-ac">WhatsApp</span><span className="block text-sm text-tenue">La forma más rápida de platicar</span></span>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-tenue transition group-hover:text-tx">Abrir chat <IcoFlecha size={14} className="transition group-hover:translate-x-0.5" /></span>
                </a>
              </Revelar>
              <Revelar delay={0.06}>
                <div className="group flex min-w-0 items-center gap-4 border-b border-borde py-5">
                  <a href={`mailto:${PERFIL.correo}`} className="flex min-w-0 flex-1 items-center gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#8b5cf6] text-white transition group-hover:-translate-y-0.5"><IcoCorreo size={19} /></span>
                    <span className="min-w-0 flex-1"><span className="block font-display text-[17px] font-bold transition group-hover:text-ac">Correo</span><span className="block truncate text-sm text-tenue">{PERFIL.correo}</span></span>
                  </a>
                  <CopiarCorreo />
                </div>
              </Revelar>
            </div>
            <Revelar delay={0.1}><FormCotizacion /></Revelar>
          </div>
        </div>
      </section>

      {/* WhatsApp flotante */}
      <motion.a href={WA} target="_blank" rel="noreferrer" aria-label="Escríbeme por WhatsApp" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.5, type: "spring" }}
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] shadow-lg">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#062b14" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .3-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.4.3.2.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z" /></svg>
      </motion.a>
    </>
  );
}
