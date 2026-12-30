<div align="center">

# ZeroFuann<sub>.</sub>

**Escucho el problema. Construyo la solución. La llevo a producción.**

Portafolio de **Jose Juan Juarez Martinez**, desarrollador full stack enfocado en productos con IA.

[**Ver el portafolio**](https://zerofuann.vercel.app) &nbsp;/&nbsp; [LinkedIn](https://www.linkedin.com/in/josejuanjuarezmartinez)

![React](https://img.shields.io/badge/React-19-8b5cf6?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-8b5cf6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-8b5cf6?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-RLS-8b5cf6?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-en_línea-8b5cf6?logo=vercel&logoColor=white)

<img src="docs/img/demo-inicio.webp" width="820" alt="Portada: el nombre ZeroFuann atravesando una esfera de anillos en 3D que se abre al bajar" />

</div>

Es la página con la que busco trabajo. La esfera de anillos de la portada, hecha en 3D, se abre al bajar, reaparece en cada etapa de mi camino y al final se cierra hasta quedar como el punto de “Hablemos”.

## Qué tiene

- **Portafolio** (`/`) en español e inglés, con modo claro y oscuro.
- **Proyectos** a pantalla completa que se apilan uno sobre otro, con botones para ir directo a cualquiera.
- **Stack** en anillos: uno por nivel, de lo que más uso a lo que estoy estudiando, y dónde usé cada cosa.
- **Cómo trabajo** con un caso real, [Alitas Lita](https://github.com/ZeroFuann-FS/alitas-lita-interfaz): del problema a la página que el negocio ya usa.
- **Libro de visitas:** se firma completando una frase y solo se publica lo que apruebo.
- **Panel privado** (`/admin`): aprobar reseñas y atender mensajes, con inicio de sesión de Supabase.
- **Aviso de privacidad** (`/privacidad`): qué datos piden los formularios, para qué se usan y cómo pedir que se borren.
- **Respeta “reducir movimiento”:** quien lo tiene activado ve todo el contenido sin animaciones.

## Capturas

| Modo oscuro | Modo claro |
|---|---|
| <img src="docs/img/inicio-oscuro.webp" alt="Inicio en modo oscuro" /> | <img src="docs/img/inicio-claro.webp" alt="Inicio en modo claro" /> |

| Sobre mí | Mi camino |
|---|---|
| <img src="docs/img/sobre-mi.webp" alt="Sección Sobre mí" /> | <img src="docs/img/linea-tiempo.webp" alt="Línea de tiempo" /> |

| Proyectos | Stack |
|---|---|
| <img src="docs/img/proyectos.webp" alt="Proyecto a pantalla completa" /> | <img src="docs/img/stack.webp" alt="Stack en anillos por nivel" /> |

| Cómo trabajo | Contacto |
|---|---|
| <img src="docs/img/como-trabajo.webp" alt="Persona tecleando frente al monitor con el caso de Alitas Lita" /> | <img src="docs/img/contacto.webp" alt="La esfera cerrándose en el punto de Hablemos" /> |

<p align="center">
  <img src="docs/img/celular-inicio.webp" width="24%" alt="Inicio en celular" />
  <img src="docs/img/celular-stack.webp" width="24%" alt="Stack en celular" />
</p>

## Tecnología

**React 19, TypeScript, Vite, Tailwind CSS 4, Three.js, Motion, Lenis, Supabase (Postgres + RLS, Auth) y Vercel**

```mermaid
flowchart LR
  V[Visitante] --> S[Sitio React<br/>Vercel]
  S -->|lee reseñas aprobadas| DB[(Supabase Postgres<br/>RLS)]
  S -->|reseñas y mensajes<br/>solo inserción| DB
  A[Panel /admin] -->|login + es_admin| DB
```

## Decisiones técnicas

- **Seguridad en la base de datos:** los visitantes solo pueden insertar (las reseñas llegan sin aprobar) y leer lo aprobado. Aprobar, leer mensajes o borrar exige ser administrador, verificado en Postgres con RLS.
- **Mensajes privados:** el formulario solo puede insertar. Desde fuera nadie los puede leer, ni con la llave pública.
- **Datos personales fuera del repo:** las llaves viven en variables de entorno de Vercel, y las fotos se publican recortadas y sin metadatos.
- **Contenido separado del código:** todos los textos (ES/EN), proyectos y stack están en [`src/data/contenido.ts`](src/data/contenido.ts).
- **Carga ligera:** Three.js se descarga aparte, así el nombre y los botones aparecen sin esperarlo. Las escenas se detienen cuando no se ven.

## Correr en local

```bash
npm install
cp .env.example .env.local   # llaves de Supabase
npm run dev
```

## Licencia

© 2026 Jose Juan Juarez Martinez (ZeroFuann). Todos los derechos reservados: el código se publica solo para consulta. Ver [LICENSE](LICENSE).
