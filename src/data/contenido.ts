/**
 * Todo el texto del portafolio en un solo lugar (español e inglés).
 * Para cambiar algo del sitio, casi siempre basta con editar este archivo.
 */
export type Idioma = "es" | "en";
type T = Record<Idioma, string>;

export const PERFIL = {
  nombre: "Jose Juan Juarez",
  nombreCompleto: "Jose Juan Juarez Martinez",
  alias: "ZeroFuann",
  correo: "josejuanjuarezmartinez28@gmail.com",
  linkedin: "https://www.linkedin.com/in/josejuanjuarezmartinez",
  github: "https://github.com/ZeroFuann-FS",
  instagram: "https://www.instagram.com/zerofuann.dev/",
  cv: "/cv/CV-Jose-Juan-Juarez-Martinez.pdf",
  ubicacion: "México",
};

export const TEXTOS = {
  nav: {
    proyectos: { es: "Proyectos", en: "Projects" },
    sobreMi: { es: "Sobre mí", en: "About" },
    stack: { es: "Stack", en: "Stack" },
    contacto: { es: "Contacto", en: "Contact" },
  },
  hero: {
    estado: { es: "Desarrollador full stack, abierto a oportunidades", en: "Full stack developer, open to opportunities" },
    linea1: { es: "Escucho el problema,", en: "I listen to the problem," },
    linea2: { es: "lo construyo con IA", en: "build it with AI" },
    linea3: { es: "y lo llevo a producción.", en: "and ship it to production." },
    bajada: {
      es: "Así trabajo con quienes usan lo que hago. Me escriben, entiendo qué pasa y lo resuelvo, rápido, de punta a punta y con el código bajo control.",
      en: "That's how I work with the people who use what I build. They write to me, I figure out what's wrong and I fix it, fast, end to end, with the code under control.",
    },
    historia: {
      reporte: { es: "“Iba a registrar mi comida y no me dejó poner empanadas de queso”", en: "“I was logging my meal and it wouldn't let me add cheese empanadas”" },
      quien: { es: "Usuaria de Brío", en: "Brío user" },
      respuesta: { es: "Ya lo vi, no estaban en la base y el buscador era muy estricto. Lo arreglo.", en: "Found it. They weren't in the database and the search was too strict. On it." },
      yo: { es: "Yo", en: "Me" },
      commit: { es: "empanadas, antojitos veracruzanos y búsqueda flexible", en: "empanadas, Veracruz street food and flexible search" },
      detalle: { es: "+28 alimentos · el buscador ya entiende “de” y “con”", en: "+28 foods · search now ignores filler words" },
      publicado: { es: "Publicado el mismo día", en: "Shipped the same day" },
      otraVez: { es: "Ver de nuevo", en: "Replay" },
      titulo: { es: "Un caso real de Brío", en: "A real case from Brío" },
      pasos: [
        { es: "Reporte", en: "Report" },
        { es: "Diagnóstico", en: "Diagnosis" },
        { es: "Cambio", en: "Change" },
        { es: "Producción", en: "Production" },
      ],
    },
    verProyectos: { es: "Ver proyectos", en: "See projects" },
    cv: { es: "Descargar CV", en: "Download CV" },
    cvNota: { es: "CV en PDF, una hoja", en: "Resume (PDF, Spanish), one page" },
    desliza: { es: "desliza", en: "scroll" },
  },
  numeros: [
    { valor: 5, sufijo: "", t: { es: "negocios con los que he trabajado", en: "businesses I've worked with" } },
    { valor: 2024, sufijo: "", t: { es: "trabajando con clientes reales", en: "working with real clients" }, sinAnimar: true },
    { valor: 6, sufijo: "+", t: { es: "proyectos publicados en línea", en: "projects live online" } },
    { valor: 5, sufijo: "", t: { es: "certificaciones (Pega, Anthropic, Huawei)", en: "certifications (Pega, Anthropic, Huawei)" } },
  ],
  sobreMi: {
    titulo: { es: "Sobre mí", en: "About me" },
    frase: { es: "Me gusta entender el problema antes de escribir una línea de código.", en: "I like to understand the problem before writing a single line of code." },
    // Lo que va entre *asteriscos* se ve en blanco; lo demás, en gris
    parrafos: [
      {
        es: "Estudio *Ingeniería en TICs* en el Tecnológico de Misantla y terminé mi *residencia full stack* en Synesia Labs.",
        en: "I study *ICT Engineering* at the Tecnológico de Misantla and finished my *full stack residency* at Synesia Labs.",
      },
      {
        es: "Desde 2024 hago sitios para *negocios reales*. Me siento con el cliente, entiendo cómo trabaja y entrego *algo que su gente usa*.",
        en: "Since 2024 I've built websites for *real businesses*. I sit down with the client, understand how they work and deliver *something their people use*.",
      },
      {
        es: "Trabajo con *herramientas de IA* todos los días para ir más rápido, pero *las decisiones las tomo yo*. Fuera del código: gym y finanzas personales.",
        en: "I work with *AI tools* every day to move faster, but *the decisions are mine*. Outside of code: gym and personal finance.",
      },
    ],
    lineaTitulo: { es: "Mi camino", en: "My path" },
  },
  // En los puntos, lo que va entre *asteriscos* se ve en blanco
  linea: [
    { fecha: "2022", tag: { es: "Primer trabajo con datos", en: "First job with data" }, titulo: { es: "Servicio social", en: "Social service" },
      t: { es: "En la Jurisdicción Sanitaria IV organicé expedientes clínicos durante la contingencia por COVID-19. Ahí vi por primera vez cuánto cambia un trabajo cuando la información está en orden.", en: "At Jurisdicción Sanitaria IV I organized clinical records during the COVID-19 contingency. That's where I first saw how much a job changes when the information is in order." },
      puntos: [
        { es: "Depuré bases de datos en *Excel y Access*", en: "Cleaned up databases in *Excel and Access*" },
        { es: "Hice *reportes* para tomar decisiones", en: "Built *reports* for decision-making" },
      ] },
    { fecha: "2022", tag: { es: "Escuela", en: "School" }, titulo: { es: "Ingeniería en TICs", en: "ICT Engineering" },
      t: { es: "Entro al Tecnológico de Misantla. Aquí aprendí a programar, a trabajar en equipo y a terminar proyectos que alguien más va a usar.", en: "I start at the Tecnológico de Misantla. This is where I learned to code, to work in a team and to finish projects someone else will use." },
      puntos: [
        { es: "Bases con *Java, PHP y SQL*", en: "Foundations in *Java, PHP and SQL*" },
        { es: "*Nexus-TIC*, un orientador para elegir empresa de residencias", en: "*Nexus-TIC*, an advisor to pick a residency company" },
      ] },
    { fecha: "2024", tag: { es: "Clientes", en: "Clients" }, titulo: { es: "Mi primer cliente", en: "My first client" },
      t: { es: "Grupo MANBAL, un despacho de topografía, me busca para hacer su sitio. Lo entrego en 2025 y después llegan FANA, Minea, Lupac y Alitas Lita.", en: "Grupo MANBAL, a surveying firm, hires me to build its site. I deliver it in 2025, and then come FANA, Minea, Lupac and Alitas Lita." },
      puntos: [
        { es: "Un *cotizador en línea* para medir terrenos", en: "An *online quote tool* for land surveys" },
        { es: "Trato directo, de la *primera reunión a publicarlo*", en: "Direct contact, from the *first meeting to launch*" },
      ] },
    { fecha: "2025", tag: { es: "IA y negocio", en: "AI and business" }, titulo: { es: "SystCo IA y Pega", en: "SystCo AI and Pega" },
      t: { es: "Empiezo mi tesis en equipo de dos: un estacionamiento de Misantla que llevaba todo en una libreta. También me certifico como Pega Business Architect.", en: "I start my thesis in a team of two: a parking lot in Misantla that kept everything in a notebook. I also become a Certified Pega Business Architect." },
      puntos: [
        { es: "Entrada en *57 segundos*, contra 5 a 10 minutos en papel", en: "Check-in in *57 seconds*, versus 5 to 10 minutes on paper" },
        { es: "*30 de 30* cobros correctos en las pruebas", en: "*30 out of 30* fees correct in testing" },
      ] },
    { fecha: "2026", tag: { es: "Agosto a diciembre", en: "August to December" }, titulo: { es: "Residencia en Synesia Labs", en: "Residency at Synesia Labs" },
      t: { es: "Entro al equipo de desarrollo como full stack, con un flujo asistido por IA, de los requerimientos a la entrega.", en: "I join the development team as a full stack developer, with an AI-assisted workflow, from requirements to delivery." },
      puntos: [
        { es: "Pasé requerimientos a *arquitectura, lógica e interfaces*", en: "Turned requirements into *architecture, logic and interfaces*" },
        { es: "Armé *prototipos en ciclos cortos* para validar con el equipo", en: "Built *prototypes in short cycles* to validate with the team" },
        { es: "*Revisé y probé* el código hecho con IA antes de entregarlo", en: "*Reviewed and tested* AI-generated code before shipping it" },
      ] },
    { fecha: "2026", tag: { es: "Producto propio", en: "Own product" }, titulo: { es: "Lanzo Brío", en: "I launch Brío" },
      t: { es: "Una app gratis de comida, gym y hábitos que funciona sin internet. La hice para mí, y ahora otras personas la usan y me dicen qué mejorar.", en: "A free food, gym and habits app that works offline. I built it for myself, and now other people use it and tell me what to improve." },
      puntos: [
        { es: "Más de *120 recetas* con calorías y costo", en: "More than *120 recipes* with calories and cost" },
        { es: "Lo que reportan los usuarios se vuelve *mejora*", en: "What users report becomes an *improvement*" },
      ] },
  ] as { fecha: string; tag: T; titulo: T; t: T; puntos: T[] }[],
  proyectos: {
    titulo: { es: "Proyectos", en: "Projects" },
    sub: { es: "Qué problema había, qué construí y qué cambió.", en: "What the problem was, what I built and what changed." },
    verSitio: { es: "Ver en vivo", en: "Live site" },
    verCodigo: { es: "Código", en: "Code" },
    verCapturas: { es: "Ver capturas", en: "Screenshots" },
    otros: { es: "Otros proyectos", en: "Other projects" },
  },
  stack: {
    titulo: { es: "Stack", en: "Stack" },
    sub: { es: "Pasa el mouse (o toca) cada tecnología para ver dónde la usé.", en: "Hover (or tap) each technology to see where I used it." },
  },
  ia: {
    titulo: { es: "Cómo trabajo con IA", en: "How I work with AI" },
    sub: {
      es: "Uso Claude y Claude Code todos los días. Me ayudan a avanzar más rápido, pero las decisiones y la revisión las hago yo.",
      en: "I use Claude and Claude Code every day. They help me move faster, but the decisions and the review are mine.",
    },
    pasos: [
      { n: "01", t: { es: "Entiendo", en: "Understand" }, d: { es: "Antes de abrir el editor platico con quien tiene el problema, le pido un ejemplo real y dejamos claro cómo vamos a saber que ya quedó.", en: "Before opening the editor I talk to whoever has the problem, ask for a real example and agree on how we'll know it's fixed." } },
      { n: "02", t: { es: "Diseño", en: "Design" }, d: { es: "Busco dónde vive el problema en el código, qué se puede romper y qué es lo mínimo que lo resuelve bien. Esas decisiones las tomo yo.", en: "I find where the problem lives in the code, what could break and the smallest change that solves it well. Those calls are mine." } },
      { n: "03", t: { es: "Construyo con IA", en: "Build with AI" }, d: { es: "Le paso a Claude Code un pedido concreto, con el contexto del proyecto, y avanzo en cambios chicos que puedo revisar uno por uno.", en: "I give Claude Code a concrete request with the project's context and move in small changes I can review one by one." } },
      { n: "04", t: { es: "Reviso y pruebo", en: "Review and test" }, d: { es: "Leo cada línea que cambió, pruebo lo que antes ya funcionaba y lo uso en mi celular antes de publicarlo.", en: "I read every changed line, test what already worked and use it on my phone before shipping." } },
    ],
    // Caso real de Brío (commit 8be145e, 15 nov 2026) que se muestra paso a paso a la derecha
    caso: {
      titulo: { es: "Un caso real de Brío", en: "A real case from Brío" },
      entiendo: {
        usuaria: { es: "Usuaria de Brío", en: "Brío user" },
        reporte: { es: "Oye, quise registrar mi comida y no me salían las empanadas de queso. Puse “empanada”, “empanadas de queso” y nada.", en: "Hey, I tried to log my meal and cheese empanadas wouldn't show up. I typed “empanada”, “cheese empanadas” and nothing." },
        yo: { es: "Yo", en: "Me" },
        respuesta: { es: "Gracias por avisarme. Ya vi qué pasa: no estaban en el catálogo y el buscador pedía el nombre exacto. Hoy mismo lo arreglo.", en: "Thanks for letting me know. I see it: they weren't in the catalog and search needed the exact name. I'm fixing it today." },
        listo: { es: "Queda listo cuando cualquier forma de escribirlo encuentre la empanada a la primera.", en: "It's done when any way of typing it finds the empanada on the first try." },
      },
      diseno: [
        { es: "El catálogo casi no tenía comida de aquí. Agregar empanadas, picadas, garnachas, memelas y molotes con sus calorías por pieza.", en: "The catalog barely had local food. Add empanadas, picadas, garnachas, memelas and molotes with calories per piece." },
        { es: "El buscador comparaba palabra por palabra. Que ignore “de” y “con”, y si no encuentra todo, que muestre lo más parecido.", en: "Search compared word by word. Make it ignore “of” and “with”, and show the closest match when nothing matches fully." },
        { es: "Lo que no se puede romper: las búsquedas que la gente ya hace todos los días, como “pollo” o “huevo”.", en: "What can't break: the searches people already do every day, like “chicken” or “egg”." },
      ],
      construyo: {
        pedido: { es: "en src/data/alimentos.ts agrega empanadas (queso, carne y horneada) y antojitos veracruzanos con kcal por pieza. En la búsqueda ignora “de” y “con” y, si no hay coincidencia completa, regresa lo más parecido", en: "in src/data/alimentos.ts add empanadas (cheese, meat and baked) and Veracruz street food with kcal per piece. In search, ignore “of” and “with” and, if there's no full match, return the closest one" },
        cambios: { es: "28 alimentos nuevos: empanadas, picadas, garnachas, memelas, molotes, tamal de elote y más", en: "28 new foods: empanadas, picadas, garnachas, memelas, molotes, corn tamal and more" },
        cambios2: { es: "búsqueda: ignora “de” y “con”, y si no hay coincidencia exacta muestra lo más parecido", en: "search: ignores “of” and “with”, and shows the closest match when there's no exact one" },
      },
      reviso: [
        { es: "“empanadas de queso” → Empanada de queso (frita), primer resultado", en: "“cheese empanadas” → Cheese empanada (fried), first result" },
        { es: "“empanada” sola → salen las tres empanadas", en: "just “empanada” → all three empanadas show up" },
        { es: "“pollo” y “huevo” → los mismos resultados de antes", en: "“chicken” and “egg” → same results as before" },
        { es: "Probado en mi celular y publicado el mismo día", en: "Tested on my phone and shipped the same day" },
      ],
    },
  },
  experiencia: {
    titulo: { es: "Experiencia", en: "Experience" },
    certTitulo: { es: "Certificaciones", en: "Certifications" },
    verificar: { es: "Verificar", en: "Verify" },
  },
  visitas: {
    titulo: { es: "Libro de visitas", en: "Guestbook" },
    sub: { es: "¿Pasaste por aquí, trabajamos juntos o usaste algo que hice? Déjame una reseña. Las reviso antes de publicarlas.", en: "Stopped by, worked with me or used something I built? Leave a review. I check them before they're published." },
    califica: { es: "¿Cómo calificarías lo que viste?", en: "How would you rate what you saw?" },
    promedio: { es: "de 5, con {n} reseñas", en: "out of 5, from {n} reviews" },
    nombre: { es: "Tu nombre", en: "Your name" },
    rol: { es: "¿A qué te dedicas? (opcional)", en: "What do you do? (optional)" },
    mensaje: { es: "Tu mensaje", en: "Your message" },
    enviar: { es: "Enviar mensaje", en: "Send message" },
    gracias: { es: "¡Gracias! Tu mensaje aparecerá cuando lo apruebe.", en: "Thanks! Your message will appear once I approve it." },
    vacio: { es: "Aún no hay mensajes. ¡Sé el primero!", en: "No messages yet. Be the first!" },
    error: { es: "No se pudo enviar. Intenta de nuevo en un momento.", en: "Couldn't send it. Please try again in a moment." },
  },
  contacto: {
    titulo: { es: "Hablemos", en: "Let's talk" },
    sub: { es: "¿Tienes una vacante, un proyecto o una idea? Escríbeme.", en: "Have a role, a project or an idea? Write to me." },
    nombre: { es: "Nombre", en: "Name" },
    correo: { es: "Correo", en: "Email" },
    mensaje: { es: "Mensaje", en: "Message" },
    enviar: { es: "Enviar", en: "Send" },
    enviado: { es: "¡Listo! Te respondo pronto.", en: "Done! I'll get back to you soon." },
    empresa: { es: "Empresa (opcional)", en: "Company (optional)" },
    motivo: { es: "¿De qué se trata?", en: "What's it about?" },
    motivos: { es: ["Vacante", "Colaboración", "Solo saludar"], en: ["Job opening", "Collaboration", "Just saying hi"] },
    nota: { es: "Tu mensaje llega directo a mi correo. No comparto tus datos.", en: "Your message goes straight to my inbox. I don't share your data." },
    otraVez: { es: "Enviar otro mensaje", en: "Send another message" },
    copiar: { es: "Copiar", en: "Copy" },
    copiado: { es: "Copiado", en: "Copied" },
    error: { es: "No se pudo enviar. Escríbeme directo al correo.", en: "Couldn't send it. Email me directly." },
  },
  pie: {
    lugar: { es: "Diseñado y programado por mí", en: "Designed and built by me" },
    arriba: { es: "Volver arriba", en: "Back to top" },
  },
};

export interface Proyecto {
  id: string;
  /** Nombre gigante de fondo */
  nombre: string;
  tipo: T;
  /** Una o dos frases cada uno; *entre asteriscos* va resaltado */
  problema: T;
  solucion: T;
  logros: T[];
  tec: string[];
  /** Sin imagen se dibujan sus documentos (Conciliador) */
  img?: string;
  imgClaro?: string;
  movil?: string;
  vivo?: string;
  codigo?: string;
  /** El repo es una vitrina (capturas y resultados), sin código público. */
  vitrina?: boolean;
}

export const PROYECTOS: Proyecto[] = [
  {
    id: "brio", nombre: "Brío",
    tipo: { es: "Producto propio, 2026", en: "Own product, 2026" },
    problema: { es: "Para llevar comida, gym y hábitos hacían falta tres apps de pago, y ninguna pensada para comida mexicana.", en: "Tracking food, gym and habits took three paid apps, and none was designed for Mexican food." },
    solucion: { es: "*Una sola app, gratis, que funciona sin internet.* Tiene buscador y escáner de comida, menú semanal, lista del súper, rutinas de gym y avisos.", en: "*One free app that works offline.* It has food search and a barcode scanner, a weekly menu, a shopping list, gym routines and notifications." },
    logros: [
      { es: "La usan *otras personas* y sus comentarios se vuelven mejoras", en: "*Other people* use it and their feedback becomes improvements" },
      { es: "Más de *120 recetas* con calorías y costo", en: "More than *120 recipes* with calories and cost" },
      { es: "Cada quien ve *solo sus datos*, protegidos con RLS", en: "Everyone sees *only their own data*, protected with RLS" },
    ],
    tec: ["React", "TypeScript", "Supabase", "PostgreSQL", "PWA", "Vercel"],
    img: "/img/brio-laptop-oscuro.webp", imgClaro: "/img/brio-laptop-claro.webp", movil: "/img/brio-hoy.webp",
    vivo: "https://mi-brio.vercel.app/conoce", codigo: "https://github.com/ZeroFuann-FS/brio",
  },
  {
    id: "conciliador", nombre: "Conciliador",
    tipo: { es: "Proyecto propio de datos, 2026", en: "Own data project, 2026" },
    problema: { es: "Al importar piezas, la misma compra queda en tres documentos. Si no dicen lo mismo, puede acabar en una multa.", en: "When parts are imported, the same purchase lives in three documents. If they don't match, it can end in a fine." },
    solucion: { es: "*Compara los tres documentos y avisa qué no cuadra.* Revisa cantidades, valores, partes que faltan y códigos de aduana, y deja un reporte en Excel.", en: "*It compares the three documents and flags what doesn't match.* It checks quantities, values, missing parts and customs codes, and leaves an Excel report." },
    logros: [
      { es: "Corre solo con *n8n*, con horario o con un clic", en: "Runs on its own with *n8n*, on a schedule or with one click" },
      { es: "*43 pruebas* automáticas cuidan que las reglas no fallen", en: "*43 automated tests* make sure the rules hold" },
      { es: "Las mismas reglas en *Python* y en *SQL Server*", en: "The same rules in *Python* and in *SQL Server*" },
    ],
    tec: ["Python", "pandas", "SQL Server", "n8n", "pytest", "Podman"],
    codigo: "https://github.com/ZeroFuann-FS/conciliador-importaciones",
  },
  {
    id: "systco", nombre: "SystCo IA",
    tipo: { es: "Tesis en equipo de dos, 2026", en: "Thesis, team of two, 2026" },
    problema: { es: "Un estacionamiento de Misantla anotaba todo en una libreta. Registrar un auto tomaba de 5 a 10 minutos.", en: "A parking lot in Misantla kept everything in a notebook. Logging a car took 5 to 10 minutes." },
    solucion: { es: "*La cámara reconoce el vehículo y su placa*, el cobro sale solo y el cliente recibe su ticket con QR por WhatsApp. Hice toda la interfaz y participé en el backend.", en: "*The camera recognizes the vehicle and its plate*, the fee is calculated automatically and the customer gets a QR ticket on WhatsApp. I built the whole interface and worked on the backend." },
    logros: [
      { es: "Registro de entrada en *57 segundos*", en: "Check-in in *57 seconds*" },
      { es: "*30 de 30* cobros correctos en las pruebas", en: "*30 out of 30* fees correct in testing" },
      { es: "Perfiles de encargado, administrador y cliente", en: "Attendant, admin and customer profiles" },
    ],
    tec: ["Vue.js", "Vite", "Laravel", "MySQL", "Python"],
    img: "/img/systco-laptop-oscuro.webp", imgClaro: "/img/systco-laptop-claro.webp", movil: "/img/systco-celular.webp",
    codigo: "https://github.com/ZeroFuann-FS/systco-ia-interfaz", vitrina: true,
  },
  {
    id: "nexus", nombre: "Nexus-TIC",
    tipo: { es: "Proyecto escolar, 2026", en: "School project, 2026" },
    problema: { es: "Los estudiantes de TICs no sabían qué empresa elegir para su residencia.", en: "ICT students didn't know which company to choose for their residency." },
    solucion: { es: "*Un chat de cinco preguntas que compara tu perfil con cada empresa* y las ordena por compatibilidad, con voz si la quieres.", en: "*A five-question chat that compares your profile with each company* and ranks them by match, with voice if you want it." },
    logros: [
      { es: "Resultados con *porcentaje de compatibilidad* y ficha en PDF", en: "Results with a *match percentage* and a PDF summary" },
      { es: "Voz femenina, masculina o solo texto", en: "Female voice, male voice or text only" },
      { es: "En *español e inglés*, claro y oscuro", en: "In *Spanish and English*, light and dark" },
    ],
    tec: ["React", "TypeScript", "Framer Motion", "Web Speech API"],
    img: "/img/nexus-laptop.webp", movil: "/img/nexus-celular.webp",
    vivo: "https://nexus-tic.vercel.app", codigo: "https://github.com/ZeroFuann-FS/nexus-tic",
  },
  {
    id: "alitas", nombre: "Alitas Lita",
    tipo: { es: "Cliente, 2026", en: "Client, 2026" },
    problema: { es: "Cada pedido se armaba a mano por mensaje, y las ventas se anotaban en un Excel aparte.", en: "Every order was put together by hand over chat, and sales lived in a separate spreadsheet." },
    solucion: { es: "*El cliente arma su pedido y llega ya escrito por WhatsApp.* La dueña maneja menú, promos, pedidos y ganancias en un panel, desde su celular.", en: "*Customers build their order and it arrives already written on WhatsApp.* The owner runs the menu, promos, orders and profit from a dashboard on her phone." },
    logros: [
      { es: "La dueña *cambia su menú sola*, sin depender de nadie", en: "The owner *updates her own menu*, without relying on anyone" },
      { es: "Las promos *se cobran solas*, sin códigos", en: "Promos are *applied automatically*, no codes" },
      { es: "Los datos de clientes *se borran a los 90 días*", en: "Customer data is *deleted after 90 days*" },
    ],
    tec: ["React", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS", "Cloudflare Pages"],
    img: "/img/alitas-laptop.webp", movil: "/img/alitas-celular.webp",
    vivo: "https://alitas-lita.pages.dev", codigo: "https://github.com/ZeroFuann-FS/alitas-lita-interfaz", vitrina: true,
  },
  {
    id: "lupac", nombre: "Lupac",
    tipo: { es: "Cliente, maquinaria industrial", en: "Client, industrial machinery" },
    problema: { es: "Una empresa de maquinaria necesitaba que la encontraran en Google y dejar de mandar su catálogo en PDF.", en: "A machinery company needed to be found on Google and stop sending its catalog as a PDF." },
    solucion: { es: "*Un sitio rápido con el catálogo ordenado por modelos*, hecho para aparecer en buscadores y verse bien en celular.", en: "*A fast site with the catalog organized by model*, built to show up in search and look right on phones." },
    logros: [
      { es: "En línea con *dominio propio*, lu-pac.com", en: "Live on its *own domain*, lu-pac.com" },
      { es: "Catálogo que se consulta *sin descargar nada*", en: "A catalog you can browse *without downloads*" },
    ],
    tec: ["React", "Vite", "Tailwind CSS", "SEO"],
    img: "/img/lupac-laptop.webp", movil: "/img/lupac-celular.webp",
    vivo: "https://lu-pac.com", codigo: "https://github.com/ZeroFuann-FS/lupac-industrial",
  },
];

/** Los demás, en lista corta */
export const OTROS = [
  { nombre: "Minea Company", t: { es: "Tienda de dulces artesanales con pedido por WhatsApp. El negocio ya cerró.", en: "Artisan candy store with WhatsApp orders. The business has closed." }, tec: "React · TypeScript", url: "https://minea05-company.vercel.app", img: "/img/minea-laptop.webp" },
  { nombre: "Grupo MANBAL", t: { es: "Despacho de topografía con cotizador, mi primer cliente. El negocio ya cerró.", en: "Surveying firm with a quote tool, my first client. The business has closed." }, tec: "HTML · JavaScript", url: "https://zerofuann-fs.github.io/manbal/", img: "/img/manbal-laptop.webp" },
  { nombre: "FANA", t: { es: "Sitio informativo de ingeniería vial. El negocio ya cerró.", en: "Road engineering informational site. The business has closed." }, tec: "HTML · JavaScript", url: "https://zerofuann-fs.github.io/fana/", img: "/img/fana-laptop.webp" },
  { nombre: "Plantillas de portafolio", t: { es: "Dos plantillas libres para que otros armen el suyo.", en: "Two free templates for others to build theirs." }, tec: "HTML · React", url: "https://github.com/ZeroFuann-FS/plantilla-portafolio-react", img: "" },
];

/**
 * Stack: solo lo que he usado de verdad, con un nivel honesto.
 * nivel: 0 = lo que más uso · 1 = uso frecuente · 2 = lo conozco / lo he usado · 3 = estudiándolo ahora
 * icono: archivo en /public/stack; si no hay logo, se muestra un ícono sencillo (simbolo).
 */
export type CategoriaStack = "lenguajes" | "frontend" | "backend" | "ia" | "herramientas" | "metodo";
export interface Tecnologia { id: string; n: string; icono?: string; simbolo?: string; cat: CategoriaStack; nivel: 0 | 1 | 2 | 3; uso: T }
export const STACK: Tecnologia[] = [
  // Lenguajes
  { id: "ts", n: "TypeScript", icono: "/stack/ts.svg", cat: "lenguajes", nivel: 0, uso: { es: "Mi lenguaje principal en Brío, Nexus-TIC y este portafolio", en: "My main language in Brío, Nexus-TIC and this portfolio" } },
  { id: "js", n: "JavaScript", icono: "/stack/js.svg", cat: "lenguajes", nivel: 0, uso: { es: "MANBAL y FANA, y la base de todo lo que hago en web", en: "MANBAL and FANA, and the base of everything I do on the web" } },
  { id: "html", n: "HTML", icono: "/stack/html.svg", cat: "lenguajes", nivel: 0, uso: { es: "Todos mis sitios, con estructura pensada para SEO y accesibilidad", en: "All my sites, structured for SEO and accessibility" } },
  { id: "css", n: "CSS", icono: "/stack/css.svg", cat: "lenguajes", nivel: 0, uso: { es: "Diseños adaptables a celular en MANBAL, FANA y más", en: "Responsive layouts in MANBAL, FANA and more" } },
  { id: "php", n: "PHP", icono: "/stack/php.svg", cat: "lenguajes", nivel: 2, uso: { es: "Backends con Laravel en proyectos escolares", en: "Laravel backends in school projects" } },
  { id: "python", n: "Python", icono: "/stack/python.svg", cat: "lenguajes", nivel: 2, uso: { es: "Integración con el servicio de visión de SystCo IA; ahora aprendo pandas para análisis de datos", en: "Integration with SystCo AI's vision service; now learning pandas for data analysis" } },
  { id: "java", n: "Java", icono: "/stack/java.svg", cat: "lenguajes", nivel: 2, uso: { es: "Programación orientada a objetos en la carrera", en: "Object-oriented programming at university" } },
  // Frontend
  { id: "react", n: "React", icono: "/stack/react.svg", cat: "frontend", nivel: 0, uso: { es: "Brío, Alitas Lita, Nexus-TIC, Lupac y Minea", en: "Brío, Alitas Lita, Nexus-TIC, Lupac and Minea" } },
  { id: "tailwind", n: "Tailwind CSS", icono: "/stack/tailwind.svg", cat: "frontend", nivel: 0, uso: { es: "Estilos de casi todos mis proyectos", en: "Styling in almost all my projects" } },
  { id: "vite", n: "Vite", icono: "/stack/vite.svg", cat: "frontend", nivel: 1, uso: { es: "Empaquetador de mis apps de React", en: "Bundler for my React apps" } },
  { id: "vue", n: "Vue.js", icono: "/stack/vue.svg", cat: "frontend", nivel: 1, uso: { es: "Frontend de SystCo IA (visión por computadora)", en: "SystCo AI frontend (computer vision)" } },
  { id: "bootstrap", n: "Bootstrap", icono: "/stack/bootstrap.svg", cat: "frontend", nivel: 2, uso: { es: "Maquetación rápida en proyectos anteriores", en: "Fast layouts in earlier projects" } },
  { id: "motion", n: "Animaciones (Motion)", simbolo: "motion", cat: "frontend", nivel: 3, uso: { es: "Las uso en Nexus-TIC y este portafolio; las estoy estudiando a fondo", en: "Used in Nexus-TIC and this portfolio; studying them in depth" } },
  { id: "pwa", n: "PWA", icono: "/stack/pwa.svg", cat: "frontend", nivel: 3, uso: { es: "Brío funciona sin internet y se instala como app; estoy profundizando", en: "Brío works offline and installs as an app; going deeper" } },
  // Backend y datos
  { id: "supabase", n: "Supabase", icono: "/stack/supabase.svg", cat: "backend", nivel: 0, uso: { es: "Base de datos, login y seguridad de Brío, Alitas Lita y este portafolio", en: "Database, auth and security for Brío, Alitas Lita and this portfolio" } },
  { id: "postgres", n: "PostgreSQL", icono: "/stack/postgres.svg", cat: "backend", nivel: 1, uso: { es: "Tablas con seguridad por fila (RLS) en Brío y Alitas Lita", en: "Tables with row-level security (RLS) in Brío and Alitas Lita" } },
  { id: "nodejs", n: "Node.js", icono: "/stack/nodejs.svg", cat: "backend", nivel: 1, uso: { es: "Herramientas, scripts y funciones del servidor", en: "Tooling, scripts and server functions" } },
  { id: "laravel", n: "Laravel", icono: "/stack/laravel.svg", cat: "backend", nivel: 2, uso: { es: "Backends en PHP para proyectos escolares", en: "PHP backends for school projects" } },
  { id: "firebase", n: "Firebase", icono: "/stack/firebase.svg", cat: "backend", nivel: 2, uso: { es: "Login y datos en tiempo real en proyectos anteriores", en: "Auth and realtime data in earlier projects" } },
  { id: "mysql", n: "MySQL", icono: "/stack/mysql.svg", cat: "backend", nivel: 2, uso: { es: "Base de datos de SystCo IA y proyectos de la escuela", en: "SystCo AI's database and school projects" } },
  { id: "sqlserver", n: "SQL Server", simbolo: "datos", cat: "backend", nivel: 3, uso: { es: "Lo estoy aprendiendo ahora con un proyecto propio de datos", en: "Learning it now with my own data project" } },
  // IA y visión
  { id: "claude", n: "Claude y Claude Code", icono: "/stack/claude.svg", cat: "ia", nivel: 0, uso: { es: "Mi herramienta diaria en el trabajo y en Brío; certificado por Anthropic", en: "My daily tool at work and on Brío; Anthropic certified" } },
  { id: "n8n", n: "n8n (automatización)", simbolo: "flujo", cat: "ia", nivel: 3, uso: { es: "Lo estoy aprendiendo para automatizar procesos con IA", en: "Learning it to automate processes with AI" } },
  { id: "prompts", n: "Prompt engineering", simbolo: "prompt", cat: "ia", nivel: 1, uso: { es: "Traducir requerimientos en instrucciones claras para la IA", en: "Turning requirements into clear instructions for AI" } },
  { id: "yolo", n: "YOLO", simbolo: "vision", cat: "ia", nivel: 2, uso: { es: "Integré su detección de vehículos en la interfaz de SystCo IA", en: "Wired its vehicle detection into SystCo AI's interface" } },
  // Herramientas y despliegue
  { id: "git", n: "Git y GitHub", icono: "/stack/github.svg", cat: "herramientas", nivel: 1, uso: { es: "Crear y subir proyectos, historial claro y revisar cambios", en: "Creating and pushing projects, clean history, reviewing changes" } },
  { id: "vercel", n: "Vercel", icono: "/stack/vercel.svg", cat: "herramientas", nivel: 0, uso: { es: "Publico todo aquí, con deploy automático desde GitHub", en: "Where I ship everything, auto-deployed from GitHub" } },
  { id: "vscode", n: "VS Code", icono: "/stack/vscode.svg", cat: "herramientas", nivel: 0, uso: { es: "Mi editor de todos los días", en: "My everyday editor" } },
  { id: "docker", n: "Docker", icono: "/stack/docker.svg", cat: "herramientas", nivel: 2, uso: { es: "Contenedores para levantar entornos de desarrollo", en: "Containers to spin up dev environments" } },
  { id: "linux", n: "Linux", icono: "/stack/linux.svg", cat: "herramientas", nivel: 2, uso: { es: "Terminal y WSL para herramientas de línea de comandos", en: "Terminal and WSL for command-line tools" } },
  { id: "postman", n: "Postman", icono: "/stack/postman.svg", cat: "herramientas", nivel: 2, uso: { es: "Probar APIs antes de conectarlas al frontend", en: "Testing APIs before wiring them to the frontend" } },
  { id: "figma", n: "Figma", icono: "/stack/figma.svg", cat: "herramientas", nivel: 2, uso: { es: "Bocetos y diseño de interfaces antes de programar", en: "Sketches and UI design before coding" } },
  { id: "canva", n: "Canva", icono: "/stack/canva.svg", cat: "herramientas", nivel: 2, uso: { es: "Gráficos y materiales para clientes y presentaciones", en: "Graphics and materials for clients and presentations" } },
  { id: "arduino", n: "Arduino", icono: "/stack/arduino.svg", cat: "herramientas", nivel: 2, uso: { es: "Proyectos de IoT en la carrera y el curso HCIA-IoT", en: "IoT projects at university and the HCIA-IoT course" } },
  // Metodologías y negocio
  { id: "scrum", n: "Scrum", simbolo: "scrum", cat: "metodo", nivel: 2, uso: { es: "Trabajo por sprints en proyectos en equipo", en: "Sprint-based work in team projects" } },
  { id: "pega", n: "Pega (visión de negocio)", simbolo: "negocio", cat: "metodo", nivel: 2, uso: { es: "Certified Pega Business Architect, para alinear el software con el negocio", en: "Certified Pega Business Architect, aligning software with the business" } },
  { id: "clientes", n: "Trato con clientes", simbolo: "clientes", cat: "metodo", nivel: 0, uso: { es: "Levantar requerimientos y entregar de punta a punta desde 2024", en: "Gathering requirements and delivering end to end since 2024" } },
];

export const EXPERIENCIA = [
  {
    puesto: { es: "Desarrollador full stack (residencia profesional)", en: "Full stack developer (professional residency)" }, lugar: "Synesia Labs",
    fecha: { es: "Ago 2026 – Dic 2026", en: "Aug 2026 – Dec 2026" },
    d: { es: "Formé parte del equipo de desarrollo con un flujo asistido por IA, de los requerimientos a la entrega.", en: "I was part of the development team with an AI-assisted workflow, from requirements to delivery." },
    puntos: [
      { es: "Pasé requerimientos a arquitectura, lógica de negocio e interfaces", en: "I turned requirements into architecture, business logic and interfaces" },
      { es: "Armé prototipos en ciclos cortos para validar con el equipo", en: "I built prototypes in short cycles to validate with the team" },
      { es: "Revisé, depuré y probé el código generado con IA antes de entregarlo", en: "I reviewed, debugged and tested AI-generated code before shipping it" },
    ],
    tec: ["Claude Code", "Prompt engineering", "Code review", "CI"], ini: "SL", actual: false,
  },
  {
    puesto: { es: "Desarrollador web", en: "Web developer" }, lugar: { es: "Clientes directos", en: "Direct clients" },
    fecha: { es: "2024 – Actual", en: "2024 – Present" },
    d: { es: "Sitios para 5 negocios (Alitas Lita, Lupac, Minea, MANBAL y FANA), de la primera reunión a la publicación.", en: "Websites for 5 businesses (Alitas Lita, Lupac, Minea, MANBAL and FANA), from the first meeting to launch." },
    puntos: [
      { es: "Levanto requerimientos directamente con cada cliente", en: "I gather requirements directly with each client" },
      { es: "Diseño, desarrollo, dominio, publicación y ajustes posteriores", en: "Design, development, domain, launch and follow-up changes" },
      { es: "Un cotizador en línea de medición de terrenos para MANBAL", en: "An online land-measurement quote tool for MANBAL" },
      { es: "Página de pedidos con panel de ventas, gastos y promos para Alitas Lita", en: "An ordering site with a sales, expenses and promos dashboard for Alitas Lita" },
    ],
    tec: ["React", "TypeScript", "Tailwind CSS", "SEO", "Vercel"], ini: "FL", actual: true,
  },
  {
    puesto: { es: "Administrador de base de datos (servicio social)", en: "Database administrator (social service)" }, lugar: "Jurisdicción Sanitaria IV",
    fecha: { es: "2022", en: "2022" },
    d: { es: "Organicé expedientes clínicos y generé reportes durante la contingencia por COVID-19.", en: "Organized clinical records and produced reports during the COVID-19 contingency." },
    puntos: [
      { es: "Depuré bases de datos de expedientes en Excel y Access", en: "Cleaned up record databases in Excel and Access" },
      { es: "Reportes para la toma de decisiones en la contingencia", en: "Reports for decision-making during the contingency" },
    ],
    tec: ["Excel", "Access", "SQL"], ini: "JS", actual: false,
  },
];

/** Certificaciones y cursos. `img` = foto del certificado (sin metadatos) que se abre en grande; `url` = enlace oficial para verificar. */
export const CERTIFICADOS: { n: string; e: string; f: string; url?: string; img?: string; curso?: boolean }[] = [
  { n: "Certified Pega Business Architect", e: "Pegasystems", f: "2025", img: "/img/certificados/pega.webp" },
  { n: "Claude Code 101", e: "Anthropic", f: "2026", url: "https://verify.skilljar.com/c/c9y7v4ffoudj" },
  { n: "Claude Platform 101", e: "Anthropic", f: "2026", url: "https://verify.skilljar.com/c/fgozju7db5yq" },
  { n: "Claude 101", e: "Anthropic", f: "2026", url: "https://verify.skilljar.com/c/6pm7bappna2d" },
  { n: "HCIA-IoT V3.0", e: "Huawei", f: "2026", img: "/img/certificados/huawei-hcia-iot.webp", curso: true },
  { n: "Overview of IoT Technologies", e: "Huawei", f: "2026", img: "/img/certificados/huawei-iot.webp", curso: true },
  { n: "Fundamentos de las redes inalámbricas", e: "TecNM", f: "2025", img: "/img/certificados/tecnm-redes.webp", url: "https://mooc.tecnm.mx/certificates/7ccdb7788e434ad4987e99b5a72b1e68", curso: true },
  { n: "Introducción a las Tecnologías Emergentes", e: "Emtech y Santander", f: "2024", img: "/img/certificados/emtech-tecnologias-emergentes.webp", curso: true },
];

/** Reconocimientos con SystCo IA (sin imagen: las constancias traen nombres de otras personas). */
export const RECONOCIMIENTOS: { n: T; e: T; f: string }[] = [
  { n: { es: "InnovaTecNM 2026, etapa local, con SystCo IA", en: "InnovaTecNM 2026, local stage, with SystCo AI" }, e: { es: "Cumbre Nacional de Desarrollo Tecnológico, Investigación e Innovación", en: "National Summit of Technological Development, Research and Innovation" }, f: "2026" },
  { n: { es: "Póster científico de SystCo IA", en: "SystCo AI scientific poster" }, e: { es: "1er Coloquio Internacional Multidisciplinario de Posgrado e Investigación", en: "1st International Multidisciplinary Graduate and Research Colloquium" }, f: "2025" },
];

export const tr = (t: T, i: Idioma) => t[i];
