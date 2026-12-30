/* Anillos en 3D (la esfera de Alix). Se dibujan en dos mitades: la de atrás en un lienzo debajo
   del contenido y la de enfrente encima, así el nombre o el año quedan atravesándolos.
   Cada lienzo dibuja su mitad: copiar la imagen de uno a otro en cada cuadro trababa Safari. */
import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { MotionValue } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { TACTIL } from "../lib/aparato";
import {
  ACESFilmicToneMapping, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, PMREMGenerator,
  PointLight, Scene, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const FOV = 28, DIST = 7;
const ALTO_VISTA = 2 * DIST * Math.tan((FOV * Math.PI) / 360); // unidades que caben a lo alto

type Modo = "portada" | "camino" | "cierre" | "contacto";
/** Dónde corta al año el anillo que lo va llenando: altura en px sobre el centro y pendiente */
export interface Corte { y: number; pend: number }
interface Pose { x?: number; y: number; rx: number; rz: number; s: number }
interface Forma {
  anillos: number;
  /** Radio de cada anillo; f va de −1 (abajo) a 1 (arriba) */
  radio: (f: number) => number;
  /** Diámetro en pantalla cuando la escala es 1 */
  px: (ancho: number, alto: number) => number;
  /** Inclinación y tamaño de todo el grupo. a = avance del desplazamiento, m = mouse (−1 a 1) */
  grupo: (a: number, m: { x: number; y: number }) => { rx: number; rz: number; s: number };
  /** Lugar de cada anillo en el momento t */
  pose: (i: number, f: number, a: number, t: number, m: { x: number; y: number }) => Pose;
  /** Radio de la vuelta que da el punto morado, y cuánto sube y baja */
  orbita: (a: number) => [number, number];
}

const suave = (v: number) => { const x = Math.min(1, Math.max(0, v)); return x * x * (3 - 2 * x); };
/** En “cierre”: qué tan abiertos siguen los anillos y cuánto se ha encogido la esfera */
const abierta = (a: number) => 1 - suave(a / 0.45);
const cerrada = (a: number) => suave((a - 0.38) / 0.6);

const BASE: Record<Exclude<Modo, "contacto">, Forma> = {
  // La esfera completa: al bajar, los anillos se abren
  portada: {
    anillos: 11,
    radio: (f) => Math.sqrt(Math.max(0, 1 - f * f * 0.95)),
    px: (w, h) => (w < 768 ? Math.min(w * 0.74, h * 0.42) : Math.min(h * 0.62, w * 0.44)),
    grupo: (a, m) => ({ rx: 0.3 + m.y * 0.32 + a * 0.5, rz: -m.x * 0.3 + a * 0.35, s: 1 + a * 0.55 }),
    pose: (_, f, a, t, m) => ({
      x: m.x * f * 0.16 + Math.sin(t * 0.9 + f * 3) * 0.02, y: f * 0.92 * (1 + a * 1.1),
      rx: Math.sin(t * 0.7 + f * 2.4) * 0.05 + a * f * 0.8, rz: Math.cos(t * 0.6 + f * 2) * 0.05 + a * f * 0.5,
      s: 1 + Math.sin(t * 1.5 - Math.abs(f) * 1.6) * 0.03 + a * 0.5,
    }),
    orbita: (a) => [1.2 + a * 0.6, 0.32],
  },
  // Un anillo por año. a = año que se lee + cuánto lleva: sube por el número, lo llena y se va arriba
  camino: {
    anillos: new Set(TEXTOS.linea.map((h) => h.fecha)).size,
    radio: () => 1,
    px: (w) => w * 0.9,
    grupo: (_, m) => ({ rx: 0.3 + m.y * 0.08, rz: -0.06 - m.x * 0.05, s: 1 }),
    pose: (i, _, a, t) => {
      const d = a - i, fuera = d < 0 ? d : Math.max(0, d - 1); // años de distancia, antes o después
      const sube = Math.min(1, Math.max(0, d / 0.85)) * 2 - 1;
      const lejos = Math.min(1, Math.abs(fuera));
      return { y: sube * 0.32 + Math.sign(fuera) * Math.pow(Math.abs(fuera), 0.8) * 0.4, rx: Math.sin(t * 0.7 + i) * 0.04, rz: Math.cos(t * 0.6 + i) * 0.02 + fuera * 0.06, s: 1 - lejos * 0.34 };
    },
    orbita: () => [1, 0],
  },
  // Al revés que la portada: los anillos se juntan, se encogen y queda solo el punto
  cierre: {
    anillos: 11,
    radio: (f) => Math.sqrt(Math.max(0, 1 - f * f * 0.95)),
    px: (w, h) => (w < 768 ? w * 0.8 : Math.min(h * 0.72, w * 0.5)),
    grupo: (a, m) => ({ rx: 0.3 + m.y * 0.2 + abierta(a) * 0.5, rz: -m.x * 0.2 + abierta(a) * 0.35 + cerrada(a) * 1.4, s: 1 }),
    pose: (_, f, a, t) => {
      const o = abierta(a), c = 1 - cerrada(a);
      return { y: f * 0.92 * (1 + o * 1.1) * c, rx: (Math.sin(t * 0.7 + f * 2.4) * 0.05 + o * f * 0.8) * c, rz: (Math.cos(t * 0.6 + f * 2) * 0.05 + o * f * 0.5) * c, s: Math.max(0.0001, (1 + o * 0.5) * c) };
    },
    orbita: (a) => [(1.2 + abierta(a) * 0.6) * (1 - cerrada(a)), 0.32 * (1 - cerrada(a))],
  },
};

// Cruza “Contáctame” rodando de la primera letra a la última y ahí se vuelve el punto
const encoge = (a: number) => suave((a - 0.62) / 0.36);
const FORMAS: Record<Modo, Forma> = {
  ...BASE,
  contacto: {
    ...BASE.cierre,
    px: (w, h) => Math.min(h * 0.86, w * 0.42),
    grupo: (a, m) => ({ rx: 0.35 + m.y * 0.15, rz: -a * 5.2, s: 1 }),
    pose: (_, f, a, t) => ({ y: f * 0.92 * (1 - encoge(a)), rx: Math.sin(t * 0.7 + f * 2.4) * 0.05, rz: Math.cos(t * 0.6 + f * 2) * 0.05, s: Math.max(0.0001, 1 - encoge(a)) }),
    orbita: (a) => [1.2 * (1 - encoge(a)), 0.32 * (1 - encoge(a))],
  },
};

interface Props {
  modo?: Modo;
  tema: "oscuro" | "claro";
  /** De 0 a 1, lo controla el desplazamiento */
  avance: MotionValue<number>;
  quieta: boolean;
  /** Altura del centro (0 arriba, 1 abajo) */
  centroY?: number;
  /** Solo en “camino”: aquí avisa por dónde va el anillo */
  corteAnio?: RefObject<Corte | null>;
  /** En “cierre” y “contacto”: el punto del título donde termina la esfera */
  destino?: RefObject<HTMLElement | null>;
}

export default function Esfera({ modo = "portada", tema, avance, quieta, centroY = 0.5, corteAnio, destino }: Props) {
  const atras = useRef<HTMLCanvasElement>(null);
  const frente = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const forma = FORMAS[modo];
    const lienzo = frente.current!, fondo = atras.current!;
    const nuevo = (canvas: HTMLCanvasElement) => new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    let renders: WebGLRenderer[];
    try { renders = [nuevo(fondo), nuevo(lienzo)]; }
    catch { return; } // sin WebGL la portada se queda solo con el nombre
    const chico = innerWidth < 768;
    const escena = new Scene();
    const camara = new PerspectiveCamera(FOV, 1, 0.1, 30);
    camara.position.z = DIST;
    // Una mitad por lienzo, cada una con su reflejo y su corte: −1 lo de atrás, 1 lo de enfrente
    const mitades = renders.map((render, i) => {
      render.toneMapping = ACESFilmicToneMapping;
      render.setClearColor(0x000000, 0);
      const pmrem = new PMREMGenerator(render), cuarto = new RoomEnvironment(), entorno = pmrem.fromScene(cuarto, 0.03);
      cuarto.dispose(); pmrem.dispose();
      // El corte va después del reflejo: si no, el reflejo sale a la mitad
      render.clippingPlanes = [new Plane(new Vector3(0, 0, i ? 1 : -1), 0)];
      return { render, entorno };
    });

    const oscuro = tema === "oscuro";
    const metal = new MeshStandardMaterial({ color: new Color(oscuro ? "#8b8b93" : "#77777f"), metalness: 1, roughness: 0.16, envMapIntensity: oscuro ? 1.15 : 1.1 });
    const morado = new Color(oscuro ? "#a78bfa" : modo === "cierre" || modo === "contacto" ? "#6d28d9" : "#7c3aed");
    const grupo = new Group();
    escena.add(grupo);
    const anillos = Array.from({ length: forma.anillos }, (_, i) => {
      const f = (i / (forma.anillos - 1)) * 2 - 1; // −1 abajo, 1 arriba
      const m = new Mesh(new TorusGeometry(forma.radio(f), modo === "camino" ? 0.011 : 0.016, chico ? 6 : 14, chico ? 72 : 180), metal);
      const eje = new Group();
      m.rotation.x = Math.PI / 2;
      eje.add(m); grupo.add(eje);
      return { eje, f };
    });
    const punto = new Mesh(new SphereGeometry(modo === "camino" ? 0.045 : 0.062, 24, 24), new MeshBasicMaterial({ color: morado, toneMapped: false }));
    const luz = new PointLight(morado, oscuro ? 5 : 3, 3);
    grupo.add(punto); punto.add(luz);

    let ancho = 0, alto = 0, radio = 1;
    let sigue = avance.get(), ultimo = 0; // en celular el avance se suaviza: los pasos del dedo no se notan
    let previo = 0, salto = 0, antes = 0; // para que el punto pase de un anillo a otro sin brincar
    const normal = new Vector3(), centro = new Vector3();
    const medir = () => {
      const c = lienzo.parentElement!.getBoundingClientRect();
      ancho = c.width; alto = c.height;
      const dpr = Math.min(devicePixelRatio, chico ? 1.25 : 1.75);
      mitades.forEach(({ render }) => { render.setPixelRatio(dpr); render.setSize(ancho, alto, false); });
      camara.aspect = ancho / alto; camara.updateProjectionMatrix();
      radio = (forma.px(ancho, alto) / alto) * ALTO_VISTA / 2;
      grupo.position.y = (0.5 - centroY) * ALTO_VISTA;
    };

    const meta = { x: 0, y: 0 }, raton = { x: 0, y: 0 };
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      meta.x = (e.clientX / innerWidth) * 2 - 1; meta.y = (e.clientY / innerHeight) * 2 - 1;
    };

    const pintar = (t: number) => {
      if (!ancho || !alto) return;
      raton.x += (meta.x - raton.x) * 0.06; raton.y += (meta.y - raton.y) * 0.06;
      const real = avance.get();
      sigue = TACTIL && !quieta ? sigue + (real - sigue) * (1 - Math.exp(-Math.min(0.1, t - ultimo) * 14)) : real; ultimo = t;
      if (Math.abs(real - sigue) < 0.001) sigue = real;
      const a = sigue, g = forma.grupo(a, raton);
      grupo.scale.setScalar(radio * g.s);
      grupo.rotation.set(g.rx, 0, g.rz);
      anillos.forEach(({ eje, f }, i) => {
        const p = forma.pose(i, f, a, t, raton);
        eje.position.set(p.x ?? 0, p.y, 0); eje.rotation.set(p.rx, 0, p.rz); eje.scale.setScalar(p.s);
      });
      const v = t * 0.75 + 0.7, [d, sube] = forma.orbita(a);
      punto.position.set(Math.cos(v) * d, Math.sin(v * 0.5) * sube, Math.sin(v) * d);
      if (destino?.current) { // la esfera viaja hasta el punto del título y toma su tamaño
        const d2 = destino.current.getBoundingClientRect(), c = lienzo.getBoundingClientRect(), u = ALTO_VISTA / alto, cruza = modo === "contacto";
        const k = cruza ? encoge(a) : cerrada(a), x = d2.left + d2.width / 2, ini = cruza ? destino.current.parentElement!.getBoundingClientRect().left : c.left + ancho / 2;
        grupo.position.set((ini + (x - ini) * (cruza ? a : k) - c.left - ancho / 2) * u, (alto / 2 - (d2.top + d2.height / 2 - c.top)) * u * k, 0);
        punto.scale.setScalar(1 + ((d2.width * u) / 2 / 0.062 / radio - 1) * k);
        punto.visible = a <= 0.985; // al llegar queda solo el punto del título
      }
      if (modo === "camino") {
        const i = Math.min(anillos.length - 1, Math.max(0, Math.floor(a))), eje = anillos[i].eje;
        if (i !== previo) { salto += anillos[previo].eje.position.y - eje.position.y; previo = i; }
        salto *= Math.exp(-(t - antes) * 7); antes = t;
        punto.position.applyEuler(eje.rotation).multiplyScalar(eje.scale.x).add(eje.position); punto.position.y += salto;
        if (corteAnio) { // recta donde el plano del anillo cruza el plano del número (z = 0)
          grupo.updateMatrixWorld(true);
          normal.set(0, 1, 0).transformDirection(eje.matrixWorld); centro.setFromMatrixPosition(eje.matrixWorld);
          const px = alto / ALTO_VISTA;
          corteAnio.current = { y: (centro.y - grupo.position.y + (normal.x * centro.x + normal.z * centro.z) / normal.y) * px, pend: -normal.x / normal.y };
        }
      }
      mitades.forEach(({ render, entorno }) => { escena.environment = entorno.texture; render.render(escena, camara); });
    };

    let id = 0, visible = true;
    const ciclo = (ms: number) => { pintar(ms / 1000); id = requestAnimationFrame(ciclo); };
    const arrancar = () => {
      cancelAnimationFrame(id);
      if (quieta) pintar(1); else if (visible && !document.hidden) id = requestAnimationFrame(ciclo);
    };
    // Fuera de pantalla no gasta batería
    const mira = new IntersectionObserver(([e]) => { visible = e.isIntersecting; arrancar(); });
    const tam = new ResizeObserver(() => { medir(); if (quieta) pintar(1); });
    medir(); arrancar();
    mira.observe(lienzo); tam.observe(lienzo.parentElement!);
    addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("visibilitychange", arrancar);
    lienzo.dataset.lista = "";

    return () => {
      cancelAnimationFrame(id); mira.disconnect(); tam.disconnect();
      removeEventListener("pointermove", mover); document.removeEventListener("visibilitychange", arrancar);
      escena.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); o.material.dispose(); } });
      if (corteAnio) corteAnio.current = null;
      mitades.forEach(({ render, entorno }) => { entorno.dispose(); render.dispose(); });
    };
  }, [modo, tema, avance, quieta, centroY, corteAnio, destino]);

  return (
    <>
      <canvas ref={atras} aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <canvas ref={frente} aria-hidden className="pointer-events-none absolute inset-0 z-20 h-full w-full" />
    </>
  );
}
