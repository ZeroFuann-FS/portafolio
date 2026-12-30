import { useEffect, useRef, useState, type FormEvent, type JSX } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { CERTIFICADOS, EXPERIENCIA, PERFIL, RECONOCIMIENTOS, TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { enviarComentario, enviarMensaje, leerComentarios, type Comentario } from "../lib/servicios-externos";
import { IcoArriba, IcoCopiar, IcoCorreo, IcoDescargar, IcoEnviar, IcoExterno, IcoGitHub, IcoInstagram, IcoLinkedIn, IcoPalomita } from "./iconos";
import { Logo } from "./Nav";
import { Encabezado, Revelar } from "./efectos";

/** Palomita que se dibuja (confirma que algo salió bien). */
function PalomitaDibujada({ tam = 64 }: { tam?: number }) {
  return (
    <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="mx-auto grid place-items-center rounded-full bg-ac-fuerte text-white" style={{ width: tam, height: tam }}>
      <svg width={tam * 0.5} height={tam * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.15, duration: 0.45, ease: "easeOut" }} />
      </svg>
    </motion.span>
  );
}
/** Texto del botón mientras se envía: girito + "Enviando…". */
const Enviando = ({ es }: { es: boolean }) => <span className="inline-flex items-center gap-2"><span className="cargando" aria-hidden />{es ? "Enviando…" : "Sending…"}</span>;

// Campos de una sola línea abajo, sin cajas
const campo = "w-full border-0 border-b border-borde bg-transparent px-0 py-3 text-[17px] text-tx outline-none transition placeholder:text-tenue focus:border-ac";

/* ---------- Cómo trabajo con IA ---------- */
/** Lo que se ve a la derecha en cada paso: el caso real, sin adornos. */
function PantallaPaso({ paso }: { paso: number }) {
  const t = useT();
  const c = TEXTOS.ia.caso;
  const lineas = (items: { es: string; en: string }[], marca: (i: number) => string) => (
    <ul className="space-y-3">
      {items.map((x, i) => (
        <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.35 }} className="flex gap-3">
          <span className="w-5 shrink-0 text-ac">{marca(i)}</span><span>{t(x)}</span>
        </motion.li>
      ))}
    </ul>
  );
  if (paso === 0) return (
    <div className="space-y-5 font-sans text-[15px]">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-[85%]">
        <p className="mb-1.5 text-xs text-tenue">{t(c.entiendo.usuaria)}</p>
        <p className="rounded-2xl rounded-tl-sm bg-chip px-4 py-3 text-tx">{t(c.entiendo.reporte)}</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="ml-auto max-w-[85%] text-right">
        <p className="mb-1.5 text-xs text-tenue">{t(c.entiendo.yo)}</p>
        <p className="rounded-2xl rounded-tr-sm bg-ac-fuerte px-4 py-3 text-left text-white">{t(c.entiendo.respuesta)}</p>
      </motion.div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="border-t border-dashed border-borde pt-4 font-mono text-[13px] text-ac">{t(c.entiendo.listo)}</motion.p>
    </div>
  );
  if (paso === 1) return lineas(c.diseno, (i) => String(i + 1).padStart(2, "0"));
  if (paso === 2) return (
    <div className="space-y-3">
      <p><span className="text-ac">❯</span> <Tecleado texto={t(c.construyo.pedido)} /></p>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }} className="text-tenue">src/data/alimentos.ts</motion.p>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.9 }} className="text-[#4ade80]">+ {t(c.construyo.cambios)}</motion.p>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.4 }} className="text-[#4ade80]">+ {t(c.construyo.cambios2)}</motion.p>
    </div>
  );
  return lineas(c.reviso, () => "✓");
}

/** Texto que se escribe letra por letra. */
function Tecleado({ texto }: { texto: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const id = setInterval(() => setN((x) => (x >= texto.length ? x : x + 2)), 28);
    return () => clearInterval(id);
  }, [texto]);
  return <>{texto.slice(0, n)}<span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-ac" /></>;
}

export function ConIA() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  // No avanza solo: cada quien lee a su ritmo y cambia de paso con clic o con "Siguiente"
  const [paso, setPaso] = useState(0);
  const { idioma } = useEstado();
  const archivo = ["mensajes", "plan.md", "claude", "pruebas"][paso];
  const ventana = (
    <div className="overflow-hidden rounded-[14px] border border-borde bg-bg2">
      <div className="flex items-center justify-between border-b border-borde px-5 py-3 font-mono text-xs text-tenue">
        <span>brio / {archivo}</span><span className="text-ac">{String(paso + 1).padStart(2, "0")} / 04</span>
      </div>
      <div className="min-h-[300px] p-5 font-mono text-[13px] leading-relaxed text-suave md:min-h-[340px] md:p-6 md:text-[14px]">
        <AnimatePresence mode="wait">
          <motion.div key={paso} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <PantallaPaso paso={paso} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between border-t border-borde px-5 py-3 text-sm">
        <button onClick={() => setPaso((p) => Math.max(0, p - 1))} disabled={paso === 0} className="font-semibold text-suave transition hover:text-tx disabled:opacity-0">
          ← {idioma === "es" ? "Anterior" : "Previous"}
        </button>
        <button onClick={() => setPaso((p) => (p + 1) % 4)} className="inline-flex h-9 items-center rounded-full bg-tx px-4 font-semibold text-bg transition hover:opacity-90">
          {paso === 3 ? (idioma === "es" ? "Ver desde el inicio" : "Start over") : (idioma === "es" ? "Siguiente paso →" : "Next step →")}
        </button>
      </div>
    </div>
  );
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10">
      <Encabezado n="04" titulo={t(TEXTOS.ia.titulo)} sub={t(TEXTOS.ia.sub)} />
      <div ref={ref} className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <ol className="border-t border-borde">
          {TEXTOS.ia.pasos.map((p, i) => {
            const on = i === paso;
            return (
              <li key={p.n} className="border-b border-borde">
                <button onClick={() => setPaso(i)} aria-pressed={on} className="group relative w-full py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-ac">
                  <div className="flex items-baseline gap-5">
                    <span className={`num font-mono text-xs transition ${on ? "text-ac" : "text-tenue"}`}>{p.n}</span>
                    <div>
                      <h3 className={`font-display text-2xl font-bold tracking-[-0.02em] transition md:text-3xl ${on ? "text-tx" : "text-tenue group-hover:text-suave"}`}>{t(p.t)}</h3>
                      <AnimatePresence initial={false}>
                        {on && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: "easeOut" }} className="overflow-hidden text-suave"><span className="block pt-2">{t(p.d)}</span></motion.p>}
                      </AnimatePresence>
                    </div>
                  </div>
                  {on && <motion.span layoutId="paso-ia" className="absolute -bottom-px left-0 h-[2px] w-full bg-ac" />}
                </button>
                {on && <div className="pb-6 lg:hidden">{ventana}</div>}
              </li>
            );
          })}
        </ol>
        <div className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{t(TEXTOS.ia.caso.titulo)}</p>
          {ventana}
        </div>
      </div>
    </section>
  );
}

/* ---------- Experiencia (acordeón) y certificaciones ---------- */
export function Experiencia() {
  const t = useT();
  const { idioma } = useEstado();
  const [ver, setVer] = useState<(typeof CERTIFICADOS)[number] | null>(null);
  useEffect(() => {
    if (!ver) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setVer(null); };
    addEventListener("keydown", esc); return () => removeEventListener("keydown", esc);
  }, [ver]);
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10">
      <Encabezado n="05" titulo={t(TEXTOS.experiencia.titulo)} />
      {/* Cada experiencia es un renglón abierto (sin acordeón): fecha, puesto, qué hice y con qué */}
      {[true, false].map((actual) => {
        const grupo = EXPERIENCIA.filter((e) => !!e.actual === actual);
        if (!grupo.length) return null;
        return (
      <div key={String(actual)} className={actual ? "" : "mt-16"}>
      {/* Separa lo que hago hoy de lo que ya terminé */}
      <p className={`mb-4 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] ${actual ? "text-ac" : "text-tenue"}`}>
        {actual && <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ac opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-ac" /></span>}
        {actual ? (idioma === "es" ? "Lo que hago ahora" : "What I do now") : (idioma === "es" ? "Antes" : "Before")}
      </p>
      <div className="border-t border-borde">
        {grupo.map((e, i) => (
          <Revelar key={i} delay={i * 0.06}>
            <article className={`group relative grid gap-x-10 gap-y-5 border-b border-borde py-10 transition-opacity md:grid-cols-[180px_1fr] lg:grid-cols-[180px_1fr_1fr] ${actual ? "" : "opacity-60 hover:opacity-100"}`}>
              <span aria-hidden className="absolute -left-px top-0 hidden h-full w-[2px] origin-top scale-y-0 bg-ac transition-transform duration-500 ease-out group-hover:scale-y-100 md:block" />
              <div className="md:pl-5">
                <p className={`num font-mono text-[12px] uppercase tracking-[0.12em] ${actual ? "text-tx" : "text-tenue"}`}>{t(e.fecha)}</p>
                {!actual && <p className="mt-2 text-xs font-medium text-tenue">{idioma === "es" ? "Terminado" : "Finished"}</p>}
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold tracking-[-0.02em] md:text-3xl">{t(e.puesto)}</h3>
                <p className="mt-1 text-suave">{typeof e.lugar === "string" ? e.lugar : e.lugar[idioma]}</p>
                <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-suave">{t(e.d)}</p>
              </div>
              <div className="md:col-start-2 lg:col-start-auto">
                <ol className="border-t border-dashed border-borde">
                  {e.puntos.map((x, j) => (
                    <li key={j} className="flex gap-4 border-b border-dashed border-borde py-3 text-[15px] text-suave">
                      <span className="num w-5 shrink-0 font-mono text-xs leading-6 text-ac">{String(j + 1).padStart(2, "0")}</span>{t(x)}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-tenue">{e.tec.map((x) => <span key={x}>{x}</span>)}</p>
              </div>
            </article>
          </Revelar>
        ))}
      </div>
      </div>
        );
      })}

      {/* Certificaciones y cursos: cada renglón con su foto; al dar clic se abre en grande */}
      <Revelar><p className="mb-6 mt-20 font-mono text-[11px] uppercase tracking-[0.14em] text-ac">{idioma === "es" ? "Certificaciones y cursos" : "Certifications and courses"}</p></Revelar>
      <div className="border-t border-borde">
        {CERTIFICADOS.map((c, i) => (
          <Revelar key={c.n} delay={i * 0.04}>
            <div className="group grid grid-cols-[64px_1fr_auto] items-center gap-x-5 border-b border-borde py-4 md:grid-cols-[64px_170px_1fr_60px_120px]">
              {c.img ? (
                <button onClick={() => setVer(c)} aria-label={`${idioma === "es" ? "Ver certificado" : "See certificate"} ${c.n}`} className="h-12 w-16 overflow-hidden rounded-md border border-borde bg-white transition duration-300 hover:-translate-y-0.5 hover:border-ac">
                  <img src={c.img} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                </button>
              ) : <span className="grid h-12 w-16 place-items-center rounded-md border border-borde bg-tarjeta">{c.e === "Anthropic" ? <img src="/stack/claude.svg" alt="" className="h-6 w-6" /> : null}</span>}
              <span className="hidden font-mono text-[12px] uppercase tracking-[0.12em] text-tenue md:block">{c.e}</span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-bold tracking-[-0.01em] md:text-xl">{c.n}</span>
                <span className="mt-0.5 flex gap-3 text-xs text-tenue md:hidden"><span>{c.e}</span><span>{c.f}</span></span>
                {c.curso && <span className="mt-1 inline-block text-xs text-tenue">{idioma === "es" ? "Curso" : "Course"}</span>}
              </span>
              <span className="num hidden font-mono text-xs text-tenue md:block">{c.f}</span>
              <span className="flex flex-col items-end gap-1 text-sm">
                {c.img && <button onClick={() => setVer(c)} className="text-tenue transition hover:text-ac">{idioma === "es" ? "Ver" : "View"}</button>}
                {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-tenue transition hover:text-ac">{t(TEXTOS.experiencia.verificar)} <IcoExterno size={13} /></a>}
              </span>
            </div>
          </Revelar>
        ))}
      </div>

      <Revelar><p className="mb-6 mt-16 font-mono text-[11px] uppercase tracking-[0.14em] text-ac">{idioma === "es" ? "Reconocimientos" : "Recognition"}</p></Revelar>
      <div className="border-t border-borde">
        {RECONOCIMIENTOS.map((r, i) => (
          <Revelar key={i} delay={i * 0.05}>
            <div className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-borde py-5 md:grid-cols-[1fr_60px]">
              <span>
                <span className="block font-display text-lg font-bold tracking-[-0.01em] md:text-xl">{t(r.n)}</span>
                <span className="mt-1 block text-sm text-tenue">{t(r.e)}</span>
              </span>
              <span className="num font-mono text-xs text-tenue">{r.f}</span>
            </div>
          </Revelar>
        ))}
      </div>

      {/* Visor del certificado */}
      <AnimatePresence>
        {ver?.img && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setVer(null)}
            className="fixed inset-0 z-[80] grid place-items-center bg-black/80 p-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={ver.n}>
            <motion.div initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl">
              <img src={ver.img} alt={`${ver.n}, ${ver.e}`} className="max-h-[78vh] w-full rounded-lg bg-white object-contain" />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-white/80">
                <span><span className="font-semibold text-white">{ver.n}</span> <span className="ml-3">{ver.e}</span> <span className="ml-3">{ver.f}</span></span>
                <span className="flex items-center gap-5">
                  {ver.url && <a href={ver.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">{t(TEXTOS.experiencia.verificar)} <IcoExterno size={13} /></a>}
                  <button onClick={() => setVer(null)} className="font-semibold text-white">{idioma === "es" ? "Cerrar" : "Close"}</button>
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- Libro de visitas (reseñas con estrellas) ---------- */
function Estrellas({ valor, onCambio, tam = 18 }: { valor: number; onCambio?: (n: number) => void; tam?: number }) {
  const [hover, setHover] = useState(0);
  const v = hover || valor;
  const estrella = (n: number) => (
    <svg width={tam} height={tam} viewBox="0 0 24 24" className={n <= v ? "fill-ac text-ac" : "fill-transparent text-borde"} stroke="currentColor" strokeWidth="1.6">
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z" strokeLinejoin="round" />
    </svg>
  );
  return (
    <span className="inline-flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => onCambio ? (
        <button key={n} type="button" onClick={() => onCambio(n)} onMouseEnter={() => setHover(n)} aria-label={`${n} / 5`} className="transition hover:scale-125">{estrella(n)}</button>
      ) : <span key={n}>{estrella(n)}</span>)}
    </span>
  );
}

export function LibroVisitas() {
  const t = useT();
  const { idioma } = useEstado();
  const [lista, setLista] = useState<Comentario[] | null>(null);
  const [f, setF] = useState({ nombre: "", rol: "", mensaje: "", estrellas: 5, web: "" });
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");
  useEffect(() => { leerComentarios().then(setLista).catch(() => setLista([])); }, []);
  const conEstrellas = (lista ?? []).filter((c) => c.estrellas);
  const promedio = conEstrellas.length ? conEstrellas.reduce((a, c) => a + (c.estrellas ?? 0), 0) / conEstrellas.length : 0;
  // Un promedio con 1 o 2 reseñas no dice nada (y se ve raro): se muestra a partir de 3
  const MIN_PROMEDIO = 3;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (f.web) return; // trampa para bots
    if (!f.nombre.trim() || f.mensaje.trim().length < 3) return;
    setEstado("enviando");
    try { await enviarComentario(f); setEstado("ok"); setF({ nombre: "", rol: "", mensaje: "", estrellas: 5, web: "" }); }
    catch { setEstado("error"); }
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10">
      <Encabezado n="06" titulo={t(TEXTOS.visitas.titulo)} sub={t(TEXTOS.visitas.sub)} />
      <div className="grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <Revelar>
          <form onSubmit={enviar} className="space-y-5 lg:sticky lg:top-28">
            <div>
              <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{t(TEXTOS.visitas.califica)}</p>
              <Estrellas valor={f.estrellas} onCambio={(n) => setF({ ...f, estrellas: n })} tam={26} />
            </div>
            <input className={campo} placeholder={t(TEXTOS.visitas.nombre)} value={f.nombre} maxLength={60} onChange={(e) => setF({ ...f, nombre: e.target.value })} required />
            <input className={campo} placeholder={t(TEXTOS.visitas.rol)} value={f.rol} maxLength={60} onChange={(e) => setF({ ...f, rol: e.target.value })} />
            <textarea className={`${campo} min-h-[110px] resize-none`} placeholder={t(TEXTOS.visitas.mensaje)} value={f.mensaje} maxLength={500} onChange={(e) => setF({ ...f, mensaje: e.target.value })} required />
            <input className="hidden" tabIndex={-1} autoComplete="off" value={f.web} onChange={(e) => setF({ ...f, web: e.target.value })} aria-hidden />
            <button disabled={estado === "enviando"} className="inline-flex h-12 items-center rounded-full bg-tx px-7 text-[15px] font-semibold text-bg transition hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60">
              {estado === "enviando" ? <Enviando es={idioma === "es"} /> : t(TEXTOS.visitas.enviar)}
            </button>
            <NotaPrivacidad en={idioma === "en"} />
            <AnimatePresence>
              {(estado === "ok" || estado === "error") && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`flex items-center gap-2 text-sm ${estado === "ok" ? "text-ac" : "text-red-400"}`}>
                  {estado === "ok" && <IcoPalomita size={16} />}{estado === "ok" ? t(TEXTOS.visitas.gracias) : t(TEXTOS.visitas.error)}
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        </Revelar>
        <div>
          {conEstrellas.length >= MIN_PROMEDIO && (
            <p className="mb-6 flex items-center gap-3">
              <span className="num font-display text-3xl font-bold">{promedio.toFixed(1)}</span>
              <Estrellas valor={Math.round(promedio)} />
              <span className="num text-sm text-tenue">{t(TEXTOS.visitas.promedio).replace("{n}", String(conEstrellas.length))}</span>
            </p>
          )}
          {lista === null && <div className="space-y-3 border-t border-borde pt-8" aria-hidden><div className="esqueleto h-6 w-full rounded" /><div className="esqueleto h-6 w-3/4 rounded" /></div>}
          {lista?.length === 0 && (
            <div className="border-t border-borde pt-8">
              <p className="text-3xl font-semibold tracking-[-0.02em] leading-snug text-tenue md:text-4xl">{t(TEXTOS.visitas.vacio)}</p>
            </div>
          )}
          {/* Reseñas como citas, una debajo de otra, sin tarjetas */}
          {!!lista?.length && (
            <div className="border-t border-borde">
              {lista.map((c, i) => (
                <Revelar key={c.id} delay={(i % 4) * 0.06}>
                  <figure className="border-b border-dashed border-borde py-8">
                    {c.estrellas ? <Estrellas valor={c.estrellas} tam={14} /> : null}
                    <blockquote className="mt-3 text-xl font-medium leading-snug">“{c.mensaje}”</blockquote>
                    <figcaption className="mt-4 flex flex-wrap gap-x-4 text-sm">
                      <span className="font-medium text-tx">{c.nombre}</span>
                      {c.rol && <span className="text-tenue">{c.rol}</span>}
                      <span className="text-tenue">{new Date(c.creado).toLocaleDateString(idioma === "es" ? "es-MX" : "en-US", { month: "short", year: "numeric" })}</span>
                    </figcaption>
                  </figure>
                </Revelar>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// Campos del formulario de contacto: relleno suave, sin borde hasta que los tocas
const campoCaja = "w-full rounded-xl border border-transparent bg-tarjeta px-4 py-3.5 text-tx outline-none transition placeholder:text-tenue hover:border-borde focus:border-ac";

/* ---------- Contacto: tarjetas con logo + formulario tipo ventana de correo ---------- */
function BotonCopiar({ texto }: { texto: string }) {
  const t = useT();
  const [ok, setOk] = useState(false);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigator.clipboard?.writeText(texto).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }); }}
      aria-live="polite" className="inline-flex items-center gap-1.5 rounded-lg border border-borde px-2.5 py-1 text-xs font-medium text-suave transition hover:border-ac hover:text-tx active:scale-95">
      {ok ? <><IcoPalomita size={13} className="text-ac" />{t(TEXTOS.contacto.copiado)}</> : <><IcoCopiar size={13} />{t(TEXTOS.contacto.copiar)}</>}
    </button>
  );
}

/** Un medio de contacto: ícono de color, nombre y dato, en un renglón con línea abajo (sin tarjeta). */
export function TarjetaMedio({ href, color, icono, titulo, valor, accion, copiar, descargar }: { href: string; color: string; icono: JSX.Element; titulo: string; valor: string; accion: string; copiar?: string; descargar?: boolean }) {
  return (
    <div className="group flex min-w-0 items-center gap-4 border-b border-borde py-4">
      <a href={href} download={descargar || undefined} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="flex min-w-0 flex-1 items-center gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] text-white transition duration-300 group-hover:-translate-y-0.5 group-hover:scale-105" style={{ background: color }}>{icono}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] font-bold transition group-hover:text-ac">{titulo}</span>
          <span className="block truncate text-sm text-tenue">{valor}</span>
        </span>
        <span className="hidden shrink-0 items-center gap-1 text-sm font-medium text-tenue transition group-hover:text-tx sm:inline-flex">{accion} {descargar ? <IcoDescargar size={14} /> : <IcoExterno size={14} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}</span>
      </a>
      {copiar && <BotonCopiar texto={copiar} />}
    </div>
  );
}

export function Contacto() {
  const t = useT();
  const { idioma } = useEstado();
  const motivos = TEXTOS.contacto.motivos[idioma];
  const vacio = { nombre: "", correo: "", empresa: "", mensaje: "", motivo: motivos[0], _honey: "" };
  const [f, setF] = useState(vacio);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (f._honey) return;
    setEstado("enviando");
    try {
      await enviarMensaje({ origen: "portafolio", tipo: f.motivo, nombre: f.nombre, contacto: f.correo, empresa: f.empresa, mensaje: f.mensaje }, `Portafolio · ${f.motivo} · ${f.nombre}`);
      setEstado("ok"); setF(vacio);
    } catch { setEstado("error"); }
  };
  return (
    <section id="contacto" className="relative scroll-mt-24 overflow-hidden py-28">
      <div className="relative mx-auto max-w-7xl px-5 md:px-10">
        <Revelar>
          <h2 className="font-display text-[clamp(3rem,10vw,8.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
            {t(TEXTOS.contacto.titulo)}<span className="text-ac">.</span>
          </h2>
          <p className="mt-6 max-w-xl text-xl text-suave">{t(TEXTOS.contacto.sub)}</p>
        </Revelar>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.25fr] [&>*]:min-w-0">
          <div className="min-w-0 self-start border-t border-borde">
            <Revelar><TarjetaMedio href={`mailto:${PERFIL.correo}`} color="#8b5cf6" icono={<IcoCorreo size={19} />} titulo={idioma === "es" ? "Correo" : "Email"} valor={PERFIL.correo} accion={idioma === "es" ? "Escribir" : "Write"} copiar={PERFIL.correo} /></Revelar>
            <Revelar delay={0.07}><TarjetaMedio href={PERFIL.linkedin} color="#0a66c2" icono={<IcoLinkedIn size={18} />} titulo="LinkedIn" valor="in/josejuanjuarezmartinez" accion={idioma === "es" ? "Conectar" : "Connect"} /></Revelar>
            <Revelar delay={0.14}><TarjetaMedio href={PERFIL.github} color="#24292f" icono={<IcoGitHub size={19} />} titulo="GitHub" valor="ZeroFuann-FS" accion={idioma === "es" ? "Ver código" : "See code"} /></Revelar>
            <Revelar delay={0.21}><TarjetaMedio href={PERFIL.instagram} color="linear-gradient(45deg,#f58529,#dd2a7b 50%,#8134af)" icono={<IcoInstagram size={18} />} titulo="Instagram" valor="@zerofuann.dev" accion={idioma === "es" ? "Ver reels" : "See reels"} /></Revelar>
            <Revelar delay={0.28}><TarjetaMedio href={PERFIL.cv} descargar color="#111827" icono={<IcoDescargar size={18} />} titulo={idioma === "es" ? "Currículum" : "Resume"} valor={t(TEXTOS.hero.cvNota)} accion={idioma === "es" ? "Descargar" : "Download"} /></Revelar>
          </div>

          <Revelar delay={0.1}>
            <div>
              <AnimatePresence mode="wait">
                {estado === "ok" ? (
                  <motion.div key="ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="grid min-h-[440px] place-items-center p-8 text-center">
                    <div>
                      <PalomitaDibujada />
                      <p className="mt-5 font-display text-2xl font-bold">{t(TEXTOS.contacto.enviado)}</p>
                      <button onClick={() => setEstado("idle")} className="mt-6 text-sm font-semibold text-ac hover:underline">{t(TEXTOS.contacto.otraVez)}</button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form key="f" onSubmit={enviar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                    {/* Para quién: tu foto y tu nombre, sin ventana alrededor */}
                    <div className="flex min-w-0 items-center gap-3 border-t border-borde pt-5">
                      <img src="/img/avatar.webp" alt="" className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-ac/40" />
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{idioma === "es" ? "Para" : "To"}</p>
                        <p className="truncate font-medium text-tx">{PERFIL.nombreCompleto}</p>
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-sm text-suave">{t(TEXTOS.contacto.motivo)}</p>
                      <div className="flex flex-wrap gap-2">
                        {motivos.map((m) => (
                          <button type="button" key={m} onClick={() => setF({ ...f, motivo: m })}
                            aria-pressed={f.motivo === m} className={`rounded-full border px-4 py-2 text-sm transition active:scale-95 ${f.motivo === m ? "border-tx bg-tx text-bg" : "border-borde text-suave hover:border-tx/40 hover:text-tx"}`}>{m}</button>
                        ))}
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input className={campoCaja} placeholder={t(TEXTOS.contacto.nombre)} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required />
                      <input className={campoCaja} type="email" placeholder={t(TEXTOS.contacto.correo)} value={f.correo} onChange={(e) => setF({ ...f, correo: e.target.value })} required />
                    </div>
                    <input className={campoCaja} placeholder={t(TEXTOS.contacto.empresa)} value={f.empresa} onChange={(e) => setF({ ...f, empresa: e.target.value })} />
                    <div className="relative">
                      <textarea className={`${campoCaja} min-h-[140px] resize-none pb-7`} placeholder={t(TEXTOS.contacto.mensaje)} value={f.mensaje} maxLength={2000} onChange={(e) => setF({ ...f, mensaje: e.target.value })} required />
                      <span className="num pointer-events-none absolute bottom-3 right-4 text-xs text-tenue">{f.mensaje.length}/2000</span>
                    </div>
                    <input className="hidden" tabIndex={-1} autoComplete="off" value={f._honey} onChange={(e) => setF({ ...f, _honey: e.target.value })} aria-hidden />
                    <div className="flex flex-col-reverse items-start justify-between gap-4 pt-1 sm:flex-row sm:items-center">
                      <div className="max-w-xs space-y-1">
                        <p className="text-xs text-tenue">{t(TEXTOS.contacto.nota)}</p>
                        <NotaPrivacidad en={idioma === "en"} />
                      </div>
                      <button disabled={estado === "enviando"} className="group inline-flex h-12 items-center gap-2 rounded-full bg-tx px-7 text-[15px] font-semibold text-bg transition hover:-translate-y-0.5 hover:opacity-90 active:scale-[0.97] disabled:opacity-60">
                        {estado === "enviando" ? <Enviando es={idioma === "es"} /> : <>{t(TEXTOS.contacto.enviar)} <IcoEnviar className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></>}
                      </button>
                    </div>
                    {estado === "error" && <p className="text-sm text-red-400">{t(TEXTOS.contacto.error)}</p>}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Revelar>
        </div>
      </div>
    </section>
  );
}

/** Línea chiquita debajo de los formularios con el link al aviso de privacidad. */
export function NotaPrivacidad({ en = false }: { en?: boolean }) {
  return (
    <p className="text-xs text-tenue">
      {en ? "By sending you accept the " : "Al enviar aceptas el "}
      <a href="/privacidad" className="text-suave underline underline-offset-4 transition hover:text-ac">{en ? "privacy notice" : "aviso de privacidad"}</a>
    </p>
  );
}

export function Pie() {
  const t = useT();
  const { idioma } = useEstado();
  const redes = [
    { h: `mailto:${PERFIL.correo}`, l: "Correo" },
    { h: PERFIL.linkedin, l: "LinkedIn" },
    { h: PERFIL.github, l: "GitHub" },
    { h: PERFIL.instagram, l: "Instagram" },
  ];
  return (
    <footer className="border-t border-linea">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-5">
          <Logo />
          <p className="num text-sm text-tenue">© {new Date().getFullYear()} {PERFIL.nombreCompleto}</p>
        </div>
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-tenue">
          <span>{t(TEXTOS.pie.lugar)}</span>
          <a href="/privacidad" className="underline decoration-transparent underline-offset-[6px] transition hover:text-tx hover:decoration-ac">{idioma === "es" ? "Aviso de privacidad" : "Privacy notice"}</a>
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium">
          {redes.map((r) => (
            <a key={r.l} href={r.h} target={r.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="text-suave underline decoration-transparent underline-offset-[6px] transition hover:text-tx hover:decoration-ac">{r.l}</a>
          ))}
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="group inline-flex items-center gap-1.5 text-suave transition hover:text-ac">
            {t(TEXTOS.pie.arriba)} <IcoArriba size={14} className="transition group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
