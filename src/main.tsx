import { StrictMode, Suspense, lazy, useEffect } from "react";
import { createRoot } from "react-dom/client";
import Lenis from "lenis";
import { TACTIL } from "./lib/aparato";
import { motion, useScroll, useSpring } from "motion/react";
import "./index.css";
import { registrar } from "./lib/desplazar";
import { Proveedor } from "./lib/estado";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Proyectos from "./components/Proyectos";
import SobreMi from "./components/SobreMi";
import Stack from "./components/Stack";
import ComoTrabajo from "./components/ComoTrabajo";
import Experiencia from "./components/Experiencia";
import Visitas from "./components/Visitas";
import Contacto from "./components/Contacto";
import Pie from "./components/Pie";

// El panel solo se descarga si alguien entra a /admin
const Admin = lazy(() => import("./pages/Admin"));
const Privacidad = lazy(() => import("./pages/Privacidad"));

function DesplazamientoSuave() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // En celular no: el toque ya es suave y Lenis obliga al navegador a esperar al código antes de moverse
    if (TACTIL) { document.documentElement.style.scrollPaddingTop = "70px"; return; }
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -70 } });
    registrar(lenis);
    let id = 0;
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); registrar(null); lenis.destroy(); };
  }, []);
  return null;
}

/** Barra de progreso de lectura arriba de la página. */
function Progreso() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-ac will-change-transform" style={{ scaleX: x }} />;
}

function App() {
  if (location.pathname.startsWith("/admin")) return (
    <Proveedor>
      <Suspense fallback={<div className="grid min-h-screen place-items-center font-mono text-sm text-tenue">Cargando…</div>}><Admin /></Suspense>
    </Proveedor>
  );
  if (location.pathname.startsWith("/privacidad")) return (
    <Proveedor>
      <Suspense fallback={<div className="min-h-screen" />}><Privacidad /></Suspense>
      <Pie />
    </Proveedor>
  );
  return (
    <Proveedor>
      <DesplazamientoSuave />
      <Progreso />
      <div className="relative">
        <Nav />
        <main>
          <Hero />
          <SobreMi />
          <Proyectos />
          <Stack />
          <ComoTrabajo />
          <Experiencia />
          <Visitas />
          <Contacto />
        </main>
        <Pie />
      </div>
    </Proveedor>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
