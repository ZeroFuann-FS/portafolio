/* Anillos en 3D (la esfera de Alix). Se dibujan en dos mitades: la de atrás en un lienzo debajo
   del contenido y la de enfrente encima, así el nombre, la foto o el año quedan atravesándolos. */
import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import {
  ACESFilmicToneMapping, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Plane, PMREMGenerator,
  PointLight, Scene, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const FOV = 28, DIST = 7;
const ALTO_VISTA = 2 * DIST * Math.tan((FOV * Math.PI) / 360); // unidades que caben a lo alto

type Modo = "portada" | "retrato" | "camino";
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

const FORMAS: Record<Modo, Forma> = {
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
  // Cuatro órbitas alrededor de la foto, a la altura del pecho para no tapar la cara
  retrato: {
    anillos: 4,
    radio: () => 1,
    px: (w) => w * 0.56,
    grupo: (a, m) => ({ rx: 0.34 + m.y * 0.12, rz: -0.2 - m.x * 0.14 + (1 - a) * 0.5, s: 0.55 + a * 0.45 }),
    pose: (i, f, a, t) => ({
      y: f * 0.09 * (3 - a * 2), rx: Math.sin(t * 0.6 + i) * 0.045, rz: Math.cos(t * 0.5 + i * 1.3) * 0.045,
      s: 1 + i * 0.19 + Math.sin(t * 1.2 - i * 0.7) * 0.012,
    }),
    orbita: () => [1.57, 0.06],
  },
  // Un anillo por etapa, uno debajo de otro: suben conforme bajas y el que toca rodea al año
  camino: {
    anillos: 5,
    radio: () => 1,
    px: (w) => w * 0.76,
    grupo: (_, m) => ({ rx: 0.36 + m.y * 0.14, rz: -0.12 - m.x * 0.12, s: 1 }),
    pose: (i, _, a, t) => {
      const d = a * 4 - i; // etapas de distancia con la que se está leyendo
      const lejos = Math.min(1, Math.abs(d));
      return { y: Math.sign(d) * Math.pow(Math.abs(d), 0.8) * 0.62, rx: Math.sin(t * 0.7 + i) * 0.05, rz: Math.cos(t * 0.6 + i) * 0.05 + d * 0.06, s: 1 - lejos * 0.42 };
    },
    orbita: () => [1, 0],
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
}

export default function Esfera({ modo = "portada", tema, avance, quieta, centroY = 0.5 }: Props) {
  const atras = useRef<HTMLCanvasElement>(null);
  const frente = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const forma = FORMAS[modo];
    const lienzo = frente.current!, fondo = atras.current!;
    const ctx = fondo.getContext("2d");
    let render: WebGLRenderer;
    try { render = new WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: "high-performance" }); }
    catch { return; } // sin WebGL la portada se queda solo con el nombre
    const chico = innerWidth < 768;
    render.toneMapping = ACESFilmicToneMapping;
    render.setClearColor(0x000000, 0);

    const escena = new Scene();
    const camara = new PerspectiveCamera(FOV, 1, 0.1, 30);
    camara.position.z = DIST;
    const pmrem = new PMREMGenerator(render);
    const cuarto = new RoomEnvironment();
    const entorno = pmrem.fromScene(cuarto, 0.03);
    escena.environment = entorno.texture;

    const oscuro = tema === "oscuro";
    const metal = new MeshStandardMaterial({ color: new Color(oscuro ? "#8b8b93" : "#77777f"), metalness: 1, roughness: 0.16, envMapIntensity: oscuro ? 1.15 : 1.1 });
    const morado = new Color(oscuro ? "#a78bfa" : "#7c3aed");
    const grupo = new Group();
    escena.add(grupo);
    const anillos = Array.from({ length: forma.anillos }, (_, i) => {
      const f = (i / (forma.anillos - 1)) * 2 - 1; // −1 abajo, 1 arriba
      const m = new Mesh(new TorusGeometry(forma.radio(f), modo === "portada" ? 0.016 : 0.011, chico ? 8 : 14, chico ? 96 : 180), metal);
      const eje = new Group();
      m.rotation.x = Math.PI / 2;
      eje.add(m); grupo.add(eje);
      return { eje, f };
    });
    const punto = new Mesh(new SphereGeometry(modo === "portada" ? 0.062 : 0.045, 24, 24), new MeshBasicMaterial({ color: morado, toneMapped: false }));
    const luz = new PointLight(morado, oscuro ? 5 : 3, 3);
    grupo.add(punto); punto.add(luz);

    // Un solo plano que se voltea: primero lo de atrás, luego lo de enfrente
    const corte = new Plane(new Vector3(0, 0, -1), 0);
    render.clippingPlanes = [corte];

    let ancho = 0, alto = 0, radio = 1;
    const medir = () => {
      const c = lienzo.parentElement!.getBoundingClientRect();
      ancho = c.width; alto = c.height;
      const dpr = Math.min(devicePixelRatio, chico ? 1.5 : 1.75);
      render.setPixelRatio(dpr); render.setSize(ancho, alto, false);
      fondo.width = lienzo.width; fondo.height = lienzo.height;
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
      const a = avance.get(), g = forma.grupo(a, raton);
      grupo.scale.setScalar(radio * g.s);
      grupo.rotation.set(g.rx, 0, g.rz);
      anillos.forEach(({ eje, f }, i) => {
        const p = forma.pose(i, f, a, t, raton);
        eje.position.set(p.x ?? 0, p.y, 0); eje.rotation.set(p.rx, 0, p.rz); eje.scale.setScalar(p.s);
      });
      const v = t * 0.75 + 0.7, [d, sube] = forma.orbita(a);
      punto.position.set(Math.cos(v) * d, Math.sin(v * 0.5) * sube, Math.sin(v) * d);
      corte.normal.z = -1; render.render(escena, camara);
      if (ctx) { ctx.clearRect(0, 0, fondo.width, fondo.height); ctx.drawImage(lienzo, 0, 0); }
      corte.normal.z = 1; render.render(escena, camara);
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
      entorno.dispose(); cuarto.dispose(); pmrem.dispose(); render.dispose();
    };
  }, [modo, tema, avance, quieta, centroY]);

  return (
    <>
      <canvas ref={atras} aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
      <canvas ref={frente} aria-hidden className="pointer-events-none absolute inset-0 z-20 h-full w-full" />
    </>
  );
}
