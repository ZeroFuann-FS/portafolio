import { useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { PERFIL, TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";

/** Marca "Z." — la Z de la terminal de ZeroFuann con el punto morado de su nombre. */
export function Marca({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <rect width="64" height="64" rx="15" fill="#0b0a10" />
      <path d="M15 15h24.5a5.5 5.5 0 0 1 4.4 8.8L27.5 41H44v8H15v-5.5L32.7 23H15z" fill="#f1eff8" />
      <circle cx="51.5" cy="45" r="4.5" fill="#a78bfa" />
    </svg>
  );
}

export function Logo() {
  return (
    <a href="/" className="group inline-flex items-center gap-2.5 font-logo text-[15px] font-bold tracking-[-0.02em] text-tx" aria-label="ZeroFuann, inicio"
      onClick={(e) => {
        // En el inicio, el logo sube al principio sin recargar
        if (location.pathname === "/") { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); }
      }}>
      <span className="transition group-hover:-rotate-6"><Marca /></span>
      <span>ZeroFuann<span className="text-ac">.</span></span>
    </a>
  );
}

export function BotonTema() {
  const { tema, alternarTema } = useEstado();
  /** El tema nuevo se revela en un círculo que crece desde el botón (si el navegador lo permite). */
  const cambiar = (e: MouseEvent<HTMLButtonElement>) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    // Mientras cambia el tema se apagan las transiciones de color: si no, las letras se ven “regresar” del color viejo al nuevo
    const raiz = document.documentElement;
    raiz.classList.add("cambiando-tema");
    let hecho = false;
    const listo = () => { if (hecho) return; hecho = true; requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.remove("cambiando-tema"))); };
    setTimeout(listo, 900); // por si el navegador no avisa que terminó
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) { alternarTema(); return listo(); }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = doc.startViewTransition(() => flushSync(alternarTema)) as { ready: Promise<void>; finished?: Promise<void> };
    (vt.finished ?? vt.ready).then(listo, listo);
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  };
  return (
    <button onClick={cambiar} aria-label={tema === "oscuro" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-borde text-suave transition hover:text-tx">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={tema} initial={{ y: -14, opacity: 0, rotate: -90 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: 14, opacity: 0, rotate: 90 }} transition={{ duration: 0.25 }}>
          {tema === "oscuro" ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export default function Nav() {
  const t = useT();
  const { idioma, setIdioma } = useEstado();
  const { scrollY } = useScroll();
  const [oculto, setOculto] = useState(false);
  const arribaMouse = useRef(false); // el mouse está en la franja de arriba: el menú no se esconde
  const [arriba, setArriba] = useState(true);
  const [menu, setMenu] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setOculto(y > prev && y > 200 && !menu && !arribaMouse.current);
    setArriba(y < 20);
  });
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; }, [menu]);
  // Si el mouse se acerca a la parte de arriba, el menú aparece aunque estés a la mitad de la página
  useEffect(() => {
    if (matchMedia("(hover: none)").matches) return;
    const cerca = (e: globalThis.MouseEvent) => {
      if (e.clientY < 90) { arribaMouse.current = true; setOculto(false); }
      else if (e.clientY > 150) arribaMouse.current = false;
    };
    window.addEventListener("mousemove", cerca, { passive: true });
    return () => window.removeEventListener("mousemove", cerca);
  }, []);

  const links = [["#proyectos", t(TEXTOS.nav.proyectos)], ["#sobre-mi", t(TEXTOS.nav.sobreMi)], ["#stack", t(TEXTOS.nav.stack)], ["#contacto", t(TEXTOS.nav.contacto)]];

  return (
    <>
    <motion.header animate={{ y: oculto ? -90 : 0 }} transition={{ duration: 0.35 }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors ${arriba || menu ? "" : "border-b border-linea bg-bg/95 lg:bg-bg/80 lg:backdrop-blur-xl"}`}>
      <nav className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 md:px-10">
        <div className="flex items-center gap-3">
          <Logo />
        </div>
        <ul className="hidden items-center gap-8 text-sm font-medium text-suave md:flex">
          {links.map(([h, l]) => <li key={h}><a href={h} className="transition hover:text-tx">{l}</a></li>)}
        </ul>
        <div className="flex items-center gap-2">
          <button onClick={() => setIdioma(idioma === "es" ? "en" : "es")} className="h-9 rounded-full border border-borde px-3 text-xs font-semibold text-suave transition hover:text-tx" aria-label="Cambiar idioma">
            <span className={idioma === "es" ? "text-tx" : ""}>ES</span> / <span className={idioma === "en" ? "text-tx" : ""}>EN</span>
          </button>
          <BotonTema />
          <button onClick={() => setMenu((m) => !m)} className="grid h-9 w-9 place-items-center rounded-full border border-borde md:hidden" aria-label="Menú" aria-expanded={menu}>
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 h-0.5 w-4 bg-tx transition ${menu ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-4 bg-tx transition ${menu ? "top-1.5 -rotate-45" : "top-2.5"}`} />
            </span>
          </button>
        </div>
      </nav>
    </motion.header>
    {/* Fuera de la barra: así cubre toda la pantalla aunque la barra se mueva o el navegador esconda la suya */}
    <AnimatePresence>
      {menu && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          className="fixed inset-x-0 top-0 z-[45] flex h-[100lvh] flex-col bg-bg px-5 pt-[92px] md:hidden">
          <ul className="border-t border-linea">
            {links.map(([h, l], i) => (
              <motion.li key={h} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 + i * 0.05, duration: 0.3 }} className="border-b border-linea">
                <a href={h} onClick={() => setMenu(false)} className="block py-5 font-display text-[2.6rem] font-extrabold leading-none tracking-[-0.045em]">{l}</a>
              </motion.li>
            ))}
          </ul>
          <a href={PERFIL.cv} download className="mt-8 inline-flex min-h-11 items-center self-start text-lg font-semibold underline decoration-ac decoration-2 underline-offset-8">{t(TEXTOS.hero.cv)}</a>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
