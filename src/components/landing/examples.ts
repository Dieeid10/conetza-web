// Fictional content of the hero (AC-1.5, NFR-7). Adding a photo only means changing `image` here.

export type PhotoCredit = {
  title: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
  changes: string;
};

/** Photos always carry their credit, which the footer shows. */
export type ExampleImage =
  | { kind: "illustration"; src: string; alt: string }
  | { kind: "photo"; src: string; alt: string; credit: PhotoCredit };

export type StreamDetail =
  | { kind: "goal"; text: string; done: number; total: number }
  | { kind: "chat"; messages: [ChatMessage, ChatMessage] }
  | { kind: "alert"; text: string };

type ChatMessage = { who: string; text: string };

export type StreamExample = {
  option: string;
  channel: string;
  title: string;
  meta: string;
  avatar: string;
  image: ExampleImage;
  detail: StreamDetail;
};

export type CreatorExample = {
  name: string;
  role: string;
  bio: string;
  looksFor: string[];
  schedule: string;
  common: string;
  avatar: string;
  image: ExampleImage;
};

export const STREAMS: StreamExample[] = [
  {
    option: "carpintería",
    channel: "Viruta",
    title: "Cepillo una mesa a mano",
    meta: "5 viendo · empezó hace 1 h",
    avatar: "bg-ink-muted",
    image: {
      kind: "photo",
      src: "/landing/viruta.jpg",
      alt: "Unas manos cepillan una tabla de madera",
      credit: {
        title: "A man is doing carpentry",
        author: "KelvinJM",
        source: "https://commons.wikimedia.org/wiki/File:A_man_is_doing_carpentry.jpg",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
        changes: "Recortada",
      },
    },
    detail: { kind: "goal", text: "Tablas cepilladas", done: 3, total: 4 },
  },
  {
    option: "dibujo",
    channel: "Trazo Lento",
    title: "Dibujo digital desde cero",
    meta: "6 viendo · empezó hace 2 h",
    avatar: "bg-teal",
    image: {
      kind: "illustration",
      src: "/landing/drawing.svg",
      alt: "Una tableta con el dibujo de un gato",
    },
    detail: {
      kind: "chat",
      messages: [
        { who: "lu", text: "¿cómo hacés el brillo?" },
        { who: "teo", text: "quedó re vivo" },
      ],
    },
  },
  {
    option: "terror",
    channel: "Farol Rojo",
    title: "Primer final de un juego indie",
    meta: "3 viendo · empezó hace 30 min",
    avatar: "bg-coral",
    image: {
      kind: "illustration",
      src: "/landing/horror.svg",
      alt: "Una habitación oscura con dos ojos en la ventana",
    },
    detail: { kind: "alert", text: "¡Caro encontró la llave!" },
  },
];

export const CREATORS: [CreatorExample, CreatorExample] = [
  {
    name: "Luna",
    role: "VTuber de terror",
    bio: "Juego terror en voz baja. Busco con quién hacer un maratón.",
    looksFor: ["Collab", "Amistad"],
    schedule: "Noche",
    common: "Los dos: terror, streams de noche",
    avatar: "bg-teal",
    image: {
      kind: "illustration",
      src: "/landing/hallway.svg",
      alt: "Un pasillo oscuro con dos ojos en la puerta del fondo",
    },
  },
  {
    name: "Bruno",
    role: "Streamer de cocina",
    bio: "Cocino la cena en vivo. Me gustaría invitar a alguien a cocinar.",
    looksFor: ["Collab", "Amistad"],
    schedule: "Noche",
    common: "Los dos: charla tranqui, streams de noche",
    avatar: "bg-amber",
    image: {
      kind: "illustration",
      src: "/landing/cooking.svg",
      alt: "Un salteado de verduras al fuego",
    },
  },
];

export const PORTFOLIO: { title: string; image: ExampleImage }[] = [
  {
    title: "Modelo 2D con rig",
    image: {
      kind: "illustration",
      src: "/landing/work-model.svg",
      alt: "Un personaje con orejas de gato",
    },
  },
  {
    title: "Alerta",
    image: { kind: "illustration", src: "/landing/work-alert.svg", alt: "Una campana" },
  },
  {
    title: "Overlay",
    image: {
      kind: "illustration",
      src: "/landing/work-overlay.svg",
      alt: "Un marco de stream con recuadro de cámara y barra de meta",
    },
  },
];

/** The three points of the path, in order. */
export const MILESTONES = [
  { text: "Primer stream", reached: true },
  { text: "Primera collab", reached: true },
  { text: "Primer mes en vivo", reached: false },
];

/** Pending goals: actions and consistency, never followers or viewers. Mobile shows the first one. */
export const GOALS = [
  { text: "Hacer 4 streams este mes", short: "streams", done: 3, total: 4 },
  { text: "Terminar las 3 alertas del canal", short: "alertas", done: 1, total: 3 },
];

export const PHOTO_CREDITS = [
  ...STREAMS.map(({ channel, image }) => ({ name: channel, image })),
  ...CREATORS.map(({ name, image }) => ({ name, image })),
  ...PORTFOLIO.map(({ title, image }) => ({ name: title, image })),
].flatMap(({ name, image }) => (image.kind === "photo" ? [{ name, ...image.credit }] : []));
