/* Cierre: la esfera de la portada se cierra y queda como el punto morado del título. Luego Contáctame y Sígueme, y el pie. */
import { Suspense, lazy, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { PERFIL, TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { enviarMensaje } from "../lib/servicios-externos";
import { Relleno, Revelar } from "./efectos";
import { BotonCopiar, Enviando, NotaPrivacidad, PalomitaDibujada, boton, campo } from "./formularios";
import { IcoArriba, IcoDescargar, IcoEnviar, IcoExterno } from "./iconos";
import { Logo } from "./Nav";

const Esfera = lazy(() => import("./Esfera"));
const X = TEXTOS.contacto;

function Cierre() {
  const t = useT();
  const { tema } = useEstado();
  const quieta = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const punto = useRef<HTMLSpanElement>(null);
  const cerca = useInView(ref, { once: true, margin: "600px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // Empieza cuando la zona asoma a la mitad y termina antes de soltarse, para que se alcance a leer
  const avance = useTransform(scrollYProgress, [0.22, 0.84], [0, 1]);
  const texto = useTransform(scrollYProgress, [0.36, 0.8], [0, 1]);
  const queda = useTransform(() => (avance.get() > 0.985 ? 1 : 0));
  const abajo = useTransform(() => Math.max(0, Math.min(1, (avance.get() - 0.8) / 0.18)));
  const abajoY = useTransform(() => (1 - abajo.get()) * 24);
  return (
    <div ref={ref} className={`relative ${quieta ? "" : "h-[240svh]"}`}>
      {/* El menú llega aquí, con la esfera ya cerrada */}
      <div id="contacto" aria-hidden className={`absolute inset-x-0 h-px ${quieta ? "top-0" : "top-[calc(122svh+70px)]"}`} />
      <div className={`overflow-hidden ${quieta ? "py-32" : "sticky top-0 h-svh"}`}>
        {cerca && !quieta && <Suspense fallback={null}><Esfera modo="cierre" tema={tema} avance={avance} quieta={false} destino={punto} /></Suspense>}
        <div className={`relative z-10 flex flex-col items-center justify-center px-5 text-center ${quieta ? "" : "h-full"}`}>
          <h2 style={{ whiteSpace: "nowrap" }} className="font-display text-[clamp(3.2rem,13vw,12rem)] font-extrabold leading-none tracking-[-0.055em]">
            {quieta ? t(X.titulo) : <Relleno texto={t(X.titulo)} avance={texto} />}
            <motion.span ref={punto} aria-hidden style={quieta ? undefined : { opacity: queda }} className="ml-[0.06em] inline-block h-[0.17em] w-[0.17em] rounded-full bg-ac" />
          </h2>
          <motion.div style={quieta ? undefined : { opacity: abajo, y: abajoY }} className="mt-8 lg:mt-10">
            <p className="mx-auto max-w-[34ch] text-xl text-suave md:text-2xl">{t(X.sub)}</p>
            <p className="mt-6 flex flex-wrap items-center justify-center gap-x-5">
              <a href={`mailto:${PERFIL.correo}`} className="inline-flex min-h-11 items-center text-[min(1.25rem,4.500vw)] font-semibold underline decoration-borde decoration-2 underline-offset-[7px] transition hover:decoration-ac">{PERFIL.correo}</a>
              <BotonCopiar texto={PERFIL.correo} />
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Formulario() {
  const t = useT();
  const { idioma } = useEstado();
  const motivos = X.motivos[idioma];
  const vacio = { nombre: "", correo: "", empresa: "", mensaje: "", _honey: "" };
  const [f, setF] = useState(vacio);
  const [motivo, setMotivo] = useState(0);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (f._honey) return;
    setEstado("enviando");
    try {
      await enviarMensaje({ origen: "portafolio", tipo: motivos[motivo], nombre: f.nombre, contacto: f.correo, empresa: f.empresa, mensaje: f.mensaje }, `Portafolio · ${motivos[motivo]} · ${f.nombre}`);
      setEstado("ok"); setF(vacio);
    } catch { setEstado("error"); }
  };
  return (
    <AnimatePresence mode="wait" initial={false}>
      {estado === "ok" ? (
        <motion.div key="ok" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-[420px]">
          <PalomitaDibujada />
          <p className="mt-6 max-w-[16ch] font-display text-3xl font-extrabold leading-tight tracking-[-0.035em] md:text-4xl">{t(X.enviado)}</p>
          <button onClick={() => setEstado("idle")} className="mt-5 min-h-11 text-base font-semibold text-ac hover:underline">{t(X.otraVez)}</button>
        </motion.div>
      ) : (
        <motion.form key="f" onSubmit={enviar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div role="group" aria-label={t(X.motivo)} className="mb-4 flex flex-wrap gap-x-7">
            {motivos.map((m, i) => (
              <button type="button" key={m} onClick={() => setMotivo(i)} aria-pressed={i === motivo} className={`flex min-h-11 items-center gap-2.5 text-lg transition ${i === motivo ? "font-semibold text-tx" : "text-tenue hover:text-suave"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full transition ${i === motivo ? "bg-ac" : "scale-50 bg-tenue"}`} />{m}
              </button>
            ))}
          </div>
          <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <input className={campo} aria-label={t(X.nombre)} placeholder={t(X.nombre)} autoComplete="name" maxLength={80} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required />
            <input className={campo} type="email" aria-label={t(X.correo)} placeholder={t(X.correo)} autoComplete="email" maxLength={120} value={f.correo} onChange={(e) => setF({ ...f, correo: e.target.value })} required />
          </div>
          <input className={`${campo} mt-3`} aria-label={t(X.empresa)} placeholder={t(X.empresa)} autoComplete="organization" maxLength={80} value={f.empresa} onChange={(e) => setF({ ...f, empresa: e.target.value })} />
          <textarea className={`${campo} mt-3 min-h-[130px] resize-none`} aria-label={t(X.mensaje)} placeholder={t(X.mensaje)} value={f.mensaje} maxLength={2000} onChange={(e) => setF({ ...f, mensaje: e.target.value })} required />
          <input className="hidden" tabIndex={-1} autoComplete="off" value={f._honey} onChange={(e) => setF({ ...f, _honey: e.target.value })} aria-hidden />
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <button disabled={estado === "enviando"} className={boton}>
              {estado === "enviando" ? <Enviando /> : <>{t(X.enviar)} <IcoEnviar className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></>}
            </button>
            <NotaPrivacidad />
          </div>
          {estado === "error" && <p role="alert" className="mt-4 text-base text-red-400">{t(X.error)}</p>}
        </motion.form>
      )}
    </AnimatePresence>
  );
}

const REDES = [
  { n: "GitHub", u: "@ZeroFuann-FS", h: PERFIL.github, d: X.redGithub },
  { n: "Instagram", u: "@zerofuann.dev", h: PERFIL.instagram, d: X.redInstagram },
  { n: "YouTube", u: "@zerofuann-dev", h: PERFIL.youtube, d: X.redYoutube },
];

export default function Contacto() {
  const t = useT();
  const enlace = "group inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold transition hover:text-ac";
  return (
    <section>
      <Cierre />
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-16 md:px-10 lg:pb-32">
        <div className="grid gap-x-12 gap-y-10 border-t border-borde pt-12 lg:grid-cols-[1fr_1.4fr]">
          <Revelar>
            <h3 className="font-display text-4xl font-extrabold tracking-[-0.04em] md:text-6xl">{t(X.contactame)}</h3>
            <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-tenue">{t(X.nota)}</p>
            <div className="mt-6 flex flex-wrap gap-x-8 lg:flex-col lg:items-start">
              <a href={PERFIL.linkedin} target="_blank" rel="noreferrer" className={enlace}>LinkedIn <IcoExterno size={17} /></a>
              <a href={PERFIL.cv} download className={enlace}>{t(TEXTOS.hero.cv)} <IcoDescargar size={17} /></a>
            </div>
          </Revelar>
          <Revelar delay={0.08}><Formulario /></Revelar>
        </div>

        <div className="mt-28">
          <Revelar><h3 className="mb-8 font-display text-4xl font-extrabold tracking-[-0.04em] md:text-6xl">{t(X.sigueme)}</h3></Revelar>
          <div className="border-b border-borde">
            {REDES.map((r) => (
              <a key={r.n} href={r.h} target="_blank" rel="noreferrer" className="group grid grid-cols-[1fr_auto] items-center gap-x-8 border-t border-borde py-6 md:grid-cols-[1fr_1fr_auto] md:py-7">
                <span className="font-display text-[clamp(2rem,4.6vw,4.2rem)] font-extrabold leading-none tracking-[-0.045em] transition duration-500 ease-out group-hover:translate-x-3">{r.n}</span>
                <span className="row-start-2 mt-3 text-lg text-tenue md:row-start-auto md:mt-0"><span className="block font-semibold text-tx">{r.u}</span>{t(r.d)}</span>
                <IcoExterno size={30} className="text-tenue transition duration-500 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ac" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Pie() {
  const t = useT();
  const { idioma } = useEstado();
  return (
    <footer className="border-t border-linea">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-9 text-[15px] text-tenue md:px-10">
        <Logo />
        <p className="num">© {new Date().getFullYear()} {PERFIL.nombreCompleto}</p>
        <p>{t(TEXTOS.pie.lugar)}</p>
        <a href="/privacidad" className="inline-flex min-h-11 items-center transition hover:text-tx">{idioma === "es" ? "Aviso de privacidad" : "Privacy notice"}</a>
        <button onClick={() => scrollTo({ top: 0, behavior: "smooth" })} className="group inline-flex min-h-11 items-center gap-1.5 transition hover:text-tx">
          {t(TEXTOS.pie.arriba)} <IcoArriba size={15} className="transition group-hover:-translate-y-0.5" />
        </button>
      </div>
    </footer>
  );
}
